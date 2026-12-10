/**
 * HomeScreen.jsx — goNutriTrack · Αρχική (Home pilot v3)
 *
 * Muse-generated, με user review fix: quick actions πλέον nested circle pattern
 * (outer pale green #eaf5ec + inner darker green circle #c5dcc9 + dark icon #0e4d33)
 */
import { useState } from 'react'
import {
  Home, BarChart3, Plus, UtensilsCrossed, User,
  Camera, Barcode, Search, Mic,
  Beef, Wheat, Droplets, Leaf,
  Croissant, Salad, Apple, Soup,
  ChevronRight,
} from 'lucide-react'

const CALORIE_GOAL = 2370
const CALORIE_EATEN = 2030
const CALORIE_REMAINING = 340

const MACROS = [
  { id: 'protein', label: 'Πρωτεΐνη', current: 96, target: 144, unit: 'g', color: 'var(--macro-protein)', tint: '#dff2e6', Icon: Beef },
  { id: 'carbs', label: 'Υδατάνθρακες', current: 180, target: 260, unit: 'g', color: 'var(--macro-carbs)', tint: '#fde9c2', Icon: Wheat },
  { id: 'fat', label: 'Λιπαρά', current: 55, target: 80, unit: 'g', color: 'var(--macro-fat)', tint: '#dbeafe', Icon: Droplets },
  { id: 'fiber', label: 'Φυτικές ίνες', current: 18, target: 30, unit: 'g', color: 'var(--macro-fiber)', tint: '#e5efd5', Icon: Leaf },
]

const QUICK_ACTIONS = [
  { id: 'photo', label: 'Φωτογραφία', Icon: Camera },
  { id: 'barcode', label: 'Barcode', Icon: Barcode },
  { id: 'search', label: 'Αναζήτηση', Icon: Search },
  { id: 'voice', label: 'Φωνή', Icon: Mic },
]

const MEALS = [
  { id: 'breakfast', label: 'Πρωινό', kcal: 620, time: '08:30', bg: '#ffe9b8', Icon: Croissant },
  { id: 'lunch', label: 'Μεσημεριανό', kcal: 890, time: '13:15', bg: '#d4e8d7', Icon: Salad },
  { id: 'snack', label: 'Σνακ', kcal: 180, time: '16:30', bg: '#e9d5ff', Icon: Apple },
  { id: 'dinner', label: 'Βραδινό', kcal: 340, time: '—', bg: '#d8e4f5', Icon: Soup },
]

