/**
 * Notifications.jsx — goNutriTrack · Ειδοποιήσεις (Profile sub-page, v1)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (navigate(-1), same as Preferences).
 *
 * Two sections, both from the user's own spec:
 *   "Νερό" — water reminders every 1–6 hours (user's choice, a
 *   slider, not pills), from 08:00 to 22:00 local time, and ONLY
 *   when water is below 80% of the daily target. The slider shows
 *   the chosen value ("κάθε 2 ώρες") and the day's reminder times
 *   computed from the interval (start 08:00, last at or before
 *   22:00) — the list is computed from state, never hardcoded.
 *   "Πρωτεΐνη" — one protein reminder, for users with GLP-1 ON
 *   or for anyone who enables it. Timing is the user's choice:
 *   once in the afternoon at 18:00, or before every meal (times
 *   from the shared slot table, following the meals-per-day
 *   setting). Both options fire only if protein is below the
 *   daily target — the full target, no percentage invented.
 *   Default timing is the afternoon (18:00).
 *
 * State lives in App.jsx (repo) so the hub row value
 * (Ενεργές/Ανενεργές) and this page share it; production values
 * come from the profile/preferences. The protein default is ON
 * when GLP-1 is ON (App initialises it from glp1Enabled); after
 * that the user's toggle wins — flipping GLP-1 does not force
 * it back. The screen itself only schedules settings — there is
 * no notification infrastructure in this preview.
 *
 * Production tokens (globals.css): every colour comes from a
 * CSS variable, so the screen works in light and dark themes.
 * The slider uses accentColor var(--green).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('notifications.*'). Reminder times and
 * numbers are DATA, not i18n keys. Chevrons flip with document
 * direction (Arabic).
 */
import { ChevronLeft, ChevronRight, Droplets, Beef, Clock, Info } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'
import { slotsFor } from '../data/mealSlots'

// Water window, fixed by the user: 08:00–22:00 local time.
// Reminder times start at 08:00, step by the interval, last one
// at or before 22:00.
const WATER_START_HOUR = 8
const WATER_END_HOUR = 22

const reminderTimes = (intervalHours) => {
  const times = []
  for (let h = WATER_START_HOUR; h <= WATER_END_HOUR; h += intervalHours) {
    times.push(`${String(h).padStart(2, '0')}:00`)
  }
  return times
}

// Protein timing options (pills, same pattern as the meals pills
// on the Preferences page). Default: afternoon 18:00.
const TIMING_OPTIONS = [
  { id: 'afternoon', labelKey: 'notifications.protein.timingAfternoon' },
  { id: 'beforeMeals', labelKey: 'notifications.protein.timingBeforeMeals' },
]

const Toggle = ({ on, onChange, label }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label}
    onClick={() => { if (onChange) onChange(!on) }}
    style={{ ...styles.switch, ...(on ? styles.switchOn : null) }}>
    <span style={{ ...styles.switchKnob, transform: on ? 'translateX(18px)' : 'translateX(0)' }} />
  </button>
)

