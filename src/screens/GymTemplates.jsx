/**
 * GymTemplates.jsx — goNutriTrack · Gym templates modal (v1)
 *
 * Mirrors production's WorkoutTemplatesModal.jsx: three views
 * (list | new/edit | pick_exercise), templates grouped into
 * sections (Ζέσταμα / Κύριο / Αποθεραπεία), load fills the day,
 * save stores the template. No backend in the preview (no
 * Supabase workout_templates) — templates live in App state
 * (gymTemplates) and reset on reload like the rest of the
 * preview. The modal opens as a fixed overlay over /gym, so
 * the hub's swipe navigation never sees touches inside it
 * (SwipeNav hard-ignores touches starting inside fixed chrome).
 *
 * Template data: { id, name, exercises: [{ exercise_id, name,
 * sets, reps, kg, timed, noKg, section }] }. IDs are
 * 'tpl_' + timestamp. Exercise names are DATA (production's
 * exercisesDB names) — not i18n keys. Loading a template adds
 * one day entry per exercise with its sets pre-filled (see
 * entriesFromTemplate) and flagged fromTemplate + pending, so
 * the logging form pre-fills from it and the difficulty press
 * starts the rest (the template rule); tapping a loaded row
 * opens the form, saving it replaces the placeholder entry.
 *
 * Differences from production, all deliberate: (1) no emojis —
 * section icons are lucide (Flame warmup, Dumbbell main,
 * Snowflake cool-down) and the edit/delete/load buttons are
 * lucide icons; (2) delete is a two-step arm ("Σίγουρα;")
 * instead of window.confirm; (3) typed inputs follow the
 * preview's draft-on-focus rule (raw string while typing,
 * parse + clamp + comma-format only on blur) instead of
 * production's type="number" inputs — the same bug class that
 * broke WHR typing (105 became 10,0); (4) all text inputs are
 * 16px, so iOS Safari never zooms on focus.
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('gym.templates.*'); exercise names stay DATA.
 */
import { useState } from 'react'
import { t } from '../i18n'
import {
  EXERCISES,
  EXERCISE_CATEGORIES,
  getExercise,
  searchExercises,
} from '../lib/exercisesDB'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Play,
  Flame,
  Dumbbell,
  Snowflake,
  ClipboardList,
  Search,
} from 'lucide-react'

// ---- sections (production's SECTION_ORDER / inferSection) ----
// warmup: category warmup; cooldown: category cooldown (or a
// stretch / cool-down / foam-roll name, for hand-built rows);
// everything else is main. Missing section → main.
export const SECTION_ORDER = ['warmup', 'main', 'cooldown']
export const getSection = (ex) => (SECTION_ORDER.includes(ex?.section) ? ex.section : 'main')
export const inferSection = (ex) => {
  if (ex?.category === 'warmup') return 'warmup'
  if (ex?.category === 'cooldown') return 'cooldown'
  if (/stretch|cool.?down|foam roll/i.test(ex?.name || '')) return 'cooldown'
  return 'main'
}

