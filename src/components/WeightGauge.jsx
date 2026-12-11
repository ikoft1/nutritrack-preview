/**
 * WeightGauge.jsx — goNutriTrack · the Weight page's gauge card
 *
 * The 270° gauge from production's WeightPage (progress toward
 * the target, the expected-weight pin from the weekly rate, the
 * BMI) with the start/loss/BMI meta grid, the schedule status
 * (on track / ahead / behind vs the expected weight) and the
 * "kg to go" line below it. Drawn as inline SVG with the same
 * geometry as production (270° arc, progress fill, expected
 * pin) — production loads Chart.js from a CDN for its chart,
 * the gauge here is plain SVG. Takes the sorted logs and
 * derives everything; renders nothing when there are no logs.
 */
import { t } from '../i18n'
import { fmtNum } from '../lib/progressFormat'

// BMI categories (production lib/mifflin.js bmiCategory).
function bmiCategory(bmi) {
  if (bmi < 18.5) return 'under'
  if (bmi < 25) return 'normal'
  if (bmi < 30) return 'over'
  return 'obese'
}

// Full weeks from the current weight to the goal at the weekly rate.
function weeksToGoal(current, goal, kgPerWeek) {
  const rate = Math.abs(kgPerWeek) || 0.5
  return Math.max(0, Math.ceil((current - goal) / rate))
}

// Gauge arc geometry: 270° arc, start at 135°, sweep clockwise.
function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]
}

function arcPath(cx, cy, r, fromDeg, toDeg) {
  const [x0, y0] = polar(cx, cy, r, fromDeg)
  const [x1, y1] = polar(cx, cy, r, toDeg)
  const large = (toDeg - fromDeg) % 360 > 180 ? 1 : 0
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}

