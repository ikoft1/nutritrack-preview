/**
 * MeasurementsChart.jsx — goNutriTrack · waist/hips trend chart
 *
 * The Μετρήσεις trend chart: two SVG lines (waist green, hips
 * purple) over the logged entries, with gridlines and a legend.
 * The WHR lives in its own box with the zone badge — production
 * puts it on a second chart axis, which reads poorly at 360px.
 */
import { t } from '../i18n'
import { fmtDate } from '../lib/progressFormat'

export default function MeasurementsChart({ logs = [], lang }) {
  const chartW = 320
  const chartH = 130
  const padL = 30
  const padR = 8
  const padT = 10
  const padB = 20
  const allVals = logs.flatMap((l) => [l.waist, l.hips])
  const cMin = Math.floor(Math.min(...allVals) - 3)
  const cMax = Math.ceil(Math.max(...allVals) + 3)
  const cx = (i) => padL + (logs.length === 1 ? (chartW - padL - padR) / 2 : (i / (logs.length - 1)) * (chartW - padL - padR))
  const cy = (v) => padT + (1 - (v - cMin) / (cMax - cMin)) * (chartH - padT - padB)
  const lineFor = (f) => logs.map((l, i) => `${i === 0 ? 'M' : 'L'}${cx(i).toFixed(1)},${cy(l[f]).toFixed(1)}`).join(' ')

  return (
    <section style={styles.card}>
      <div style={styles.cardTitle}>{t('progress.measurements.chartTitle')}</div>
      <div dir="ltr" style={styles.chartWrap}>
        <svg width="100%" height={chartH} viewBox={`0 0 ${chartW} ${chartH}`} style={{ display: 'block', overflow: 'visible' }}>
          {[0, 1, 2, 3, 4].map((k) => {
            const v = cMin + ((cMax - cMin) * k) / 4
            return (
              <g key={k}>
                <line x1={padL} y1={cy(v)} x2={chartW - padR} y2={cy(v)} stroke="var(--border-faint)" strokeWidth="1" />
                <text x={padL - 5} y={cy(v) + 3} fontSize="9" fill="var(--text-faint)" textAnchor="end">{Math.round(v)}</text>
              </g>
            )
          })}
          {logs.map((l, i) => (
            <text key={l.date} x={cx(i)} y={chartH - 5} fontSize="9" fill="var(--text-faint)" textAnchor="middle">
              {fmtDate(l.date, lang).replace(/ \d{4}$/, '')}
            </text>
          ))}
          <path d={lineFor('waist')} fill="none" stroke="var(--green)" strokeWidth="2" strokeLinejoin="round" />
          <path d={lineFor('hips')} fill="none" stroke="var(--purple)" strokeWidth="2" strokeLinejoin="round" />
          {logs.map((l, i) => (
            <g key={l.date}>
              <circle cx={cx(i)} cy={cy(l.waist)} r="3" fill="var(--green)" stroke="var(--surface)" strokeWidth="1" />
              <circle cx={cx(i)} cy={cy(l.hips)} r="3" fill="var(--purple)" stroke="var(--surface)" strokeWidth="1" />
            </g>
          ))}
        </svg>
      </div>
      <div style={styles.legend}>
        <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: 'var(--green)' }} />{t('progress.measurements.waistShort')}</span>
        <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: 'var(--purple)' }} />{t('progress.measurements.hipsShort')}</span>
      </div>
    </section>
  )
}

const styles = {
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: 700, marginBottom: 10 },
  chartWrap: { marginTop: 4 },
  legend: { display: 'flex', gap: 16, justifyContent: 'center', marginTop: 6, fontSize: 12, color: 'var(--text-soft)' },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
}