const NAV_ITEMS = [
  { id: 'home', label: 'Αρχική', Icon: Home },
  { id: 'stats', label: 'Στατιστικά', Icon: BarChart3 },
  { id: 'meals', label: 'Γεύματα', Icon: UtensilsCrossed },
  { id: 'profile', label: 'Προφίλ', Icon: User },
]

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState('home')

  const ringSize = 240
  const strokeWidth = 14
  const radius = (ringSize - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const ringPercent = CALORIE_EATEN / CALORIE_GOAL
  const dashOffset = circumference * (1 - ringPercent)

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.greeting}>Καλημέρα, Γιάννη</h1>
          <p style={styles.subtitle}>Σήμερα · Τετ, 9 Οκτ</p>
        </div>
        <div style={styles.avatar} aria-hidden="true">Γ</div>
      </header>

      <section style={styles.card}>
        <div style={styles.ringWrap}>
          <svg width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`}>
            <circle cx={ringSize / 2} cy={ringSize / 2} r={radius}
              fill="none" style={{ stroke: 'var(--border-soft)' }} strokeWidth={strokeWidth} />
            <circle cx={ringSize / 2} cy={ringSize / 2} r={radius}
              fill="none" style={{ stroke: 'var(--green)' }} strokeWidth={strokeWidth}
              strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`} />
          </svg>
          <div style={styles.ringCenter}>
            <span style={styles.ringValue}>{CALORIE_REMAINING}</span>
            <span style={styles.ringUnit}>kcal απομένουν</span>
            <span style={styles.ringSub}>
              {CALORIE_EATEN.toLocaleString('el-GR')} / {CALORIE_GOAL.toLocaleString('el-GR')}
            </span>
          </div>
        </div>
      </section>

      <section style={styles.macroGrid}>
        {MACROS.map(({ id, label, current, target, unit, color, tint, Icon }) => {
          const percent = Math.round((current / target) * 100)
          return (
            <div key={id} style={styles.macroCard}>
              <span style={{ ...styles.macroIcon, background: tint, color }}>
                <Icon size={18} strokeWidth={2.2} />
              </span>
              <div style={styles.macroMain}>
                <span style={styles.macroLabel}>{label}</span>
                <p style={styles.macroValue}>
                  {current}<span style={styles.macroTarget}> / {target}{unit}</span>
                </p>
              </div>
              <div style={styles.macroProgress}>
                <div style={styles.progressTrack}>
                  <div style={{ ...styles.progressFill, width: `${percent}%`, background: color }} />
                </div>
                <span style={styles.macroPercent}>{percent}%</span>
              </div>
            </div>
          )
        })}
      </section>

      <section>
        <div style={styles.sectionHead}>
          <h2 style={styles.sectionTitle}>Γρήγορη καταγραφή</h2>
        </div>
        <div style={styles.quickRow}>
          {QUICK_ACTIONS.map(({ id, label, Icon }) => (
            <button key={id} type="button" style={styles.quickButton}>
              <span style={styles.quickIcon}>
                <Icon size={22} strokeWidth={2.2} />
              </span>
              <span style={styles.quickLabel}>{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div style={styles.sectionHead}>
          <h2 style={styles.sectionTitle}>Γεύματα σήμερα</h2>
          <ChevronRight size={20} style={{ color: 'var(--muted)' }} />
        </div>
        <div style={styles.mealList}>
          {MEALS.map(({ id, label, kcal, time, bg, Icon }) => (
            <button key={id} type="button" style={styles.mealRow}>
              <span style={{ ...styles.mealTile, background: bg }}>
                <Icon size={22} strokeWidth={2} />
              </span>
              <span style={styles.mealMain}>
                <span style={styles.mealName}>{label}</span>
                {time ? <span style={styles.mealTime}>{time}</span> : null}
              </span>
              <span style={styles.mealKcal}>{kcal} kcal</span>
              <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
            </button>
          ))}
        </div>
      </section>

      <nav style={styles.bottomNav} aria-label="Κύρια πλοήγηση">
        {NAV_ITEMS.slice(0, 2).map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => setActiveTab(id)}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{label}</span>
          </button>
        ))}
        <button type="button" style={styles.fab} aria-label="Προσθήκη γεύματος">
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>
        {NAV_ITEMS.slice(2).map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => setActiveTab(id)}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    padding: '20px 20px 96px', boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, #e7f2ea 0, #ffffff 160px)',
  },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 20 },
  greeting: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  subtitle: { margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' },
  avatar: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--green)', color: '#fff', fontSize: 18, fontWeight: 700,
  },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: '22px 16px 18px', textAlign: 'center',
  },
  ringWrap: { position: 'relative', width: 240, height: 240, margin: '0 auto' },
  ringCenter: {
    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', lineHeight: 1,
  },
  ringValue: { fontSize: 64, fontWeight: 800, lineHeight: 1 },
  ringUnit: { fontSize: 13, fontWeight: 600, marginTop: 6, color: 'var(--muted)' },
  ringSub: {
    marginTop: 10, paddingTop: 8,
    borderTop: '1px solid var(--border-soft)',
    fontSize: 12, fontWeight: 600, color: 'var(--muted)',
    minWidth: 100, textAlign: 'center',
  },
  macroGrid: { display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 },
  macroCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 12,
    display: 'flex', alignItems: 'center', gap: 12,
  },
  macroIcon: {
    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  macroMain: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
  macroLabel: { fontSize: 13, fontWeight: 700 },
  macroValue: { margin: 0, fontSize: 15, fontWeight: 800 },
  macroTarget: { fontSize: 13, fontWeight: 500, color: 'var(--muted)' },
  macroProgress: { flex: 1, display: 'flex', alignItems: 'center', gap: 8 },
  progressTrack: { flex: 1, height: 7, borderRadius: 999, background: 'var(--border-soft)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  macroPercent: { fontSize: 12, color: 'var(--muted)', minWidth: 34, textAlign: 'right' },
  quickRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 },
  quickButton: {
    border: 'none', background: '#dff2e6', borderRadius: 14,
    padding: '10px 4px 9px', minHeight: 80, cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7,
    color: 'var(--text)', font: 'inherit',
  },
  quickIcon: {
    width: 42, height: 42, borderRadius: '50%',
    background: '#8fc29b', color: '#073620',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  },
  quickLabel: { fontSize: 12.5, fontWeight: 700, color: 'var(--text)' },
  sectionHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '24px 0 10px' },
  sectionTitle: { margin: 0, fontSize: 18, fontWeight: 800 },
  mealList: { display: 'flex', flexDirection: 'column', gap: 10 },
  mealRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '10px 12px', borderRadius: 12, cursor: 'pointer', textAlign: 'left',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', font: 'inherit',
  },
  mealTile: {
    width: 46, height: 46, borderRadius: 14, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)',
  },
  mealMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  mealName: { fontSize: 15, fontWeight: 700 },
  mealTime: { fontSize: 12, color: 'var(--muted)' },
  mealKcal: { fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' },
  bottomNav: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 0, width: '100%', maxWidth: 430, boxSizing: 'border-box',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around',
    padding: '8px 8px 14px', background: '#fff',
    borderTop: '1px solid var(--border-soft)',
  },
  navItem: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
    padding: '4px 8px', color: 'var(--muted)', font: 'inherit', minWidth: 62,
  },
  navItemActive: { color: 'var(--green)' },
  navLabel: { fontSize: 11, fontWeight: 600 },
  fab: {
    width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'var(--green)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, marginTop: -22,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
}
