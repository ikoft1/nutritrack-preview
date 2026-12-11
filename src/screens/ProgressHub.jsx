/**
 * ProgressHub.jsx — goNutriTrack · Πρόοδος (hub)
 *
 * The Progress tab: a scrollable hub of everything moving —
 * today's macro strip, the full micronutrient panel, the 7-day
 * muscle map, the weight trend, the 7-day energy bars, and links
 * to the detailed sub-pages (Στατιστικά / Μετρήσεις / Χάρτης
 * μυών). The content is production's ProgressV2 (data, sections,
 * numbers) but the presentation is the preview's: green card
 * language, the same header + bottom nav as Chef/Gym, SVG charts
 * drawn here instead of production's Chart.js, and the micro bars
 * on one consistent 3-band scale (≥80% green, 50–79% amber,
 * <50% red) where production's status colours vary by nutrient.
 * The muscle card shows the compact map with a "full map" row
 * below it (the map's own chips stay tappable — no button inside
 * a button). The weight card is the whole card, tappable to the
 * Weight page. The micronutrient rows are plain rows, not
 * buttons: production opens a detail sheet per nutrient, which
 * the preview does not have (yet).
 *
 * The micronutrient panel lives in components/MicrosPanel.jsx
 * (its % bar rows are components/MicroBar.jsx) and the bottom
 * nav in components/ProgressNav.jsx — this file stays the hub
 * shell (macro strip, muscle + weight cards, energy, links).
 *
 * Bottom nav: Αρχική · Πρόοδος · [+] · Gym · Σεφ — Πρόοδος active.
 */
import {
  BarChart3, ChevronLeft, ChevronRight,
  Map as MapIcon, Ruler, Scale, Flame,
} from 'lucide-react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import MuscleMap from '../components/MuscleMap'
import WeightLineChart from '../components/WeightLineChart'
import ProgressNav from '../components/ProgressNav'
import MicrosPanel from '../components/MicrosPanel'
import { TODAY_MACROS, PROGRESS_GOALS } from '../data/progressExample'
import { langTag, localeFor, fmtAmount, fmtDateShort } from '../lib/progressFormat'

function MiniRing({ pct, color, label }) {
  const size = 52
  const stroke = 5
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div style={styles.miniRing}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-soft)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(pct, 100) / 100)}
          strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <text x={size / 2} y={size / 2 + 4} fontSize="11" fontWeight="700" fill="var(--text)" textAnchor="middle">{pct}%</text>
      </svg>
      <span style={styles.miniRingLabel}>{label}</span>
    </div>
  )
}

