/**
 * WeightWeekly.jsx — goNutriTrack · the weekly progress section
 *
 * Production's weekly section (WeightPage.jsx): a bordered card
 * with a "Εβδομαδιαία πρόοδος" header, the current week's
 * Monday–Sunday label on the left and the week's change vs its
 * target on the right with a status square — and, when the week
 * has no weighing yet, an amber note asking to log the weight.
 * Icons are lucide (BarChart3 / Calendar / Scale); production
 * uses emojis there.
 */
import { BarChart3, Calendar, Scale } from 'lucide-react'
import { t } from '../i18n'
import { fmtNum } from '../lib/progressFormat'

export default function WeightWeekly({ week, lang }) {
  if (!week) return null
  const actual = week.actual
  const better = actual !== null && ((week.target < 0 && actual <= week.target) || (week.target > 0 && actual >= week.target))
  const onTrack = actual !== null && Math.abs(actual - week.target) <= 0.2
  const numberColor = actual === null ? 'var(--text-faint)'
    : better ? 'var(--gauge-deep)' : onTrack ? 'var(--green)' : 'var(--danger)'
  const squareColor = actual === null ? null
    : better ? 'var(--green)' : onTrack ? 'var(--gauge-yellow)' : 'var(--danger)'
  return (
    <section style={styles.card}>
      <div style={styles.head}>
        <BarChart3 size={13} /> {t('progress.weight.weeklyProgress')}
      </div>
      <div style={styles.body}>
        <div style={{ ...styles.row, marginBottom: actual === null ? 8 : 0 }}>
          <span style={styles.date}>
            <Calendar size={12} /> {week.label}
          </span>
          <div style={styles.values}>
            <span style={{ ...styles.actual, color: numberColor }}>
              {actual === null ? '—' : `${actual > 0 ? '+' : ''}${fmtNum(actual, lang)} kg`}
            </span>
            <span style={styles.target}>/ {week.target > 0 ? '+' : ''}{fmtNum(week.target, lang, 2)} kg</span>
            <span style={{ ...styles.square, background: squareColor || 'transparent', borderColor: squareColor || 'var(--border)' }} />
          </div>
        </div>
        {actual === null && (
          <div style={styles.note}>
            <Scale size={12} /> {t('progress.weight.logPrompt')}
          </div>
        )}
      </div>
    </section>
  )
}

const styles = {
  card: {
    border: '1px solid var(--border-soft)', borderRadius: 14,
    overflow: 'hidden', background: 'var(--card-bg)',
  },
  head: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '10px 14px', background: 'var(--surface-soft)',
    fontSize: 12, fontWeight: 500,
  },
  body: { padding: '12px 14px', background: 'var(--card-bg)' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  date: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--gauge-deep)', fontWeight: 600 },
  values: { display: 'flex', gap: 6, alignItems: 'center' },
  actual: { fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums' },
  target: { fontSize: 10, color: 'var(--text-faint)', fontVariantNumeric: 'tabular-nums' },
  square: { width: 14, height: 14, borderRadius: 4, border: '1px solid', flexShrink: 0 },
  note: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: 11, color: 'var(--macro-carbs)', background: 'var(--gauge-amber-bg)',
    borderRadius: 8, padding: '6px 10px',
  },
}
