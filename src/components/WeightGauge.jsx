/**
 * WeightGauge.jsx — goNutriTrack · the Weight page's gauge card
 *
 * The 270° gauge from production's WeightPage (WeightGauge, lines
 * 29-100): progress toward the target on a 270° arc starting at
 * 135°, the expected-weight pin from the weekly rate, the target
 * flag at the arc end, and the BMI INSIDE the circle above the big
 * weight number (small «ΔΜΣ 32,4» + category label, then the
 * current weight at 40px). Two distinct markers sit ON the arc:
 * the current position — a visible dot at the end of the progress
 * arc (not just the round linecap) — and the program/expected
 * position — a drawn pin. The flag is a green circle with a Flag
 * icon. Production uses pin/flag emojis for the pin and flag; the
 * preview draws them instead (MapPin + Flag lucide icons, no
 * literal emojis anywhere). The arc turns amber when the current
 * weight is behind the expected position, as in production. The
 * gauge is inline SVG with production's geometry (220px, 270°
 * arc, start 135°); the meta grid below keeps start weight +
 * total loss only (the BMI moved inside the circle), then the
 * schedule status (on track / ahead / behind vs the expected
 * weight) and the "kg to go" line. Takes the sorted logs and
 * derives everything; renders nothing when there are no logs.
 */
import { MapPin, Flag } from 'lucide-react'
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

// Gauge arc geometry: 270° arc, start at 135°, sweep clockwise
// (production's WeightGauge: size 220, stroke 16, r 96).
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
  const bmiColor = bmiCat === 'normal' ? 'var(--green)' : bmiCat === 'under' ? 'var(--warning)' : 'var(--danger)'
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
  // Behind the expected position the arc turns amber, as in production.
  const behind = expectedFrac != null && frac < expectedFrac
  const progressColor = behind ? 'var(--warning)' : 'var(--green)'
  const gaugeDeg = 135 + Math.max(0.001, frac) * 270
  const pinDeg = expectedFrac != null ? 135 + expectedFrac * 270 : null

  const [curX, curY] = polar(110, 110, 96, gaugeDeg)
  const [pinX, pinY] = pinDeg != null ? polar(110, 110, 96, pinDeg) : [0, 0]
  const [flagX, flagY] = polar(110, 110, 96, 405)

  return (
    <section style={styles.card}>
      <div style={styles.gaugeWrap}>
        <svg width="220" height="220" viewBox="0 0 220 220" style={{ display: 'block' }}>
          <path d={arcPath(110, 110, 96, 135, 405)} fill="none" stroke="var(--border-soft)" strokeWidth="16" strokeLinecap="round" />
          <path d={arcPath(110, 110, 96, 135, gaugeDeg)} fill="none" stroke={progressColor} strokeWidth="16" strokeLinecap="round" />
          {/* Current position: a visible dot at the end of the progress arc. */}
          <circle data-marker="current" cx={curX.toFixed(1)} cy={curY.toFixed(1)} r="8" fill={progressColor} stroke="var(--card-bg)" strokeWidth="2.5" />
        </svg>
        {/* Program/expected position: a drawn pin, tip on the arc. */}
        {pinDeg != null && (
          <div data-marker="expected" style={{ position: 'absolute', left: pinX, top: pinY, transform: 'translate(-50%, -100%)', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))', lineHeight: 0 }}>
            <MapPin size={22} color="var(--text-soft)" fill="var(--surface)" />
          </div>
        )}
        {/* Target flag at the arc end. */}
        <div data-marker="target" style={{ position: 'absolute', left: flagX, top: flagY, transform: 'translate(-50%, -50%)', width: 30, height: 30, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}>
          <Flag size={15} color="#fff" />
        </div>
        <div style={styles.gaugeCenter}>
          {bmi != null && (
            <div style={styles.bmiLine}>
              {t('progress.weight.bmi')} {bmi.toFixed(1).replace('.', ',')}<br />
              <span style={{ ...styles.bmiCat, color: bmiColor }}>{t(`progress.weight.bmi.${bmiCat}`)}</span>
            </div>
          )}
          <div style={styles.weightBig}>
            {fmtNum(current, lang)}
            <span style={styles.weightUnit}> kg</span>
          </div>
        </div>
      </div>
      <div style={styles.targetLine}>
        {t('progress.weight.target')} {fmtNum(targetWeight, lang)} kg · {t('progress.weight.weeksToGoal', { n: weeks })}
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
  gaugeWrap: { position: 'relative', width: 220, height: 220, margin: '0 auto' },
  gaugeCenter: {
    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', textAlign: 'center',
    padding: '0 30px', pointerEvents: 'none',
  },
  bmiLine: { fontSize: 12, color: 'var(--text-soft)', marginBottom: 2, lineHeight: 1.3 },
  bmiCat: { fontSize: 11 },
  weightBig: { fontSize: 40, fontWeight: 700, color: 'var(--text)', lineHeight: 1 },
  weightUnit: { fontSize: 16, fontWeight: 500, color: 'var(--text-soft)' },
  targetLine: { fontSize: 12, color: 'var(--text-soft)', textAlign: 'center', marginTop: 8 },
  gaugeMeta: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginTop: 10 },
  gaugeMetaItem: {
    background: 'var(--surface-soft)', borderRadius: 10, padding: '8px 10px',
    display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', textAlign: 'center',
  },
  gaugeMetaLabel: { fontSize: 11, color: 'var(--text-soft)' },
  gaugeMetaValue: { fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
  scheduleRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8,
    marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border-faint)',
  },
  scheduleLabel: { fontSize: 13, color: 'var(--text-soft)' },
  scheduleValue: { fontSize: 13, fontWeight: 700 },
  goalLeftLine: { fontSize: 13, color: 'var(--text-soft)', textAlign: 'center', marginTop: 8 },
}
