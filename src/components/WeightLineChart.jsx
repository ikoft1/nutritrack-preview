/**
 * WeightLineChart.jsx — goNutriTrack · SVG weight trend chart
 *
 * Shared by the Progress hub weight card and the Weight page.
 * Pure SVG — production loads Chart.js from a CDN at runtime for
 * this chart; the preview draws it itself (no external script, no
 * network, no library). The colours are production's V1 chart:
 * the weight line is purple #534AB7 with a pale fill and the
 * target is a green dashed line; the target is labelled inline
 * ("Στόχος 90") and the min/max points are annotated, so the
 * chart reads at a glance at 360px without a legend — production's
 * Chart.js version needs the legend row and the axis ticks to say
 * the same thing.
 *
 * logs: [{ date: 'YYYY-MM-DD', weight: number }], oldest first.
 */
import { t } from '../i18n'

function fmtDate(dateStr, lang) {
  const d = new Date(`${dateStr}T00:00:00`)
  const locale = lang === 'el' ? 'el-GR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
}

function fmtNum(n, lang) {
  const locale = lang === 'el' ? 'el-GR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'
  return Number(n).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

export default function WeightLineChart({ logs = [], targetWeight = null, lang = 'el', height = 190 }) {
  const rows = [...logs].sort((a, b) => (a.date < b.date ? -1 : 1))
  if (rows.length === 0) return null

  const W = 320
  const H = height
  const padL = 36
  const padR = 10
  const padT = 14
  const padB = 22
  const innerW = W - padL - padR
  const innerH = H - padT - padB

  const weights = rows.map((r) => r.weight)
  const lo = Math.min(...weights, targetWeight ?? Infinity)
  const hi = Math.max(...weights, targetWeight ?? -Infinity)
  const min = lo - 1
  const max = hi + 1

  const x = (i) => padL + (rows.length === 1 ? innerW / 2 : (i / (rows.length - 1)) * innerW)
  const y = (w) => padT + (1 - (w - min) / (max - min)) * innerH

  const line = rows.map((r, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(r.weight).toFixed(1)}`).join(' ')
  const area = `${line} L${x(rows.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${x(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`

  // Y gridlines: whole-kilo steps, labelled with the kg suffix
  // like production's Chart.js axis.
  const yTicks = []
  for (let v = Math.ceil(min / 5) * 5; v <= max; v += 5) yTicks.push(v)
  // X labels: at most 6, evenly spread.
  const labelIdx = rows.length <= 6
    ? rows.map((_, i) => i)
    : Array.from({ length: 6 }, (_, k) => Math.round((k * (rows.length - 1)) / 5))

  const targetY = targetWeight != null ? y(targetWeight) : null
  const minW = Math.min(...weights)
  const maxW = Math.max(...weights)
  const last = rows[rows.length - 1]

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: 'block', overflow: 'visible' }} role="img">
      {yTicks.map((v, i) => (
        <g key={i}>
          <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="var(--border-faint)" strokeWidth="1" />
          <text x={padL - 5} y={y(v) + 3} fontSize="9" fill="var(--text-faint)" textAnchor="end">{fmtNum(v, lang, 0)} kg</text>
        </g>
      ))}
      {labelIdx.map((i) => (
        <text key={i} x={x(i)} y={H - 6} fontSize="9" fill="var(--text-faint)" textAnchor="middle">
          {fmtDate(rows[i].date, lang)}
        </text>
      ))}
      <path d={area} fill="rgba(83,74,183,0.08)" opacity="1" />
      {targetY != null && (
        <g>
          <line x1={padL} y1={targetY} x2={W - padR} y2={targetY} stroke="var(--green)" strokeWidth="1.5" strokeDasharray="6 3" />
          <text x={W - padR} y={targetY - 4} fontSize="9" fill="var(--green)" textAnchor="end" fontWeight="600">
            {t('progress.weight.chartTarget')} {fmtNum(targetWeight, lang)}
          </text>
        </g>
      )}
      <path d={line} fill="none" stroke="var(--purple)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {rows.map((r, i) => (
        <circle key={r.date + i} cx={x(i)} cy={y(r.weight)} r={r.weight === minW || r.weight === maxW ? 3.5 : 2.5} fill="var(--purple)" stroke="var(--surface)" strokeWidth="1" />
      ))}
      <text x={x(0)} y={y(maxW) - 8} fontSize="9" fill="var(--text-soft)" textAnchor="start">
        max {fmtNum(maxW, lang)}
      </text>
      <text x={x(rows.length - 1)} y={y(minW) + 14} fontSize="9" fill="var(--text-soft)" textAnchor="end">
        min {fmtNum(minW, lang)}
      </text>
      <text x={x(rows.length - 1)} y={y(last.weight) - 8} fontSize="10" fill="var(--purple)" fontWeight="700" textAnchor="end">
        {fmtNum(last.weight, lang)}
      </text>
    </svg>
  )
}
