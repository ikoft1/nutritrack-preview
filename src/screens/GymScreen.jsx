/**
 * GymScreen.jsx — goNutriTrack · Gym hub (v1)
 *
 * Mirrors production's GymPage list view (src/pages/GymPage.jsx):
 * header "Προπόνηση", day navigator (Σήμερα / Χθες), today's
 * logged exercises as expandable rows (sets summary, max kg,
 * set chips on expand, the entry's note under the chips), the
 * "+ Προσθήκη άσκησης" CTA with the templates button, and the
 * strength-progress card. Saved logged rows carry discreet
 * edit + delete buttons (examples are demo DATA — no buttons);
 * delete is a two-step arm ("Σίγουρα;"), edit opens the
 * logging form pre-filled with the entry.
 *
 * Logging lives in GymPicker + GymLogForm (routes /gym/pick
 * and /gym/log/:exerciseId); the hub takes the session's
 * logged entries as the `loggedWorkouts` prop (App state,
 * resets on reload like the rest of the preview) and shows
 * them after the 3 example workouts, with the day summary
 * recomputed (minutes, sets, kcal). The templates button opens
 * the GymTemplates modal (list | new/edit | pick_exercise) as
 * a fixed overlay over the hub; loading a template adds its
 * exercises as day entries with pre-filled sets (flagged
 * fromTemplate + pending — tapping one opens the logging form,
 * saving it replaces the placeholder). The save-day button
 * (next to the templates button, only when today has logged
 * exercises) opens the modal pre-filled from the day's logged
 * sets. The progress chart stays presentational. No backend in
 * the preview (Supabase workout_templates / workout_logs do
 * not exist here), so the list shows example DATA in the same
 * style as the other preview screens: 3 exercises, 9 sets,
 * 45′, ≈ 180 kcal.
 * Exercise names are production's exercisesDB names (DATA,
 * e.g. "Bench Press") — not i18n keys.
 *
 * Nav (user decision 2026-12-11): Σήμερα · Πρόοδος · [+]
 * Gym · Σεφ — the Προφίλ tab is gone; Profile is reached via
 * the tappable Γ avatar in the header (same green circle as
 * Home). Gym is active here. Swipe order: /home → /gym →
 * /chef; /profile is no longer a swipe destination.
 *
 * Exercise icons (redesign 2026-12-11): every row shows the
 * MuscleBadge (src/components/MuscleBadge.jsx) — the body-with-
 * muscles icon ported from production, refined for contrast at
 * 32px — next to the name, and the body-part label as text on the
 * sets/weight line, so the trained muscle reads at a glance.
 * Warm-up / cardio / custom rows have no trained muscle, so they
 * fall back to the exercise's equipment icon (ExerciseIcon) and
 * then to its '?' tile — production's own fallback chain.
 * No emojis anywhere on this screen.
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('gym.*'). Chevrons flip with document
 * direction (Arabic).
 */
import { useState, Fragment } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import { getExercise } from '../lib/exercisesDB'
import { muscleOf } from '../lib/muscleOf'
import MuscleBadge from '../components/MuscleBadge'
import ExerciseIcon from '../components/ExerciseIcon'
import NoteCard from '../components/NoteCard'
import GymTemplates, { inferSection } from './GymTemplates'
import {
  Home,
  BarChart3,
  Plus,
  Dumbbell,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Timer,
  ClipboardList,
  Save,
  Pencil,
  Trash2,
} from 'lucide-react'

// Example DATA for the hub (no backend in the preview): today's
// workout — 3 exercises from production's exercisesDB, 9 sets,
// 45 minutes, ≈ 180 kcal. Yesterday has no workout (empty state).
// Named export: the logging form falls back to these sets for
// the "last time" hint when an exercise has no logged history.
export const EXAMPLE_WORKOUTS = [
  {
    id: 'bench_press', name: 'Bench Press',
    sets: [{ reps: 10, kg: 60 }, { reps: 10, kg: 60 }, { reps: 8, kg: 60 }],
  },
  {
    id: 'squat', name: 'Squat',
    sets: [{ reps: 8, kg: 80 }, { reps: 8, kg: 80 }, { reps: 6, kg: 80 }],
  },
  {
    id: 'lat_pulldown', name: 'Lat Pulldown',
    sets: [{ reps: 12, kg: 50 }, { reps: 12, kg: 50 }, { reps: 10, kg: 50 }],
  },
]
const EXAMPLE_DURATION_MIN = 45
const EXAMPLE_KCAL = 180
const EXAMPLE_SETS = EXAMPLE_WORKOUTS.reduce((n, w) => n + w.sets.length, 0)