export default function Notifications({ waterRemindersOn = true, onWaterRemindersChange, waterIntervalHours = 2, onWaterIntervalChange, proteinReminderOn = true, onProteinReminderChange, proteinReminderTiming = 'afternoon', onProteinReminderTimingChange, mealsPerDay = 4 }) {
  const navigate = useNavTransition()
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  const intervalLabel = waterIntervalHours === 1
    ? t('notifications.water.intervalOne')
    : t('notifications.water.intervalMany', { n: waterIntervalHours })
  const timesLine = reminderTimes(waterIntervalHours).join(', ')
  // Meal times, chronological — slotsFor keeps table order
  // (dinner 19:30 before snack2 16:30), so sort by time.
  const mealTimesLine = slotsFor(mealsPerDay).map((s) => s.time).sort().join(', ')

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('notifications.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('notifications.header.title')}</h1>
      </header>

      <section>
        <h2 style={styles.sectionTitle}>{t('notifications.water.title')}</h2>
        <div style={styles.card}>
          <div style={styles.toggleRow}>
            <span style={styles.rowIcon}>
              <Droplets size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('notifications.water.toggle')}</span>
            </span>
            <Toggle on={waterRemindersOn} onChange={onWaterRemindersChange}
              label={t('notifications.water.toggle')} />
          </div>
          {waterRemindersOn ? (
            <div style={styles.sliderBlock}>
              <div style={styles.sliderHeader}>
                <span style={styles.sliderLabel}>{t('notifications.water.every')}</span>
                <span style={styles.sliderValue}>{intervalLabel}</span>
              </div>
              <input type="range" min={1} max={6} step={1}
                value={waterIntervalHours}
                onChange={(e) => { if (onWaterIntervalChange) onWaterIntervalChange(Number(e.target.value)) }}
                aria-label={t('notifications.water.toggle')}
                style={styles.slider} />
              <p style={styles.infoLine}>
                <Clock size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
                <span>{timesLine}</span>
              </p>
              <p style={styles.infoLine}>
                <Clock size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
                <span>{t('notifications.water.window')}</span>
              </p>
              <p style={styles.infoLine}>
                <Info size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
                <span>{t('notifications.water.condition')}</span>
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('notifications.protein.title')}</h2>
        <div style={styles.card}>
          <div style={styles.toggleRow}>
            <span style={styles.rowIcon}>
              <Beef size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('notifications.protein.toggle')}</span>
            </span>
            <Toggle on={proteinReminderOn} onChange={onProteinReminderChange}
              label={t('notifications.protein.toggle')} />
          </div>
          <p style={styles.note}>{t('notifications.protein.note')}</p>
          {proteinReminderOn ? (
            <div style={styles.timingBlock}>
              <div style={styles.pillRow}>
                {TIMING_OPTIONS.map((option) => (
                  <button key={option.id} type="button"
                    onClick={() => { if (onProteinReminderTimingChange) onProteinReminderTimingChange(option.id) }}
                    style={{ ...styles.pill, ...(proteinReminderTiming === option.id ? styles.pillActive : null) }}
                    aria-pressed={proteinReminderTiming === option.id}>
                    {t(option.labelKey)}
                  </button>
                ))}
              </div>
              <p style={styles.infoLine}>
                <Clock size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
                <span>
                  {proteinReminderTiming === 'afternoon'
                    ? t('notifications.protein.afternoonLine')
                    : t('notifications.protein.beforeMealsLine', { times: mealTimesLine })}
                </span>
              </p>
              <p style={styles.infoLine}>
                <Info size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
                <span>{t('notifications.protein.condition')}</span>
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    paddingTop: 20, paddingInlineStart: 20, paddingInlineEnd: 20, paddingBottom: 110,
    boxSizing: 'border-box', color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  backButton: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden',
  },
  toggleRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14,
    minHeight: 52, boxSizing: 'border-box',
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  // Same switch as the Profile hub GLP-1 toggle: green track when
  // on, grey when off, white knob sliding right/left.
  switch: {
    width: 46, height: 28, borderRadius: 999, flexShrink: 0, cursor: 'pointer',
    background: 'var(--border-soft)', position: 'relative', border: 'none', padding: 0,
  },
  switchOn: { background: 'var(--green)' },
  switchKnob: {
    position: 'absolute', left: 3, top: 3, width: 22, height: 22, borderRadius: '50%',
    background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.25)',
    transition: 'transform 0.2s ease',
  },
  sliderBlock: {
    borderTop: '1px solid var(--border-soft)',
    paddingBlock: 14, paddingInlineStart: 14, paddingInlineEnd: 14,
  },
  sliderHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  sliderLabel: { fontSize: 15, fontWeight: 700 },
  sliderValue: { fontSize: 14, fontWeight: 700, color: 'var(--green)', whiteSpace: 'nowrap' },
  slider: { width: '100%', marginTop: 12, accentColor: 'var(--green)', cursor: 'pointer' },
  infoLine: {
    display: 'flex', alignItems: 'flex-start', gap: 8,
    margin: '10px 0 0', fontSize: 13, fontWeight: 500,
    color: 'var(--muted)', lineHeight: 1.45,
  },
  note: {
    margin: 0, paddingBlock: 0, paddingInlineStart: 14, paddingInlineEnd: 14, paddingBottom: 14,
    fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45,
  },
  timingBlock: {
    borderTop: '1px solid var(--border-soft)',
    paddingBlock: 14, paddingInlineStart: 14, paddingInlineEnd: 14,
  },
  pillRow: { display: 'flex', gap: 8 },
  pill: {
    flex: 1, minHeight: 44, borderRadius: 999, cursor: 'pointer',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', font: 'inherit', fontSize: 14, fontWeight: 700,
    paddingInline: 8, lineHeight: 1.25,
  },
  pillActive: { background: 'var(--green)', border: '1px solid var(--green)', color: '#fff' },
}