export default function WeightGauge({ logs = [], targetWeight = 90, kgPerWeek = -0.5, heightCm = 175, lang }) {
  const latest = logs[logs.length - 1]
  const first = logs[0]
  const current = latest ? latest.weight : null
  const start = first ? first.weight : null
  if (current == null) return null

  const bmi = current && heightCm ? current / ((heightCm / 100) ** 2) : null
  const bmiCat = bmi != null ? bmiCategory(bmi) : null
  const weeks = weeksToGoal(current, targetWeight, kgPerWeek)
  const change = start != null ? current - start : null
  const goalLeft = Math.max(0, current - targetWeight)
  const reached = current <= targetWeight

  // Expected weight today from the weekly rate (production's pin).
  const weeksSinceStart = first && latest
    ? (new Date(`${latest.date}T00:00:00`) - new Date(`${first.date}T00:00:00`)) / (7 * 86400000)
    : 0
  const expected = start != null ? start + kgPerWeek * weeksSinceStart : null
  const scheduleGap = expected != null ? current - expected : null
  const schedule = scheduleGap == null ? null
    : scheduleGap <= -1 ? 'ahead'
    : scheduleGap >= 1 ? 'behind'
    : 'onTrack'

  // Gauge: 0% = start weight, 100% = target.
  const frac = start != null && start !== targetWeight
    ? Math.min(1, Math.max(0, (start - current) / (start - targetWeight)))
    : 0
  const expectedFrac = expected != null && start != null && start !== targetWeight
    ? Math.min(1, Math.max(0, (start - expected) / (start - targetWeight)))
    : null
  const gaugeDeg = 135 + frac * 270
  const pinDeg = expectedFrac != null ? 135 + expectedFrac * 270 : null

  return (
    <section style={styles.card}>
      <div style={styles.gaugeWrap}>
        <svg width="220" height="200" viewBox="0 0 220 200" style={{ display: 'block' }}>
          <path d={arcPath(110, 105, 88, 135, 405)} fill="none" stroke="var(--border-soft)" strokeWidth="14" strokeLinecap="round" />
          <path d={arcPath(110, 105, 88, 135, gaugeDeg)} fill="none" stroke="var(--green)" strokeWidth="14" strokeLinecap="round" />
          {pinDeg != null && (
            <circle cx={polar(110, 105, 88, pinDeg)[0]} cy={polar(110, 105, 88, pinDeg)[1]} r="5" fill="var(--surface)" stroke="var(--text-soft)" strokeWidth="2" />
          )}
          <text x="110" y="92" fontSize="11" fill="var(--text-soft)" textAnchor="middle">{t('progress.weight.current')}</text>
          <text x="110" y="122" fontSize="30" fontWeight="700" fill="var(--text)" textAnchor="middle">{fmtNum(current, lang)}</text>
          <text x="110" y="142" fontSize="12" fill="var(--text-soft)" textAnchor="middle">kg</text>
          <text x="110" y="164" fontSize="11.5" fill="var(--text-soft)" textAnchor="middle">
            {t('progress.weight.target')} {fmtNum(targetWeight, lang)} kg · {t('progress.weight.weeksToGoal', { n: weeks })}
          </text>
        </svg>
      </div>
      <div style={styles.gaugeMeta}>
        <div style={styles.gaugeMetaItem}>
          <span style={styles.gaugeMetaLabel}>{t('progress.weight.startWeight')}</span>
          <span style={styles.gaugeMetaValue}>{fmtNum(start, lang)} kg</span>
        </div>
        <div style={styles.gaugeMetaItem}>
          <span style={styles.gaugeMetaLabel}>{t('progress.weight.totalLoss')}</span>
          <span style={{ ...styles.gaugeMetaValue, color: change < 0 ? 'var(--green)' : 'var(--text)' }}>
            {fmtNum(change, lang)} kg
          </span>
        </div>
        <div style={styles.gaugeMetaItem}>
          <span style={styles.gaugeMetaLabel}>{t('progress.weight.bmi')}</span>
          <span style={styles.gaugeMetaValue}>{bmi.toFixed(1).replace('.', ',')}</span>
          <span style={{ ...styles.bmiBadge, background: bmiCat === 'normal' ? 'var(--green)' : bmiCat === 'under' ? 'var(--warning)' : 'var(--danger)' }}>
            {t(`progress.weight.bmi.${bmiCat}`)}
          </span>
        </div>
      </div>
      <div style={styles.scheduleRow}>
        <span style={styles.scheduleLabel}>{t('progress.weight.schedule')}</span>
        <span style={{ ...styles.scheduleValue, color: schedule === 'behind' ? 'var(--danger)' : 'var(--green)' }}>
          {schedule === 'behind'
            ? t('progress.weight.behind', { n: fmtNum(scheduleGap, lang) })
            : t(`progress.weight.${schedule}`)}
        </span>
      </div>
      <div style={styles.goalLeftLine}>
        {reached
          ? t('progress.weight.goalReached')
          : t('progress.weight.goalLeft', { n: fmtNum(goalLeft, lang) })}
      </div>
    </section>
  )
}

const styles = {
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  gaugeWrap: { display: 'flex', justifyContent: 'center' },
  gaugeMeta: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 6 },
  gaugeMetaItem: {
    background: 'var(--surface-soft)', borderRadius: 10, padding: '8px 10px',
    display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', textAlign: 'center',
  },
  gaugeMetaLabel: { fontSize: 11, color: 'var(--text-soft)' },
  gaugeMetaValue: { fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
  bmiBadge: { color: '#fff', fontSize: 11, fontWeight: 600, borderRadius: 10, padding: '2px 8px', marginTop: 2 },
  scheduleRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
    marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border-faint)',
  },
  scheduleLabel: { fontSize: 13, color: 'var(--text-soft)' },
  scheduleValue: { fontSize: 13, fontWeight: 700 },
  goalLeftLine: { fontSize: 13, color: 'var(--text-soft)', textAlign: 'center', marginTop: 8 },
}