// Quoted key lookups (not template literals) so the parity
// check sees every key as a literal string.
const BODY_LABEL_KEYS = {
  warmup: 'gym.type.warmup',
  cooldown: 'gym.type.cooldown',
  chest: 'gym.body.chest',
  back: 'gym.body.back',
  legs: 'gym.body.legs',
  shoulders: 'gym.body.shoulders',
  arms: 'gym.body.arms',
  core: 'gym.body.core',
  cardio: 'gym.body.cardio',
}

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — Gym active.
// Πρόοδος navigates to /progress (hub + sub-pages).
// No Προφίλ tab: Profile opens from the Γ avatar in the header.
const NAV_ITEMS = [
  { id: 'home', labelKey: 'gym.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'gym.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'gym.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'gym.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function GymScreen({ loggedWorkouts = [], templates = [], onSaveTemplate, onDeleteTemplate, onLoadTemplate, onDeleteWorkout, onOpenQuickMenu, gymNote = '', onEditNote, onDeleteNote }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState('gym')
  // Day navigator: 0 = today, -1 = yesterday (presentational —
  // yesterday shows the empty state, like production).
  const [dayOffset, setDayOffset] = useState(0)
  const [expandedId, setExpandedId] = useState(null)
  // Two-step delete arming for a logged row (same pattern as
  // the template delete — first tap arms "Σίγουρα;", second
  // tap deletes; no window.confirm).
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  // Templates modal (fixed overlay over the hub). templateDraft
  // pre-fills the modal's new view when saving the day as a
  // template; null opens the plain list.
  const [templatesOpen, setTemplatesOpen] = useState(false)
  const [templateDraft, setTemplateDraft] = useState(null)

  // Today's list: the 3 example workouts plus anything logged
  // in this session (App state; resets on reload). The day
  // summary recomputes from both.
  const todayWorkouts = [...EXAMPLE_WORKOUTS, ...loggedWorkouts]
  const todayMinutes = EXAMPLE_DURATION_MIN + loggedWorkouts.reduce((sum, w) => sum + (w.durationMin || 0), 0)
  const todaySets = EXAMPLE_SETS + loggedWorkouts.reduce((sum, w) => sum + ((w.sets || []).length), 0)
  const todayKcal = EXAMPLE_KCAL + loggedWorkouts.reduce((sum, w) => sum + (w.calories || 0), 0)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft
  const NextIcon = isRTL ? ChevronLeft : ChevronRight
  const dayLabel = dayOffset === 0 ? t('gym.day.today') : t('gym.day.yesterday')

  // m′s″ for seconds (timed sets).
  const formatSeconds = (s) => (s >= 60 ? `${Math.floor(s / 60)}′${s % 60 > 0 ? `${s % 60}″` : ''}` : `${s}″`)

  // One set chip: "1. 10 × 60kg", "1. 12/10 × 20kg" (L/R sync),
  // "1. 45″" (timed), "1. 10" (bodyweight, no kg).
  const setChipText = (s, i) => {
    if (s.secs) return `${i + 1}. ${formatSeconds(s.secs)}`
    if (s.reps_l !== undefined || s.reps_r !== undefined) {
      return `${i + 1}. ${s.reps_l || 0}/${s.reps_r || 0}${s.kg > 0 ? ` × ${s.kg}kg` : ''}`
    }
    return `${i + 1}. ${s.reps}${s.kg > 0 ? ` × ${s.kg}kg` : ''}`
  }

  // Row sub-line: sets + reps range + max kg; cardio rows show
  // duration + calories instead.
  const workoutSub = (w) => {
    const sets = w.sets || []
    if (sets.length === 0) {
      const parts = []
      if (w.durationMin) parts.push(`${w.durationMin}′`)
      if (w.calories) parts.push(`≈${w.calories} kcal`)
      return parts.join(' · ')
    }
    const timed = sets[0]?.secs > 0
    const reps = sets
      .map((s) => (s.reps_l !== undefined || s.reps_r !== undefined
        ? Math.max(s.reps_l || 0, s.reps_r || 0)
        : timed ? (s.secs || 0) : (s.reps || 0)))
      .filter((n) => n > 0)
    const kgs = sets.map((s) => s.kg || 0).filter((n) => n > 0)
    const parts = [`${sets.length} ${t('gym.sets')}`]
    if (reps.length) {
      const min = Math.min(...reps)
      const max = Math.max(...reps)
      parts.push(timed ? formatSeconds(max) : (min === max ? `${max} ${t('gym.reps')}` : `${min}–${max} ${t('gym.reps')}`))
    }
    if (kgs.length) parts.push(`${Math.max(...kgs)} kg max`)
    return parts.join(' · ')
  }

  // Muscle badge + body-part category for a row. Example
  // rows resolve by id, logged rows by exerciseId; warm-up /
  // cardio / custom rows have no trained muscle, so the badge
  // falls back to the equipment icon (ExerciseIcon) and then
  // to its '?' tile — production's own fallback chain.
  const iconFor = (w) => {
    const ex = w.exerciseId ? getExercise(w.exerciseId)
      : (w.id ? getExercise(w.id) : null)
    return { ex, icon: ex?.icon || null, category: ex?.category || null }
  }

  // A template row not yet filled in: tapping it opens the
  // logging form (production's onFillTemplate) instead of
  // expanding the set chips.
  const isPendingTemplate = (w) => w.fromTemplate && w.pending

  // Save the day as a template: today's logged strength/timed
  // exercises become a draft (max reps/kg per exercise, section
  // inferred); cardio and custom exercises have no template
  // shape and are skipped. The modal's name input is the prompt.
  const saveDayExercises = loggedWorkouts
    .filter((w) => (w.sets || []).length > 0 && w.exerciseId && w.exerciseId !== 'custom' && getExercise(w.exerciseId))
  const canSaveDay = dayOffset === 0 && saveDayExercises.length > 0
  const openSaveDay = () => {
    const exercises = saveDayExercises.map((w) => {
      const ex = getExercise(w.exerciseId)
      const sets = w.sets
      const reps = ex.timed
        ? Math.max(...sets.map((s) => s.secs || 0))
        : ex.bilateralSync
          ? Math.max(...sets.map((s) => Math.max(s.reps_l || 0, s.reps_r || 0)))
          : Math.max(...sets.map((s) => s.reps || 0))
      const kg = Math.max(...sets.map((s) => s.kg || 0))
      return {
        exercise_id: w.exerciseId,
        name: w.name,
        sets: sets.length,
        reps,
        kg,
        timed: !!ex.timed,
        noKg: !!ex.noKg,
        section: inferSection(ex),
      }
    })
    setTemplateDraft({ name: '', exercises })
    setTemplatesOpen(true)
  }

  return (
    <div style={styles.screen}>
      {/* Header — title left, Γ avatar right (tappable → /profile).
          Same green circle as Home; discreet, one tap to Profile. */}
      <header style={styles.header}>
        <h1 style={styles.title}>{t('gym.header.title')}</h1>
        <button
          type="button"
          style={styles.avatar}
          onClick={() => navigate('/profile')}
          aria-label={t('gym.header.profile')}
        >
          Γ
        </button>
      </header>

      {/* Day summary (today only): duration + exercises/sets/kcal. */}
      {dayOffset === 0 && (
        <Fragment>
          <p style={styles.summary}>
            <Timer size={15} strokeWidth={2.2} style={{ flexShrink: 0 }} />
            <span>{todayMinutes}′ · {t('gym.summary', { exercises: todayWorkouts.length, sets: todaySets, kcal: todayKcal })}</span>
          </p>
          {gymNote ? (
            <NoteCard
              text={gymNote}
              tone="gym"
              onEdit={() => onEditNote && onEditNote({ destination: 'gym', text: gymNote })}
              onDelete={() => onDeleteNote && onDeleteNote('gym')}
            />
          ) : null}
        </Fragment>
      )}

      {/* Day navigator — ‹ Σήμερα ›, like production's list view. */}
      <div style={styles.dayNav}>
        <button
          type="button"
          style={styles.dayNavButton}
          onClick={() => setDayOffset(-1)}
          aria-label={t('gym.day.yesterday')}
        >
          <PrevIcon size={20} strokeWidth={2.2} />
        </button>
        <span style={styles.dayLabel}>{dayLabel}</span>
        <button
          type="button"
          style={{ ...styles.dayNavButton, ...(dayOffset >= 0 ? styles.dayNavButtonDisabled : null) }}
          onClick={() => setDayOffset(0)}
          disabled={dayOffset >= 0}
          aria-label={t('gym.day.today')}
        >
          <NextIcon size={20} strokeWidth={2.2} />
        </button>
      </div>

      {/* Today's workout rows (expandable set chips), or the
          empty state for a day with no workout. */}
      {dayOffset === 0 ? (
        <div style={styles.workoutList}>
          {todayWorkouts.map((w, wi) => {
            const rowId = w.id || `logged-${wi}`
            const expanded = expandedId === rowId
            const hasSets = (w.sets || []).length > 0
            const pendingTemplate = isPendingTemplate(w)
            // A saved logged entry (not an example row, not a
            // pending template row) gets edit + delete buttons.
            // Example rows are demo DATA — no buttons.
            const isLogged = !!w.id && !!w.exerciseId && !pendingTemplate
            // A row expands when it has set chips to show, or a
            // note — cardio rows have no sets, so a note is the
            // only thing that makes one expandable.
            const canExpand = hasSets || !!w.notes
            const deleteArmed = confirmDeleteId === w.id
            const icon = iconFor(w)
            return (
              <div key={rowId} style={styles.workoutCard}>
                <div style={styles.workoutRow}>
                  <button
                    type="button"
                    style={styles.workoutRowMain}
                    onClick={() => {
                      if (pendingTemplate) navigate(`/gym/log/${w.exerciseId || 'custom'}`)
                      else if (canExpand) setExpandedId(expanded ? null : rowId)
                    }}
                    aria-expanded={canExpand && !pendingTemplate ? expanded : undefined}
                  >
                    {muscleOf(icon.ex).length ? (
                      <MuscleBadge slugs={muscleOf(icon.ex)} size={32} />
                    ) : (
                      <ExerciseIcon icon={icon.icon} size={32} />
                    )}
                    <span style={styles.workoutMain}>
                      <span style={styles.workoutName}>{w.name}</span>
                      <span style={styles.workoutSub}>
                        {pendingTemplate && (
                          <span style={styles.templateBadge}>{t('gym.templates.badge')}</span>
                        )}
                        {icon.category && (
                          <span>{t(BODY_LABEL_KEYS[icon.category])} ·</span>
                        )}
                        <span>{workoutSub(w)}</span>
                      </span>
                    </span>
                    {pendingTemplate ? (
                      <ChevronRight
                        size={18}
                        strokeWidth={2.2}
                        style={{ color: 'var(--muted)', flexShrink: 0 }}
                      />
                    ) : canExpand && (
                      <ChevronDown
                        size={18}
                        strokeWidth={2.2}
                        style={{ color: 'var(--muted)', flexShrink: 0, transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                      />
                    )}
                  </button>
                  {isLogged && (
                    <span style={styles.rowActions}>
                      <button
                        type="button"
                        style={styles.rowIconButton}
                        onClick={() => navigate(`/gym/log/${w.exerciseId || 'custom'}`, { state: { editId: w.id } })}
                        aria-label={t('gym.hub.edit')}
                      >
                        <Pencil size={15} strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        style={{ ...styles.rowIconButton, ...(deleteArmed ? styles.deleteArmed : null) }}
                        onClick={() => {
                          if (deleteArmed) {
                            if (onDeleteWorkout) onDeleteWorkout(w.id)
                            setConfirmDeleteId(null)
                            if (expandedId === rowId) setExpandedId(null)
                          } else {
                            setConfirmDeleteId(w.id)
                          }
                        }}
                        aria-label={t('gym.hub.delete')}
                      >
                        {deleteArmed ? (
                          <span style={styles.deleteConfirmText}>{t('gym.templates.deleteConfirm')}</span>
                        ) : (
                          <Trash2 size={15} strokeWidth={2.2} />
                        )}
                      </button>
                    </span>
                  )}
                </div>
                {expanded && canExpand && (
                  <div style={styles.expanded}>
                    {hasSets && (
                      <div style={styles.setChips}>
                        {(w.sets || []).map((s, i) => (
                          <span key={i} style={styles.setChip}>
                            {setChipText(s, i)}
                          </span>
                        ))}
                      </div>
                    )}
                    {w.notes && (
                      <div style={styles.workoutNote}>{w.notes}</div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div style={styles.emptyCard}>{t('gym.empty.other')}</div>
      )}

      {/* CTA row (today only) — the green button opens the
          exercise picker; the templates button opens the
          templates modal; the save button (only when today has
          logged exercises) saves the day as a template. */}
      {dayOffset === 0 && (
        <div style={styles.ctaRow}>
          <button type="button" style={styles.ctaGreen} onClick={() => navigate('/gym/pick')}>
            + {t('gym.addExercise')}
          </button>
          <button type="button" style={styles.ctaTemplates} title={t('gym.templates')} aria-label={t('gym.templates')} onClick={() => { setTemplateDraft(null); setTemplatesOpen(true) }}>
            <ClipboardList size={22} strokeWidth={2} />
          </button>
          {canSaveDay && (
            <button type="button" style={styles.ctaTemplates} title={t('gym.templates.saveDay')} aria-label={t('gym.templates.saveDay')} onClick={openSaveDay}>
              <Save size={22} strokeWidth={2} />
            </button>
          )}
        </div>
      )}

      {/* Strength progress — presentational: fewer than 2 logs,
          so the card shows production's note (the chart itself
          comes with real logs). */}
      <section style={styles.progressCard}>
        <h2 style={styles.progressTitle}>{t('gym.progress.title')}</h2>
        <p style={styles.progressNote}>{t('gym.progress.needMore')}</p>
      </section>

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('gym.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}

        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>

        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
      </nav>

      {/* Templates modal — fixed overlay over the hub. */}
      {templatesOpen && (
        <GymTemplates
          key={templateDraft ? 'draft' : 'list'}
          templates={templates}
          onSaveTemplate={onSaveTemplate}
          onDeleteTemplate={onDeleteTemplate}
          onLoadTemplate={onLoadTemplate}
          onClose={() => { setTemplatesOpen(false); setTemplateDraft(null) }}
          initialDraft={templateDraft}
        />
      )}
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430,
    margin: '0 auto',
    minHeight: '100vh',
    padding: '20px 20px 96px',
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  avatar: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--green)', color: '#fff', fontSize: 18, fontWeight: 700,
    border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0,
  },
  summary: {
    margin: '10px 0 0', fontSize: 13, fontWeight: 600, color: 'var(--muted)',
    display: 'flex', alignItems: 'center', gap: 6,
  },
  dayNav: {
    display: 'flex', alignItems: 'center', gap: 8, marginTop: 16,
  },
  dayNavButton: {
    background: 'none', border: '1px solid var(--border-soft)', borderRadius: 8,
    padding: '5px 10px', cursor: 'pointer', color: 'var(--text)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  dayNavButtonDisabled: { opacity: 0.3, cursor: 'default' },
  dayLabel: { flex: 1, textAlign: 'center', fontWeight: 600, fontSize: 15 },
  workoutList: { display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 },
  workoutCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden',
  },
  workoutRow: {
    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
    padding: '10px 12px', boxSizing: 'border-box',
  },
  // The main tappable area of the row (icon + name + sub +
  // chevron); the edit/delete buttons sit beside it, so the
  // row itself is a div, not a button — nested buttons are
  // invalid HTML.
  workoutRowMain: {
    flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12,
    padding: 0, border: 'none', background: 'transparent',
    cursor: 'pointer', textAlign: 'start',
    color: 'var(--text)', font: 'inherit',
  },
  // Discreet edit/delete buttons, aligned with the row, for
  // saved logged entries only (never on example rows or
  // pending template rows).
  rowActions: { display: 'flex', gap: 2, alignItems: 'center', flexShrink: 0 },
  rowIconButton: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: 'var(--muted)', padding: 6, display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  deleteArmed: { color: 'var(--danger-text)' },
  deleteConfirmText: { fontSize: 12, fontWeight: 700 },
  workoutMain: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
  workoutName: { fontSize: 15, fontWeight: 700 },
  // Pending template row: the "Πρόγραμμα" badge marks a row
  // loaded from a template and not yet filled in.
  templateBadge: {
    fontSize: 10, fontWeight: 700, color: 'var(--purple)',
    background: 'var(--tint-purple)', borderRadius: 6, padding: '1px 6px',
    flexShrink: 0,
  },
  // The sub-line carries the body-part label as text with the
  // sets/weight summary, on one line, next to the exercise icon.
  workoutSub: {
    fontSize: 12, color: 'var(--muted)',
    display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap',
  },
  // Expanded area under a row: the set chips, then the
  // entry's note (if any) under them — React escapes the
  // user-typed text, so no markup can sneak in.
  expanded: {
    borderTop: '1px solid var(--border-soft)',
    padding: '8px 12px 10px', background: 'var(--surface)',
    display: 'flex', flexDirection: 'column', gap: 8,
  },
  setChips: {
    display: 'flex', gap: 6, flexWrap: 'wrap',
  },
  workoutNote: {
    fontSize: 13, lineHeight: 1.45, color: 'var(--muted)',
    fontStyle: 'italic', overflowWrap: 'break-word',
  },
  setChip: {
    fontSize: 12, background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 8, padding: '3px 9px', color: 'var(--muted)',
  },
  emptyCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 28, marginTop: 12,
    textAlign: 'center', fontSize: 14, color: 'var(--muted)',
  },
  ctaRow: { display: 'flex', gap: 8, marginTop: 12 },
  ctaGreen: {
    flex: 1, padding: '13px 0', borderRadius: 12, fontSize: 16, fontWeight: 600,
    border: 'none', cursor: 'pointer', background: 'var(--green)', color: '#fff',
    fontFamily: 'inherit',
  },
  ctaTemplates: {
    padding: '13px 14px', borderRadius: 12, fontSize: 20,
    border: '1px solid var(--border-soft)', cursor: 'pointer',
    background: 'var(--card-bg)', color: 'var(--text)',
  },
  progressCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 14, marginTop: 16,
  },
  sectionTitle: { margin: '24px 0 10px', fontSize: 18, fontWeight: 800 },
  progressTitle: { margin: '0 0 6px', fontSize: 15, fontWeight: 800 },
  progressNote: { margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 },
  bottomNav: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 0, width: '100%', maxWidth: 430, boxSizing: 'border-box',
    display: 'grid', gridTemplateColumns: '1fr 1fr auto 1fr 1fr', alignItems: 'end', justifyItems: 'center',
    padding: '8px 8px 14px', background: 'var(--surface)',
    borderTop: '1px solid var(--border-soft)',
  },
  navItem: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
    padding: '4px 8px', color: 'var(--muted)', font: 'inherit', minWidth: 62,
  },
  navItemActive: { color: 'var(--green)' },
  navLabel: { fontSize: 11, fontWeight: 600 },
  fab: {
    width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'var(--green)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, marginTop: -22,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
}
