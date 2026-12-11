/**
 * GymScreen.jsx — goNutriTrack · Gym hub (v1)
 *
 * Mirrors production's GymPage list view (src/pages/GymPage.jsx):
 * header "Προπόνηση", day navigator (Σήμερα / Χθες), today's
 * logged exercises as expandable rows (sets summary, max kg,
 * set chips on expand), the "+ Προσθήκη άσκησης" CTA with the
 * templates button, the strength-progress card, and a Σώμα
 * section (Βάρος → PersonalInfo, Μετρήσεις → WHR, where those
 * values live in this preview).
 *
 * This step is the HUB only. Workout logging (exercise picker,
 * sets in kg/seconds, stopwatch, rest timer), templates,
 * outdoor cardio and the progress chart come later, one at a
 * time — the CTA buttons are presentational for now and the
 * note under them says so. No backend in the preview
 * (Supabase workout_templates / workout_logs do not exist
 * here), so the list shows example DATA in the same style as
 * the other preview screens: 3 exercises, 9 sets, 45′,
 * ≈ 180 kcal. Exercise names are production's exercisesDB
 * names (DATA, e.g. "Bench Press") — not i18n keys. The
 * weight (99,1 kg) and measurements (μέση 88 · γοφοί 102 cm)
 * match the preview's canonical example profile (PersonalInfo
 * defaults, WHR example).
 *
 * Nav (user decision 2026-12-11): Αρχική · Στατιστικά · [+]
 * Gym · Σεφ — the Προφίλ tab is gone; Profile is reached via
 * the tappable Γ avatar in the header (same green circle as
 * Home). Gym is active here. Swipe order: /home → /gym →
 * /chef; /profile is no longer a swipe destination.
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('gym.*'). Chevrons flip with document
 * direction (Arabic).
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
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
  Scale,
  Ruler,
} from 'lucide-react'

// Example DATA for the hub (no backend in the preview): today's
// workout — 3 exercises from production's exercisesDB, 9 sets,
// 45 minutes, ≈ 180 kcal. Yesterday has no workout (empty state).
const EXAMPLE_WORKOUTS = [
  {
    id: 'bench_press', name: 'Bench Press', tint: 'var(--tint-blue)',
    sets: [{ reps: 10, kg: 60 }, { reps: 10, kg: 60 }, { reps: 8, kg: 60 }],
  },
  {
    id: 'squat', name: 'Squat', tint: 'var(--tint-amber)',
    sets: [{ reps: 8, kg: 80 }, { reps: 8, kg: 80 }, { reps: 6, kg: 80 }],
  },
  {
    id: 'lat_pulldown', name: 'Lat Pulldown', tint: 'var(--tint-green)',
    sets: [{ reps: 12, kg: 50 }, { reps: 12, kg: 50 }, { reps: 10, kg: 50 }],
  },
]
const EXAMPLE_DURATION_MIN = 45
const EXAMPLE_KCAL = 180
const EXAMPLE_SETS = EXAMPLE_WORKOUTS.reduce((n, w) => n + w.sets.length, 0)

// Canonical example profile DATA (same as PersonalInfo defaults
// and the WHR example): weight 99,1 kg, waist 88 cm, hips 102 cm.
const PROFILE_WEIGHT_KG = 99.1
const WAIST_CM = 88
const HIPS_CM = 102

// Bottom nav: Αρχική, Στατιστικά, [+] Gym, Σεφ — Gym active.
// Στατιστικά stays presentational (no React stats screen yet).
// No Προφίλ tab: Profile opens from the Γ avatar in the header.
const NAV_ITEMS = [
  { id: 'home', labelKey: 'gym.nav.home', Icon: Home, to: '/home' },
  { id: 'stats', labelKey: 'gym.nav.stats', Icon: BarChart3 },
  { id: 'gym', labelKey: 'gym.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'gym.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function GymScreen() {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState('gym')
  // Day navigator: 0 = today, -1 = yesterday (presentational —
  // yesterday shows the empty state, like production).
  const [dayOffset, setDayOffset] = useState(0)
  const [expandedId, setExpandedId] = useState(null)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft
  const NextIcon = isRTL ? ChevronLeft : ChevronRight
  const dayLabel = dayOffset === 0 ? t('gym.day.today') : t('gym.day.yesterday')

  const repsSummary = (sets) => {
    const reps = sets.map((s) => s.reps).filter((n) => n > 0)
    if (reps.length === 0) return null
    const min = Math.min(...reps)
    const max = Math.max(...reps)
    return min === max ? `${min} ${t('gym.reps')}` : `${min}–${max} ${t('gym.reps')}`
  }
  const maxKg = (sets) => {
    const kgs = sets.map((s) => s.kg || 0).filter((n) => n > 0)
    return kgs.length > 0 ? Math.max(...kgs) : null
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
        <p style={styles.summary}>
          <Timer size={15} strokeWidth={2.2} style={{ flexShrink: 0 }} />
          <span>{EXAMPLE_DURATION_MIN}′ · {t('gym.summary', { exercises: EXAMPLE_WORKOUTS.length, sets: EXAMPLE_SETS, kcal: EXAMPLE_KCAL })}</span>
        </p>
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
          {EXAMPLE_WORKOUTS.map((w) => {
            const expanded = expandedId === w.id
            const summary = repsSummary(w.sets)
            const max = maxKg(w.sets)
            return (
              <div key={w.id} style={styles.workoutCard}>
                <button
                  type="button"
                  style={styles.workoutRow}
                  onClick={() => setExpandedId(expanded ? null : w.id)}
                  aria-expanded={expanded}
                >
                  <span style={{ ...styles.workoutTile, background: w.tint }} aria-hidden="true">
                    <Dumbbell size={22} strokeWidth={2} />
                  </span>
                  <span style={styles.workoutMain}>
                    <span style={styles.workoutName}>{w.name}</span>
                    <span style={styles.workoutSub}>
                      {w.sets.length} {t('gym.sets')}
                      {summary ? ` · ${summary}` : ''}
                      {max !== null ? ` · ${max} kg max` : ''}
                    </span>
                  </span>
                  <ChevronDown
                    size={18}
                    strokeWidth={2.2}
                    style={{ color: 'var(--muted)', flexShrink: 0, transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                  />
                </button>
                {expanded && (
                  <div style={styles.setChips}>
                    {w.sets.map((s, i) => (
                      <span key={i} style={styles.setChip}>
                        {i + 1}. {s.reps} × {s.kg}kg
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div style={styles.emptyCard}>{t('gym.empty.other')}</div>
      )}

      {/* CTA row (today only) — presentational for now: workout
          logging, the exercise picker and templates come in later
          steps, and the note under the buttons says so. */}
      {dayOffset === 0 && (
        <>
          <div style={styles.ctaRow}>
            <button type="button" style={styles.ctaGreen}>
              + {t('gym.addExercise')}
            </button>
            <button type="button" style={styles.ctaTemplates} title={t('gym.templates')} aria-label={t('gym.templates')}>
              <ClipboardList size={22} strokeWidth={2} />
            </button>
          </div>
          <p style={styles.nextStep}>{t('gym.nextStep')}</p>
        </>
      )}

      {/* Strength progress — presentational: fewer than 2 logs,
          so the card shows production's note (the chart itself
          comes with real logs). */}
      <section style={styles.progressCard}>
        <h2 style={styles.progressTitle}>{t('gym.progress.title')}</h2>
        <p style={styles.progressNote}>{t('gym.progress.needMore')}</p>
      </section>

      {/* Σώμα — the values live on existing screens: weight in
          PersonalInfo, measurements on the WHR calculator. */}
      <section>
        <h2 style={styles.sectionTitle}>{t('gym.body.title')}</h2>
        <div style={styles.bodyList}>
          <button type="button" style={styles.bodyRow} onClick={() => navigate('/profile/personal-info')}>
            <span style={{ ...styles.bodyIcon, background: 'var(--tint-amber)', color: 'var(--macro-carbs)' }}>
              <Scale size={20} strokeWidth={2.2} />
            </span>
            <span style={styles.bodyMain}>
              <span style={styles.bodyName}>{t('gym.body.weight')}</span>
            </span>
            <span style={styles.bodyValue}>{PROFILE_WEIGHT_KG.toLocaleString('el-GR')} kg</span>
            <ChevronRight size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>
          <button type="button" style={styles.bodyRow} onClick={() => navigate('/calculators/whr')}>
            <span style={{ ...styles.bodyIcon, background: 'var(--tint-blue)', color: 'var(--macro-fat)' }}>
              <Ruler size={20} strokeWidth={2.2} />
            </span>
            <span style={styles.bodyMain}>
              <span style={styles.bodyName}>{t('gym.body.measurements')}</span>
            </span>
            <span style={styles.bodyValue}>{t('gym.body.waist')} {WAIST_CM} cm · {t('gym.body.hips')} {HIPS_CM} cm</span>
            <ChevronRight size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>
        </div>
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

        <button type="button" style={styles.fab} aria-label={t('gym.nav.addMeal')}>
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
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '10px 12px', boxSizing: 'border-box',
    border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'start',
    color: 'var(--text)', font: 'inherit',
  },
  workoutTile: {
    width: 46, height: 46, borderRadius: 14, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)',
  },
  workoutMain: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
  workoutName: { fontSize: 15, fontWeight: 700 },
  workoutSub: { fontSize: 12, color: 'var(--muted)' },
  setChips: {
    display: 'flex', gap: 6, flexWrap: 'wrap',
    borderTop: '1px solid var(--border-soft)',
    padding: '8px 12px 10px', background: 'var(--surface)',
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
  nextStep: {
    margin: '10px 0 0', fontSize: 13, color: 'var(--muted)',
    textAlign: 'center', lineHeight: 1.45,
  },
  progressCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 14, marginTop: 16,
  },
  sectionTitle: { margin: '24px 0 10px', fontSize: 18, fontWeight: 800 },
  progressTitle: { margin: '0 0 6px', fontSize: 15, fontWeight: 800 },
  progressNote: { margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 },
  bodyList: { display: 'flex', flexDirection: 'column', gap: 10 },
  bodyRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '10px 12px', borderRadius: 12, cursor: 'pointer', textAlign: 'left',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', font: 'inherit',
  },
  bodyIcon: {
    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  bodyMain: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
  bodyName: { fontSize: 15, fontWeight: 700 },
  bodyValue: { fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' },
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
