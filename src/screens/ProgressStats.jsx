/**
 * ProgressStats.jsx — goNutriTrack · Στατιστικά (sub-page)
 *
 * The detailed statistics view from production's StatsPage: 6
 * summary cards, period chips (7/14/30), macro chips, the daily
 * bar chart, the macro donut, the weekend insight and the best
 * day. Everything re-aggregates live from the example day rows
 * when the period or the macro changes — production does the same
 * from its diary rows. Two deliberate changes from production:
 * the 14/30-day chart is the same SVG bar chart as the 7-day
 * one (production switches to a Chart.js line chart, which
 * changes the whole visual language at 14 days), and the
 * per-bar value labels drop at 14/30 days where they would
 * collide — the goal line and the summary cards carry the
 * numbers there instead. The donut is a grams share, as in
 * production. "On target" counts days at or under the kcal goal
 * (a loss goal: eating under it is on target), which is why the
 * screenshot reads 7/7. The macro names reuse the hub's
 * progress.hub.macro.* keys — the same words, one source.
 *
 * The summary cards are components/StatCard.jsx; the sub-page
 * header and bottom nav are the shared ProgressSubHeader and
 * ProgressNav. Number formatting lives in lib/progressFormat.
 *
 * Bottom nav: Σήμερα · Πρόοδος · [+] · Gym · Σεφ — Πρόοδος active.
 */
import { useState } from 'react'
import { Flame, Target } from 'lucide-react'
import { t } from '../i18n'
import { PROGRESS_GOALS } from '../data/progressExample'
import ProgressNav from '../components/ProgressNav'
import ProgressSubHeader from '../components/ProgressSubHeader'
import StatCard from '../components/StatCard'
import { langTag, fmtInt, fmtK, weekdayNarrow, fmtDateShort } from '../lib/progressFormat'

const PERIODS = [7, 14, 30]
const MACROS = [
  { key: 'kcal', field: 'kcal', goal: 'kcal', color: 'var(--macro-kcal)', unit: 'kcal' },
  { key: 'protein', field: 'protein', goal: 'protein', color: 'var(--macro-protein)', unit: 'g' },
  { key: 'carbs', field: 'carbs', goal: 'carbs', color: 'var(--macro-carbs)', unit: 'g' },
  { key: 'fat', field: 'fat', goal: 'fat', color: 'var(--macro-fat)', unit: 'g' },
  { key: 'fiber', field: 'fiber', goal: 'fiber', color: 'var(--macro-fiber)', unit: 'g' },
]