// Quoted key lookups (not template literals) so the parity
// check sees every key as a literal string.
const SECTION_LABEL_KEYS = {
  warmup: 'gym.type.warmup',
  main: 'gym.templates.sectionMain',
  cooldown: 'gym.templates.sectionCooldown',
}
const SECTION_ICONS = { warmup: Flame, main: Dumbbell, cooldown: Snowflake }
const SECTION_COLORS = { warmup: 'var(--danger)', main: 'var(--purple)', cooldown: 'var(--green)' }
const CATEGORY_LABEL_KEYS = {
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

let templateIdCounter = 0
const newTemplateId = () => `tpl_${Date.now()}_${templateIdCounter++}`
let entryIdCounter = 0
const newEntryId = () => `tpl-entry_${Date.now()}_${entryIdCounter++}`

// parseNum accepts a comma decimal separator (Greek input) and
// never throws; returns 0 for empty/invalid input.
const parseNum = (v) => {
  const n = parseFloat(String(v ?? '').replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}
const formatNum = (n) => String(n).replace('.', ',')

// Format the reps column — timed exercises show seconds.
const fmtReps = (ex) => (ex.timed ? `${ex.reps}s` : `${ex.reps}`)

// ---- load: template exercises → day entries ----
// Each entry carries its sets pre-filled from the template
// (reps/kg as numbers, secs for timed, L/R split for
// bilateral-sync) and is flagged fromTemplate + pending, so
// the hub shows it as a template row and the form pre-fills
// from it. Mirrors production's loadTemplate + onFillTemplate:
// production adds empty placeholders and pre-fills the form;
// the preview pre-fills the day entries directly.
export function entriesFromTemplate(template) {
  return (template.exercises || []).map((ex) => {
    const dbEx = ex.exercise_id ? getExercise(ex.exercise_id) : null
    const nSets = Math.max(1, parseInt(ex.sets, 10) || 3)
    const oneSet = () => {
      if (ex.timed) return { secs: parseInt(ex.reps, 10) || 0 }
      if (dbEx?.bilateralSync) {
        return { reps_l: parseInt(ex.reps, 10) || 0, reps_r: parseInt(ex.reps, 10) || 0, kg: parseNum(ex.kg) || 0 }
      }
      const base = { reps: parseInt(ex.reps, 10) || 0 }
      if (!ex.noKg) base.kg = parseNum(ex.kg) || 0
      if (dbEx?.bilateral) base.side = 'B'
      return base
    }
    return {
      id: newEntryId(),
      exerciseId: ex.exercise_id || 'custom',
      name: ex.name,
      sets: Array.from({ length: nSets }, oneSet),
      durationMin: null,
      calories: null,
      notes: null,
      fromTemplate: true,
      pending: true,
      templateName: template.name,
      section: getSection(ex),
    }
  })
}

export default function GymTemplates({
  templates = [],
  onSaveTemplate,
  onDeleteTemplate,
  onLoadTemplate,
  onClose,
  initialDraft,
}) {
  const [view, setView] = useState(initialDraft ? 'new' : 'list') // list | new | pick_exercise
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  // New/edit template form state. Draft values are raw strings
  // while typing (draft-on-blur rule); numbers on save.
  const [templateName, setTemplateName] = useState(initialDraft?.name || '')
  const [exercises, setExercises] = useState(initialDraft?.exercises || [])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  const filtered = (query.trim() ? searchExercises(query) : EXERCISES).filter((ex) => {
    if (ex.type === 'cardio' && ex.gps) return false // skip outdoor GPS
    if (category !== 'all' && ex.category !== category) return false
    return true
  })

  const resetForm = () => {
    setTemplateName('')
    setExercises([])
    setQuery('')
    setCategory('all')
    setEditingTemplate(null)
    setConfirmDeleteId(null)
  }

  const saveTemplate = () => {
    if (!templateName.trim() || exercises.length === 0) return
    const clean = exercises.map((ex) => ({
      exercise_id: ex.exercise_id,
      name: ex.name,
      sets: Math.max(1, parseInt(ex.sets, 10) || 1),
      reps: Math.max(0, parseInt(ex.reps, 10) || 0),
      kg: Math.max(0, parseNum(ex.kg) || 0),
      timed: !!ex.timed,
      noKg: !!ex.noKg,
      section: getSection(ex),
    }))
    if (onSaveTemplate) {
      onSaveTemplate({
        id: editingTemplate || newTemplateId(),
        name: templateName.trim(),
        exercises: clean,
      })
    }
    resetForm()
    setView('list')
  }

  const deleteTemplate = (id) => {
    if (onDeleteTemplate) onDeleteTemplate(id)
    setConfirmDeleteId(null)
  }

  const addExercise = (ex) => {
    setExercises((prev) => [...prev, {
      exercise_id: ex.id,
      name: ex.name,
      sets: 3,
      reps: ex.timed ? 0 : 10,
      kg: 0,
      timed: ex.timed || false,
      noKg: ex.noKg || false,
      section: inferSection(ex),
    }])
    setView('new')
    setQuery('')
  }

  const updateExercise = (i, field, value) => {
    setExercises((prev) => prev.map((e, idx) => (idx === i ? { ...e, [field]: value } : e)))
  }

  // Blur: parse, clamp and re-format the typed value.
  const blurDraftField = (i, field) => {
    setExercises((prev) => prev.map((e, idx) => {
      if (idx !== i) return e
      if (field === 'kg') {
        const v = parseNum(e.kg)
        return { ...e, kg: v > 0 ? formatNum(v) : 0 }
      }
      const v = parseInt(e[field], 10)
      if (field === 'sets') return { ...e, sets: Number.isFinite(v) && v > 0 ? v : 1 }
      return { ...e, [field]: Number.isFinite(v) && v > 0 ? v : 0 }
    }))
  }

  const openEdit = (tpl) => {
    setEditingTemplate(tpl.id)
    setTemplateName(tpl.name)
    setExercises((tpl.exercises || []).map((ex) => ({ ...ex })))
    setView('new')
  }

  const removeExercise = (i) => {
    setExercises((prev) => prev.filter((_, idx) => idx !== i))
  }

  const canSave = templateName.trim() && exercises.length > 0

  // Group the draft exercises by section, preserving the
  // original index for updates/removal.
  const exerciseGroups = SECTION_ORDER
    .map((sec) => ({ sec, items: exercises.map((ex, i) => ({ ex, i })).filter((x) => getSection(x.ex) === sec) }))
    .filter((g) => g.items.length > 0)
  const showSectionHeaders = exerciseGroups.length > 1

  const renderExerciseCard = (ex, i) => (
    <div key={i} style={styles.exerciseCard}>
      <div style={styles.exerciseCardHead}>
        <span style={styles.exerciseCardName}>{ex.name}</span>
        <button
          type="button"
          style={styles.iconButton}
          onClick={() => removeExercise(i)}
          aria-label={t('gym.templates.removeExercise')}
        >
          <X size={16} strokeWidth={2.2} />
        </button>
      </div>
      <div style={styles.exerciseFields}>
        <label style={styles.field}>
          <span style={styles.fieldLabel}>{t('gym.log.set')}</span>
          <input
            type="text"
            inputMode="numeric"
            value={ex.sets}
            onChange={(e) => updateExercise(i, 'sets', e.target.value)}
            onBlur={() => blurDraftField(i, 'sets')}
            style={styles.fieldInput}
            aria-label={t('gym.log.set')}
          />
        </label>
        <label style={styles.field}>
          <span style={styles.fieldLabel}>{ex.timed ? 'sec' : t('gym.reps')}</span>
          <input
            type="text"
            inputMode="numeric"
            value={ex.reps}
            onChange={(e) => updateExercise(i, 'reps', e.target.value)}
            onBlur={() => blurDraftField(i, 'reps')}
            style={styles.fieldInput}
            aria-label={ex.timed ? 'sec' : t('gym.reps')}
          />
        </label>
        {!ex.noKg && !ex.timed && (
          <label style={styles.field}>
            <span style={styles.fieldLabel}>kg</span>
            <input
              type="text"
              inputMode="decimal"
              value={ex.kg}
              onChange={(e) => updateExercise(i, 'kg', e.target.value)}
              onBlur={() => blurDraftField(i, 'kg')}
              style={styles.fieldInput}
              aria-label="kg"
            />
          </label>
        )}
      </div>
    </div>
  )

  // ---- View: exercise picker ----
  if (view === 'pick_exercise') {
    return (
      <div style={styles.overlay} role="dialog" aria-label={t('gym.templates.pickTitle')}>
        <div style={styles.sheet}>
          <div style={styles.header}>
            <button type="button" style={styles.headerButton} onClick={() => setView('new')} aria-label={t('gym.back')}>
              <BackIcon size={22} strokeWidth={2.2} />
            </button>
            <h2 style={styles.headerTitle}>{t('gym.templates.pickTitle')}</h2>
          </div>
          <div style={styles.pickTools}>
            <div style={styles.searchRow}>
              <Search size={16} strokeWidth={2.2} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('gym.pick.search')}
                style={styles.searchInput}
                aria-label={t('gym.pick.search')}
              />
            </div>
            <div style={styles.chips}>
              {['all', ...EXERCISE_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  style={{ ...styles.chip, ...(category === cat ? styles.chipActive : null) }}
                >
                  {cat === 'all' ? t('gym.type.all') : t(CATEGORY_LABEL_KEYS[cat])}
                </button>
              ))}
            </div>
          </div>
          <div style={styles.scroll}>
            {filtered.length === 0 ? (
              <div style={styles.emptyInline}>{t('gym.pick.empty')}</div>
            ) : (
              filtered.map((ex) => (
                <button key={ex.id} type="button" style={styles.pickRow} onClick={() => addExercise(ex)}>
                  <span style={styles.pickRowName}>{ex.name}</span>
                  <span style={styles.pickRowCat}>{t(CATEGORY_LABEL_KEYS[ex.category])}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    )
  }

  // ---- View: new / edit template ----
  if (view === 'new') {
    return (
      <div style={styles.overlay} role="dialog" aria-label={editingTemplate ? t('gym.templates.editTitle') : t('gym.templates.newTitle')}>
        <div style={styles.sheet}>
          <div style={styles.header}>
            <button
              type="button"
              style={styles.headerButton}
              onClick={() => { resetForm(); setView('list') }}
              aria-label={t('gym.back')}
            >
              <BackIcon size={22} strokeWidth={2.2} />
            </button>
            <h2 style={styles.headerTitle}>{editingTemplate ? t('gym.templates.editTitle') : t('gym.templates.newTitle')}</h2>
          </div>
          <div style={styles.scroll}>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder={t('gym.templates.namePlaceholder')}
              style={styles.nameInput}
              aria-label={t('gym.templates.namePlaceholder')}
            />

            {exercises.length === 0 ? (
              <div style={styles.emptyCard}>{t('gym.templates.noExercises')}</div>
            ) : showSectionHeaders ? (
              <div style={styles.groupList}>
                {exerciseGroups.map((group) => {
                  const SectionIcon = SECTION_ICONS[group.sec]
                  return (
                    <div key={group.sec} style={styles.group}>
                      <div style={{ ...styles.sectionHeader, color: SECTION_COLORS[group.sec] }}>
                        <SectionIcon size={14} strokeWidth={2.4} />
                        <span>{t(SECTION_LABEL_KEYS[group.sec])}</span>
                        <span style={styles.sectionCount}>· {group.items.length}</span>
                      </div>
                      {group.items.map(({ ex, i }) => renderExerciseCard(ex, i))}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div style={styles.groupList}>
                {exercises.map((ex, i) => renderExerciseCard(ex, i))}
              </div>
            )}

            <button type="button" style={styles.addButton} onClick={() => setView('pick_exercise')}>
              + {t('gym.templates.addExercise')}
            </button>
          </div>

          <div style={styles.footer}>
            <button
              type="button"
              onClick={saveTemplate}
              disabled={!canSave}
              style={{ ...styles.saveButton, ...(!canSave ? styles.saveButtonDisabled : null) }}
            >
              {t('gym.templates.save')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ---- View: template list ----
  return (
    <div style={styles.overlay} role="dialog" aria-label={t('gym.templates')}>
      <div style={styles.sheet}>
        <div style={styles.header}>
          <button type="button" style={styles.headerButton} onClick={onClose} aria-label={t('gym.templates.close')}>
            <X size={22} strokeWidth={2.2} />
          </button>
          <h2 style={{ ...styles.headerTitle, flex: 1 }}>{t('gym.templates')}</h2>
          <button type="button" style={styles.newButton} onClick={() => setView('new')}>
            + {t('gym.templates.new')}
          </button>
        </div>

        <div style={styles.scroll}>
          {templates.length === 0 ? (
            <div style={styles.emptyState}>
              <ClipboardList size={36} strokeWidth={1.6} style={{ color: 'var(--muted)', marginBottom: 10 }} />
              <div>{t('gym.templates.empty')}</div>
              <div style={styles.emptyHint}>{t('gym.templates.emptyHint')}</div>
            </div>
          ) : (
            templates.map((tpl) => {
              const groups = SECTION_ORDER
                .map((sec) => ({ sec, items: (tpl.exercises || []).filter((ex) => getSection(ex) === sec) }))
                .filter((g) => g.items.length > 0)
              const multiSection = groups.length > 1
              const armed = confirmDeleteId === tpl.id
              return (
                <div key={tpl.id} style={styles.templateCard}>
                  <div style={styles.templateCardHead}>
                    <span style={styles.templateName}>{tpl.name}</span>
                    <div style={styles.templateActions}>
                      <button
                        type="button"
                        style={styles.iconButton}
                        onClick={() => openEdit(tpl)}
                        aria-label={t('gym.templates.editTitle')}
                      >
                        <Pencil size={15} strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        style={{ ...styles.iconButton, ...(armed ? styles.deleteArmed : null) }}
                        onClick={() => (armed ? deleteTemplate(tpl.id) : setConfirmDeleteId(tpl.id))}
                        aria-label={t('gym.templates.delete')}
                      >
                        {armed ? (
                          <span style={styles.deleteConfirmText}>{t('gym.templates.deleteConfirm')}</span>
                        ) : (
                          <Trash2 size={15} strokeWidth={2.2} />
                        )}
                      </button>
                    </div>
                  </div>
                  <div style={styles.templateSummary}>
                    {multiSection ? (
                      groups.map((g) => {
                        const SectionIcon = SECTION_ICONS[g.sec]
                        return (
                          <div key={g.sec} style={styles.templateSummaryLine}>
                            <span style={{ ...styles.templateSummarySection, color: SECTION_COLORS[g.sec] }}>
                              <SectionIcon size={12} strokeWidth={2.4} />
                              {t(SECTION_LABEL_KEYS[g.sec])}:
                            </span>
                            {g.items.map((ex) => `${ex.name} ${ex.sets}×${fmtReps(ex)}`).join(', ')}
                          </div>
                        )
                      })
                    ) : (
                      <div style={styles.templateSummaryLine}>
                        {(tpl.exercises || []).map((ex) => `${ex.name} ${ex.sets}×${fmtReps(ex)}`).join(' · ')}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    style={styles.loadButton}
                    onClick={() => { if (onLoadTemplate) onLoadTemplate(tpl); if (onClose) onClose() }}
                  >
                    <Play size={15} strokeWidth={2.4} />
                    {t('gym.templates.load')}
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  // Fixed overlay over the hub: SwipeNav hard-ignores touches
  // starting inside fixed chrome, so the modal never starts a
  // page swipe. zIndex above the bottom nav (which is not fixed
  // here — the modal covers it).
  overlay: {
    position: 'fixed', inset: 0, zIndex: 50,
    background: 'var(--surface)',
  },
  sheet: {
    width: '100%', maxWidth: 430, height: '100%',
    margin: '0 auto', boxSizing: 'border-box',
    display: 'flex', flexDirection: 'column',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '12px 16px', flexShrink: 0,
    borderBottom: '1px solid var(--border-soft)',
  },
  headerButton: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: 'var(--text)', padding: 4, display: 'flex',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { margin: 0, fontSize: 17, fontWeight: 800 },
  newButton: {
    background: 'var(--green)', color: '#fff', border: 'none',
    borderRadius: 8, padding: '6px 12px', fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
  },
  scroll: {
    flex: 1, overflowY: 'auto', padding: 16,
    display: 'flex', flexDirection: 'column', gap: 12,
  },
  pickTools: { display: 'flex', flexDirection: 'column', gap: 8, padding: '10px 16px 0', flexShrink: 0 },
  searchRow: {
    display: 'flex', alignItems: 'center', gap: 8,
    border: '1px solid var(--border-soft)', borderRadius: 10,
    background: 'var(--card-bg)', padding: '0 12px',
  },
  searchInput: {
    flex: 1, minWidth: 0, padding: '9px 0', border: 'none', outline: 'none',
    background: 'transparent', color: 'var(--text)', fontSize: 16, fontFamily: 'inherit',
  },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 5 },
  chip: {
    padding: '3px 10px', borderRadius: 14, fontSize: 12, fontWeight: 600,
    border: '1px solid var(--border-soft)', cursor: 'pointer',
    background: 'transparent', color: 'var(--text)', fontFamily: 'inherit',
  },
  chipActive: { background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' },
  pickRow: {
    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
    textAlign: 'start', cursor: 'pointer', padding: 12,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, color: 'var(--text)', font: 'inherit', fontSize: 14,
  },
  pickRowName: { flex: 1, minWidth: 0, fontWeight: 600 },
  pickRowCat: { fontSize: 11, color: 'var(--muted)', flexShrink: 0 },
  emptyInline: {
    textAlign: 'center', padding: 24, fontSize: 14, color: 'var(--muted)',
  },
  nameInput: {
    padding: '10px 12px', borderRadius: 10, fontSize: 16,
    border: '1px solid var(--border-soft)', outline: 'none',
    background: 'var(--card-bg)', color: 'var(--text)', fontFamily: 'inherit',
    width: '100%', boxSizing: 'border-box',
  },
  emptyCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, textAlign: 'center', padding: 24,
    color: 'var(--muted)', fontSize: 14,
  },
  groupList: { display: 'flex', flexDirection: 'column', gap: 12 },
  group: { display: 'flex', flexDirection: 'column', gap: 8 },
  sectionHeader: {
    display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
    fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.4,
  },
  sectionCount: { fontWeight: 500, opacity: 0.5 },
  exerciseCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 12, display: 'flex', flexDirection: 'column', gap: 8,
  },
  exerciseCardHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  exerciseCardName: { fontSize: 14, fontWeight: 700, minWidth: 0 },
  iconButton: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: 'var(--muted)', padding: 4, display: 'flex',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  exerciseFields: { display: 'flex', gap: 8 },
  field: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 },
  fieldLabel: { fontSize: 11, color: 'var(--muted)' },
  fieldInput: {
    width: '100%', padding: '7px 8px', borderRadius: 8, fontSize: 16,
    border: '1px solid var(--border-soft)', outline: 'none', boxSizing: 'border-box',
    background: 'var(--surface)', color: 'var(--text)', fontFamily: 'inherit',
  },
  addButton: {
    padding: '10px 0', borderRadius: 10, fontSize: 14, fontWeight: 500,
    cursor: 'pointer', border: '1px dashed var(--border-soft)',
    background: 'transparent', color: 'var(--green)', fontFamily: 'inherit',
  },
  footer: {
    padding: '12px 16px', paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
    borderTop: '1px solid var(--border-soft)', flexShrink: 0,
  },
  saveButton: {
    width: '100%', padding: '13px 0', borderRadius: 12, fontSize: 16, fontWeight: 600,
    border: 'none', cursor: 'pointer', background: 'var(--green)', color: '#fff', fontFamily: 'inherit',
  },
  saveButtonDisabled: { background: 'var(--border-soft)', cursor: 'default' },
  emptyState: { textAlign: 'center', padding: 32, color: 'var(--muted)', fontSize: 14, display: 'flex', flexDirection: 'column', alignItems: 'center' },
  emptyHint: { fontSize: 12, marginTop: 8, opacity: 0.7 },
  templateCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  templateCardHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 8 },
  templateName: { fontSize: 15, fontWeight: 700, minWidth: 0 },
  templateActions: { display: 'flex', gap: 2, flexShrink: 0 },
  deleteArmed: { color: 'var(--danger-text)' },
  deleteConfirmText: { fontSize: 12, fontWeight: 700 },
  templateSummary: { marginBottom: 10 },
  templateSummaryLine: { fontSize: 12, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 4 },
  templateSummarySection: {
    fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3, marginInlineEnd: 4,
  },
  loadButton: {
    width: '100%', padding: '9px 0', borderRadius: 10, fontSize: 14, fontWeight: 600,
    border: 'none', cursor: 'pointer', background: 'var(--purple)', color: '#fff',
    fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
}
