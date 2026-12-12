/**
 * WeightGauge.jsx — goNutriTrack · the Weight page's gauge
 *
 * Production's WeightGauge (src/pages/WeightPage.jsx, lines
 * 29-100): a 270° arc starting at 135°, the progress fill toward
 * the target, the expected-weight pin and the target flag ON the
 * arc, and the BMI INSIDE the circle above the big weight number.
 * Production uses pin/flag emojis; the preview draws them (lucide
 * MapPin + Flag, no literal emojis anywhere). The arc is orange
 * #E8943A when the current weight is behind the expected position
 * and light green #5DCAA5 otherwise — production's literal
 * colours, as CSS variables so the dark-theme sweep stays clean.
 * No dot at the end of the progress arc: production ends the arc
 * with a round linecap and nothing else. The page owns the
 * arithmetic and passes current/start/target/expected/bmi in,
 * exactly like production's WeightPage does; renders nothing
 * when there is no current weight.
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

export default function WeightGauge({ current, start, target, expected, bmi, lang }) {
  if (current == null) return null

  const bmiCat = bmi != null ? bmiCategory(bmi) : null

  // Gauge: 0% = start weight, 100% = target.
  const frac = start != null && target != null && start !== target
    ? Math.min(1, Math.max(0, (start - current) / (start - target)))
    : 0
  const expectedFrac = expected != null && start != null && target != null && start !== target
    ? Math.min(1, Math.max(0, (start - expected) / (start - target)))
    : null
  // Behind the expected position the arc turns orange, as in production.
  const behind = expectedFrac != null && frac < expectedFrac
  const progressColor = behind ? 'var(--warning)' : 'var(--gauge-ontrack)'
  const gaugeDeg = 135 + Math.max(0.001, frac) * 270
  const pinDeg = expectedFrac != null ? 135 + expectedFrac * 270 : null

  const [pinX, pinY] = pinDeg != null ? polar(110, 110, 96, pinDeg) : [0, 0]
  const [flagX, flagY] = polar(110, 110, 96, 405)

  return (
    <div style={styles.gaugeWrap}>
      <svg width="220" height="220" viewBox="0 0 220 220" style={{ display: 'block' }}>
        <path d={arcPath(110, 110, 96, 135, 405)} fill="none" stroke="var(--border-soft)" strokeWidth="16" strokeLinecap="round" />
        <path d={arcPath(110, 110, 96, 135, gaugeDeg)} fill="none" stroke={progressColor} strokeWidth="16" strokeLinecap="round" />
      </svg>
      {/* Program/expected position: a drawn pin, centred on the arc. */}
      {pinDeg != null && (
        <div data-marker="expected" style={{ position: 'absolute', left: pinX, top: pinY, transform: 'translate(-50%, -50%)', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))', lineHeight: 0 }}>
          <MapPin size={20} color="var(--gauge-pin)" fill="var(--gauge-pin)" />
        </div>
      )}
      {/* Target flag at the arc end: green circle, red flag. */}
      <div data-marker="target" style={{ position: 'absolute', left: flagX, top: flagY, transform: 'translate(-50%, -50%)', width: 30, height: 30, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}>
        <Flag size={15} color="var(--gauge-pin)" fill="var(--gauge-pin)" />
      </div>
      <div style={styles.gaugeCenter}>
        {bmi != null && (
          <div style={styles.bmiLine}>
            {t('progress.weight.bmi')} {fmtNum(bmi, lang)}<br />
            <span style={styles.bmiCat}>{t(`progress.weight.bmi.${bmiCat}`)}</span>
          </div>
        )}
        <div style={styles.weightBig}>
          {fmtNum(current, lang)}
          <span style={styles.weightUnit}> kg</span>
        </div>
      </div>
    </div>
  )
}

const styles = {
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
}