export default function ProgressStats({ dailyStats = [], onOpenQuickMenu }) {
  const [period, setPeriod] = useState(7)
  const [macroKey, setMacroKey] = useState('kcal')

  const lang = langTag()

  const rows = dailyStats.slice(-period)
  const days = rows.length || 1
  const macro = MACROS.find((m) => m.key === macroKey)
  const goal = PROGRESS_GOALS[macro.goal]

  const avg = (f) => rows.reduce((s, d) => s + (d[f] || 0), 0) / days
  const totalKcal = rows.reduce((s, d) => s + d.kcal, 0)
  const onTarget = rows.filter((d) => d.kcal <= PROGRESS_GOALS.kcal).length
  const avgWaterL = avg('waterMl') / 1000

  // Weekend insight: shows when the weekend/weekday gap is >= 100 kcal.
  const weekend = rows.filter((d) => [0, 6].includes(new Date(`${d.date}T00:00:00`).getDay()))
  const weekdays = rows.filter((d) => ![0, 6].includes(new Date(`${d.date}T00:00:00`).getDay()))
  const weAvg = weekend.length ? weekend.reduce((s, d) => s + d.kcal, 0) / weekend.length : 0
  const wdAvg = weekdays.length ? weekdays.reduce((s, d) => s + d.kcal, 0) / weekdays.length : 0
  const weDiff = Math.abs(weAvg - wdAvg)
  const showWeekend = weekend.length > 0 && weekdays.length > 0 && weDiff >= 100

  // Best day: closest to the kcal goal.
  const best = rows.reduce((bestSoFar, d) => (
    Math.abs(d.kcal - PROGRESS_GOALS.kcal) < Math.abs(bestSoFar.kcal - PROGRESS_GOALS.kcal) ? d : bestSoFar
  ), rows[0] || { date: '', kcal: 0 })

  // Macro donut: grams share over the period.
  const donutParts = [
    { key: 'protein', grams: avg('protein'), color: 'var(--macro-protein)' },
    { key: 'carbs', grams: avg('carbs'), color: 'var(--macro-carbs)' },
    { key: 'fat', grams: avg('fat'), color: 'var(--macro-fat)' },
    { key: 'fiber', grams: avg('fiber'), color: 'var(--macro-fiber)' },
  ]
  const donutTotal = donutParts.reduce((s, p) => s + p.grams, 0) || 1

  const cards = [
    { label: t('progress.stats.avgKcal'), value: fmtInt(avg('kcal'), lang), unit: t('progress.stats.perDay'), goal: fmtInt(PROGRESS_GOALS.kcal, lang) },
    { label: t('progress.stats.avgProtein'), value: `${fmtInt(avg('protein'), lang)}g`, unit: t('progress.stats.perDayShort'), goal: `${fmtInt(PROGRESS_GOALS.protein, lang)}g` },
    { label: t('progress.stats.logged'), value: `${days}/${period}`, unit: t('progress.stats.days'), goal: null },
    { label: t('progress.stats.totalKcal'), value: fmtK(totalKcal, lang), unit: '', goal: fmtK(PROGRESS_GOALS.kcal * period, lang) },
    { label: t('progress.stats.onTarget'), value: `${onTarget}/${days}`, unit: t('progress.stats.days'), goal: null },
    { label: t('progress.stats.avgWater'), value: `${avgWaterL.toFixed(1).replace('.', ',')}L`, unit: t('progress.stats.perDayShort'), goal: `${(PROGRESS_GOALS.waterMl / 1000).toFixed(1).replace('.', ',')}L` },
  ]

  // Bar chart geometry (SVG, dir=ltr so days run left to right).
  const chartW = 320
  const chartH = 150
  const padB = 20
  const innerH = chartH - padB
  const maxVal = Math.max(...rows.map((d) => d[macro.field]), goal * 1.05, 1)
  const slotW = chartW / rows.length
  const barW = Math.min(24, slotW * 0.62)
  const goalY = innerH - (goal / maxVal) * innerH

  // Donut geometry.
  const donutR = 52
  const donutC = 2 * Math.PI * donutR
  let donutOffset = 0

  return (
    <div style={styles.screen}>
      <ProgressSubHeader title={t('progress.stats.title')} />

      <div style={styles.chips}>
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            aria-pressed={period === p}
            style={{ ...styles.chip, ...(period === p ? styles.chipActive : null) }}
          >
            {p} {t('progress.stats.days')}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div style={styles.empty}>{t('progress.stats.noData')}</div>
      ) : (
        <>
          <div style={styles.grid}>
            {cards.map((c) => (
              <StatCard key={c.label} label={c.label} value={c.value} unit={c.unit} goal={c.goal} />
            ))}
          </div>

          <div style={styles.chips}>
            {MACROS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMacroKey(m.key)}
                aria-pressed={macroKey === m.key}
                style={{ ...styles.macroChip, ...(macroKey === m.key ? { ...styles.chipActive, border: `1px solid ${m.color}` } : null) }}
              >
                {t(`progress.hub.macro.${m.key === 'kcal' ? 'calories' : m.key}`)}
              </button>
            ))}
          </div>

          <section style={styles.chartCard}>
            <div style={styles.cardHead}>
              <h2 style={styles.cardTitle}>{t('progress.stats.chartTitle', { label: t(`progress.hub.macro.${macro.key === 'kcal' ? 'calories' : macro.key}`), days: period })}</h2>
            </div>
            <div dir="ltr" style={styles.chartWrap}>
              <svg width="100%" height={chartH} viewBox={`0 0 ${chartW} ${chartH}`} style={{ display: 'block', overflow: 'visible' }}>
                <line x1="0" x2={chartW} y1={goalY} y2={goalY} stroke="var(--text-soft)" strokeWidth="1.5" strokeDasharray="5 4" />
                <text x={chartW} y={goalY - 4} fontSize="9" fill="var(--text-soft)" textAnchor="end">
                  {t('progress.weight.target')} {fmtInt(goal, lang)}
                </text>
                {rows.map((d, i) => {
                  const v = d[macro.field] || 0
                  const h = Math.max(2, (v / maxVal) * innerH)
                  const isToday = i === rows.length - 1
                  const x = i * slotW + (slotW - barW) / 2
                  return (
                    <g key={d.date}>
                      <rect x={x} y={innerH - h} width={barW} height={h} rx={3} fill={macro.color} opacity={isToday ? 1 : 0.72} />
                      {period === 7 && (
                        <text x={x + barW / 2} y={innerH - h - 4} fontSize="8.5" fill="var(--text-faint)" textAnchor="middle">
                          {macro.key === 'kcal' ? fmtK(v, lang) : `${fmtInt(v, lang)}${macro.unit}`}
                        </text>
                      )}
                      {(period === 7 || i % 5 === 0 || i === rows.length - 1) && (
                        <text x={x + barW / 2} y={chartH - 5} fontSize="9" fill={isToday ? 'var(--text)' : 'var(--text-faint)'} textAnchor="middle" fontWeight={isToday ? 700 : 400}>
                          {period === 7 ? weekdayNarrow(d.date, lang) : fmtDateShort(d.date, lang)}
                        </text>
                      )}
                    </g>
                  )
                })}
              </svg>
            </div>
          </section>

          <section style={styles.chartCard}>
            <div style={styles.cardHead}>
              <h2 style={styles.cardTitle}>{t('progress.stats.distribution')}</h2>
            </div>
            <div style={styles.donutWrap}>
              <svg width="130" height="130" viewBox="0 0 130 130" style={{ flexShrink: 0 }}>
                <circle cx="65" cy="65" r={donutR} fill="none" stroke="var(--border-soft)" strokeWidth="16" />
                {donutParts.map((p) => {
                  const frac = p.grams / donutTotal
                  const dash = frac * donutC
                  const el = (
                    <circle
                      key={p.key}
                      cx="65" cy="65" r={donutR} fill="none" stroke={p.color} strokeWidth="16"
                      strokeDasharray={`${dash} ${donutC - dash}`}
                      strokeDashoffset={-donutOffset}
                      transform="rotate(-90 65 65)"
                    />
                  )
                  donutOffset += dash
                  return el
                })}
                <text x="65" y="61" fontSize="15" fontWeight="700" fill="var(--text)" textAnchor="middle">{fmtInt(avg('kcal'), lang)}</text>
                <text x="65" y="76" fontSize="9" fill="var(--text-faint)" textAnchor="middle">kcal</text>
              </svg>
              <div style={styles.donutLegend}>
                {donutParts.map((p) => (
                  <div key={p.key} style={styles.legendRow}>
                    <span style={{ ...styles.legendDot, background: p.color }} />
                    <span style={styles.legendLabel}>{t(`progress.hub.macro.${p.key}`)}</span>
                    <span style={styles.legendValue}>{Math.round((p.grams / donutTotal) * 100)}% · {fmtInt(p.grams, lang)}g</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {showWeekend && (
            <section style={styles.insightCard}>
              <Flame size={16} style={{ color: 'var(--warning)', flexShrink: 0 }} />
              <div style={styles.insightText}>
                {t('progress.stats.insight', {
                  diff: fmtInt(weDiff, lang),
                  more: t(weAvg >= wdAvg ? 'progress.stats.insightMore' : 'progress.stats.insightLess'),
                  weekday: fmtInt(wdAvg, lang),
                  weekend: fmtInt(weAvg, lang),
                })}
              </div>
            </section>
          )}

          <section style={styles.bestCard}>
            <Target size={16} style={{ color: 'var(--green)', flexShrink: 0 }} />
            <div style={styles.insightText}>
              {t('progress.stats.bestDay')}: {fmtDateShort(best.date, lang)} · {fmtInt(best.kcal, lang)} kcal
            </div>
          </section>
        </>
      )}

      <ProgressNav onFab={onOpenQuickMenu} />
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    padding: '20px 20px 96px', boxSizing: 'border-box',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  chips: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  chip: {
    padding: '7px 14px', borderRadius: 16, fontSize: 13, cursor: 'pointer',
    background: 'var(--surface-soft)', border: '1px solid var(--border-soft)', color: 'var(--text)',
  },
  chipActive: { background: 'var(--green)', border: '1px solid var(--green)', color: '#fff', fontWeight: 600 },
  macroChip: {
    padding: '7px 12px', borderRadius: 16, fontSize: 12.5, cursor: 'pointer',
    background: 'var(--surface-soft)', border: '1px solid var(--border-soft)', color: 'var(--text)',
  },
  chartCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  cardHead: { marginBottom: 8 },
  cardTitle: { margin: 0, fontSize: 15, fontWeight: 700 },
  chartWrap: { marginTop: 4 },
  donutWrap: { display: 'flex', alignItems: 'center', gap: 16, marginTop: 6 },
  donutLegend: { flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 },
  legendRow: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 },
  legendDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  legendLabel: { flex: 1 },
  legendValue: { fontWeight: 600, fontVariantNumeric: 'tabular-nums' },
  insightCard: {
    display: 'flex', gap: 10, alignItems: 'flex-start',
    background: 'var(--tint-amber)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: '12px 14px',
  },
  bestCard: {
    display: 'flex', gap: 10, alignItems: 'flex-start',
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: '12px 14px',
  },
  insightText: { fontSize: 13, lineHeight: 1.5 },
  empty: { fontSize: 13, color: 'var(--text-soft)', textAlign: 'center', padding: 24 },
}