export default function ProgressHub({ weightLogs = [], targetWeight = null, muscleVolume = {}, dailyStats = [] }) {
  const navigate = useNavTransition()

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight
  const lang = langTag()

  const sortedLogs = [...weightLogs].sort((a, b) => (a.date < b.date ? -1 : 1))
  const latest = sortedLogs[sortedLogs.length - 1]
  const first = sortedLogs[0]
  const change = latest && first ? (latest.weight - first.weight).toFixed(1).replace('.', ',') : null

  const week = dailyStats.slice(-7)
  const avgKcal = week.length ? Math.round(week.reduce((s, d) => s + d.kcal, 0) / week.length) : 0
  const goalKcal = PROGRESS_GOALS.kcal
  const energyTop = Math.max(...week.map((d) => d.kcal), goalKcal * 1.1, 1)
  const energyH = 110
  const todayStr = week.length ? week[week.length - 1].date : null

  const macroItems = [
    { pct: TODAY_MACROS.kcalPct, color: 'var(--macro-kcal)', label: t('progress.hub.macro.calories') },
    { pct: TODAY_MACROS.proteinPct, color: 'var(--macro-protein)', label: t('progress.hub.macro.protein') },
    { pct: TODAY_MACROS.carbsPct, color: 'var(--macro-carbs)', label: t('progress.hub.macro.carbs') },
    { pct: TODAY_MACROS.fatPct, color: 'var(--macro-fat)', label: t('progress.hub.macro.fat') },
    { pct: TODAY_MACROS.fiberPct, color: 'var(--macro-fiber)', label: t('progress.hub.macro.fiber') },
  ]

  const linkRows = [
    { to: '/progress/stats', Icon: BarChart3, label: t('progress.hub.links.stats') },
    { to: '/progress/measurements', Icon: Ruler, label: t('progress.hub.links.measurements') },
    { to: '/progress/muscle-map', Icon: MapIcon, label: t('progress.hub.links.muscleMap') },
  ]

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <h1 style={styles.title}>{t('progress.hub.title')}</h1>
        <button
          type="button"
          style={styles.avatar}
          onClick={() => navigate('/profile')}
          aria-label={t('progress.hub.profile')}
        >
          Γ
        </button>
      </header>

      {/* Today's macro strip */}
      <section style={styles.card} aria-label={t('progress.hub.title')}>
        <div style={styles.rings}>
          {macroItems.map((m) => <MiniRing key={m.label} pct={m.pct} color={m.color} label={m.label} />)}
        </div>
        <div style={styles.remaining}>{t('progress.hub.macros.remaining', { kcal: TODAY_MACROS.remainingKcal })}</div>
      </section>

      <MicrosPanel />

      {/* Muscle map (compact) */}
      <section style={styles.card}>
        <MuscleMap volume={muscleVolume} compact />
        <button type="button" onClick={() => navigate('/progress/muscle-map')} style={styles.cardCta}>
          <MapIcon size={16} style={{ color: 'var(--purple)' }} />
          <span style={styles.cardCtaLabel}>{t('progress.hub.links.muscleMap')}</span>
          <ForwardIcon size={18} style={{ color: 'var(--text-soft)' }} />
        </button>
      </section>

      {/* Weight */}
      {latest && (
        <section style={styles.card}>
          <button type="button" onClick={() => navigate('/progress/weight')} style={styles.weightHead}>
            <span style={styles.weightHeadText}>
              <span style={styles.weightTitleRow}>
                <Scale size={16} style={{ color: 'var(--green)' }} />
                <span style={styles.cardTitle}>{t('progress.hub.weight.title')}</span>
              </span>
              <span style={styles.weightBig}>{fmtAmount(latest.weight, lang)} <span style={styles.weightUnit}>kg</span></span>
              {change != null && first && (
                <span style={styles.weightSince}>
                  {t('progress.hub.weight.since', { change, date: fmtDateShort(first.date, lang) })}
                </span>
              )}
            </span>
            <ForwardIcon size={18} style={{ color: 'var(--text-soft)', flexShrink: 0 }} />
          </button>
          <div style={styles.weightChart}>
            <WeightLineChart logs={sortedLogs} targetWeight={targetWeight} lang={lang} height={170} />
          </div>
        </section>
      )}

      {/* Energy, 7 days */}
      <section style={styles.card}>
        <div style={styles.cardHead}>
          <h2 style={styles.cardTitle}>
            <Flame size={15} style={{ color: 'var(--warning)', verticalAlign: '-2px', marginInlineEnd: 4 }} />
            {t('progress.hub.energy.title')}
          </h2>
          <span style={styles.cardHeadRight}>{t('progress.hub.energy.avg', { avg: avgKcal.toLocaleString(localeFor(lang)) })}</span>
        </div>
        <div dir="ltr" style={styles.energyWrap}>
          <svg width="100%" height={energyH + 22} viewBox={`0 0 ${week.length * 40} ${energyH + 22}`} preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
            {week.map((d, i) => {
              const h = d.kcal > 0 ? Math.max(2, Math.round((d.kcal / energyTop) * energyH)) : 0
              const isToday = d.date === todayStr
              return (
                <g key={d.date}>
                  <rect x={i * 40 + 8} y={0} width={24} height={energyH} rx={5} fill="var(--border-soft)" opacity="0.55" />
                  {h > 0 && <rect x={i * 40 + 8} y={energyH - h} width={24} height={h} rx={5} fill="var(--green)" opacity={isToday ? 1 : 0.72} />}
                  <text x={i * 40 + 20} y={energyH - h - 4} fontSize="8.5" fill="var(--text-faint)" textAnchor="middle">
                    {(d.kcal / 1000).toFixed(1).replace('.', ',')}k
                  </text>
                  <text x={i * 40 + 20} y={energyH + 14} fontSize="10" fill={isToday ? 'var(--text)' : 'var(--text-faint)'} textAnchor="middle" fontWeight={isToday ? 700 : 400}>
                    {new Date(`${d.date}T00:00:00`).toLocaleDateString(localeFor(lang), { weekday: 'narrow' })}
                  </text>
                </g>
              )
            })}
            {goalKcal > 0 && (
              <line
                x1="0" x2={week.length * 40}
                y1={energyH - (goalKcal / energyTop) * energyH}
                y2={energyH - (goalKcal / energyTop) * energyH}
                stroke="var(--text-soft)" strokeWidth="1.5" strokeDasharray="5 4"
              />
            )}
          </svg>
        </div>
        <div style={styles.energyGoal}>
          <span style={styles.goalDash} />
          {t('progress.hub.energy.goal', { goal: goalKcal.toLocaleString(localeFor(lang)) })}
        </div>
      </section>

      {/* Link rows */}
      <section style={styles.linksCard}>
        {linkRows.map((row, i) => (
          <button
            key={row.to}
            type="button"
            onClick={() => navigate(row.to)}
            style={{ ...styles.linkRow, borderTop: i === 0 ? 'none' : '1px solid var(--border-faint)' }}
          >
            <row.Icon size={18} style={{ color: 'var(--purple)' }} />
            <span style={styles.linkLabel}>{row.label}</span>
            <ForwardIcon size={18} style={{ color: 'var(--text-soft)' }} />
          </button>
        ))}
      </section>

      <ProgressNav />
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    padding: '20px 20px 96px', boxSizing: 'border-box',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  header: { position: 'relative', textAlign: 'center' },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'nowrap' },
  avatar: {
    position: 'absolute', insetInlineEnd: 0, top: '50%',
    transform: 'translateY(-50%)',
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--green)', color: '#fff', fontSize: 18, fontWeight: 700,
    border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: 0,
  },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  cardTitle: { margin: 0, fontSize: 15, fontWeight: 700 },
  cardHeadRight: { fontSize: 12, color: 'var(--text-soft)', textAlign: 'end' },
  rings: { display: 'flex', justifyContent: 'space-between', gap: 4 },
  miniRing: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1, minWidth: 0 },
  miniRingLabel: { fontSize: 10.5, color: 'var(--text-soft)', textAlign: 'center', lineHeight: 1.2 },
  remaining: { textAlign: 'center', fontSize: 12, color: 'var(--text-soft)', marginTop: 10 },
  cardCta: {
    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
    marginTop: 12, padding: '10px 4px 2px', background: 'none',
    border: 'none', borderTop: '1px solid var(--border-faint)', cursor: 'pointer',
  },
  cardCtaLabel: { flex: 1, fontSize: 14, fontWeight: 600, color: 'var(--text)', textAlign: 'start' },
  weightHead: {
    width: '100%', display: 'flex', alignItems: 'center', gap: 12,
    padding: 0, border: 'none', background: 'none', color: 'var(--text)',
    textAlign: 'start', cursor: 'pointer',
  },
  weightHeadText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
  weightTitleRow: { display: 'flex', alignItems: 'center', gap: 6 },
  weightBig: { fontSize: 24, fontWeight: 700, fontVariantNumeric: 'tabular-nums', marginTop: 4 },
  weightUnit: { fontSize: 14, fontWeight: 500, color: 'var(--text-soft)' },
  weightSince: { fontSize: 12, color: 'var(--text-soft)', marginTop: 2 },
  weightChart: { marginTop: 8 },
  energyWrap: { marginTop: 12, position: 'relative' },
  energyGoal: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-soft)', marginTop: 8 },
  goalDash: { width: 16, borderTop: '1.5px dashed var(--text-soft)' },
  linksCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, overflow: 'hidden',
  },
  linkRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%', minHeight: 52,
    padding: '8px 14px', border: 'none', background: 'none', color: 'var(--text)',
    textAlign: 'start', cursor: 'pointer',
  },
  linkLabel: { flex: 1, fontSize: 15 },
}
