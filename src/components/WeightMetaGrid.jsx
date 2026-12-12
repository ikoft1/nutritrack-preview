/**
 * WeightMetaGrid.jsx — goNutriTrack · start / total loss / target grid
 *
 * Production's meta grid (WeightPage.jsx): three columns, the
 * middle one divided from the others, plain numbers (no kg
 * suffix). The total loss is the loss since the goal was set
 * (start weight − current weight): green when positive, orange
 * when the weight went up.
 */
import { t } from '../i18n'
import { fmtNum } from '../lib/progressFormat'

export default function WeightMetaGrid({ start, totalChange, target, lang }) {
  if (start == null && target == null) return null
  return (
    <section style={styles.grid}>
      <div>
        <div style={styles.label}>{t('progress.weight.startWeight')}</div>
        <div style={styles.value}>{start != null ? fmtNum(start, lang) : '—'}</div>
      </div>
      <div style={styles.middle}>
        <div style={styles.label}>{t('progress.weight.totalLoss')}</div>
        <div style={{ ...styles.value, color: totalChange > 0 ? 'var(--green)' : totalChange < 0 ? 'var(--danger)' : 'var(--text)' }}>
          {totalChange != null ? fmtNum(totalChange, lang) : '—'}
        </div>
      </div>
      <div>
        <div style={styles.label}>{t('progress.weight.targetWeight')}</div>
        <div style={styles.value}>{target != null ? fmtNum(target, lang) : '—'}</div>
      </div>
    </section>
  )
}

const styles = {
  grid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 0,
    textAlign: 'center', background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)', borderRadius: 14, padding: '12px 0',
  },
  middle: { borderInlineStart: '1px solid var(--border-soft)', borderInlineEnd: '1px solid var(--border-soft)' },
  label: { fontSize: 12, color: 'var(--text-soft)', marginBottom: 4 },
  value: { fontSize: 22, fontWeight: 700, color: 'var(--text)', fontVariantNumeric: 'tabular-nums' },
}
