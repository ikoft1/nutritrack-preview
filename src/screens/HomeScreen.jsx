/**
 * HomeScreen.jsx — goNutriTrack · Αρχική (Home pilot v3 + GLP-1 variant)
 *
 * Muse-generated, με user review fix: quick actions πλέον nested circle pattern
 * (outer pale green --tint-green + inner darker green circle --qa-inner
 * + dark icon --qa-icon).
 * Adaptive: με glp1Enabled το ring γίνεται πρωτεΐνη πρώτα (96/144g),
 * εμφανίζεται η γραμμή δόσης (tap → /glp1), και κάτω από τα macros
 * υπάρχει η γραμμή νερού (1,2 / 3,5 L, +/−200 ml ανά tap, στόχος από τους στόχους: 35 ml/kg).
 * Με units='imperial' η γραμμή νερού δείχνει fl oz (π.χ. 41 / 118 fl oz)
 * και το βήμα είναι 7 fl oz (207 ml) — η αποθήκευση μένει πάντα σε ml.
 * Meals render from the shared slot table (../data/mealSlots.js),
 * sliced by the mealsPerDay prop (4/5/6, default 4) from the
 * Preferences setting; at 4 the snack is 11:00 (was 16:30) so Home
 * and GLP-1 share one day structure. Meal rows tap → /meal-detail/:slot; the 'Γεύματα σήμερα'
 * header taps → /meals.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { slotsFor } from '../data/mealSlots'
import { WATER_STEP_ML, WATER_STEP_IMPERIAL_ML, formatWaterValue, formatWaterUnit } from '../lib/units'
import {
  Home, BarChart3, Plus, Minus, User,
  Camera, Barcode, Search, Mic,
  Beef, Wheat, Droplets, Leaf,
  Croissant, Salad, Apple, Soup,
  ChevronRight, Syringe, ChefHat,
} from 'lucide-react'

const CALORIE_GOAL = 2370
const CALORIE_EATEN = 2030
const CALORIE_REMAINING = 340

// GLP-1 variant (same values as Glp1Mode.jsx)
const PROTEIN_CURRENT = 96
const PROTEIN_TARGET = 144
const PROTEIN_REMAINING = PROTEIN_TARGET - PROTEIN_CURRENT // 48
const DOSE_DAY = 'Παρ'
const DOSE_TIME = '09:00'
const CYCLE_DAY = 5
const CYCLE_TOTAL = 7

// Water row (both variants). The target comes from the goals, not an
// arbitrary number: auto rule = body weight × 35 ml/kg, rounded to the
// nearest 100 ml (99,1 kg × 35 = 3468,5 → 3500 ml). Same rule as GoalsMacros.
const PROFILE_WEIGHT_KG = 99.1
const WATER_ML_PER_KG = 35
const WATER_TARGET_ML = Math.round((PROFILE_WEIGHT_KG * WATER_ML_PER_KG) / 100) * 100 // 3500
const WATER_START_ML = 1200

const MACROS = [
  { id: 'protein', label: 'Πρωτεΐνη', current: 96, target: 144, unit: 'g', color: 'var(--macro-protein)', tint: 'var(--tint-green)', Icon: Beef },
  { id: 'carbs', label: 'Υδατάνθρακες', current: 180, target: 260, unit: 'g', color: 'var(--macro-carbs)', tint: 'var(--tint-amber)', Icon: Wheat },
  { id: 'fat', label: 'Λιπαρά', current: 55, target: 80, unit: 'g', color: 'var(--macro-fat)', tint: 'var(--tint-blue)', Icon: Droplets },
  { id: 'fiber', label: 'Φυτικές ίνες', current: 18, target: 30, unit: 'g', color: 'var(--macro-fiber)', tint: 'var(--tint-fiber)', Icon: Leaf },
]

const QUICK_ACTIONS = [
  { id: 'photo', label: 'Φωτογραφία', Icon: Camera },
  { id: 'barcode', label: 'Barcode', Icon: Barcode },
  { id: 'search', label: 'Αναζήτηση', Icon: Search },
  { id: 'voice', label: 'Φωνή', Icon: Mic },
]

// Tile colour + icon per slot (presentation stays per-screen:
// GLP-1 uses different icons for the same slots). snack2/snack3
// are snacks, so they reuse the snack tile/icon.
const MEAL_STYLE = {
  breakfast: { bg: 'var(--tint-food)', Icon: Croissant },
  snack: { bg: 'var(--tint-purple)', Icon: Apple },
  lunch: { bg: 'var(--tint-mint)', Icon: Salad },
  dinner: { bg: 'var(--tint-sky)', Icon: Soup },
  snack2: { bg: 'var(--tint-purple)', Icon: Apple },
  snack3: { bg: 'var(--tint-purple)', Icon: Apple },
}

// Bottom nav: Αρχική and Προφίλ navigate to their routes;
// Στατιστικά stays presentational (no React stats screen yet).
// No Γεύματα tab — the meals live on Home; the 'Γεύματα σήμερα'
// header opens /meals.
const NAV_ITEMS = [
  { id: 'home', label: 'Αρχική', Icon: Home, to: '/home' },
  { id: 'stats', label: 'Στατιστικά', Icon: BarChart3 },
  { id: 'profile', label: 'Προφίλ', Icon: User, to: '/profile' },
]

export default function HomeScreen({ glp1Enabled = false, mealsPerDay = 4, slotNames = {}, units = 'metric' }) {
  const [activeTab, setActiveTab] = useState('home')
  const [waterMl, setWaterMl] = useState(WATER_START_ML)
  const navigate = useNavigate()

  // Meal rows come from the shared slot table, sliced to the
  // "Γεύματα ανά ημέρα" setting (4/5/6, default 4).
  const visibleMeals = slotsFor(mealsPerDay)

  const ringSize = 240
  const strokeWidth = 14
  const radius = (ringSize - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const ringPercent = glp1Enabled
    ? PROTEIN_CURRENT / PROTEIN_TARGET // ~0.67
    : CALORIE_EATEN / CALORIE_GOAL // ~0.86
  const dashOffset = circumference * (1 - ringPercent)
  const waterPercent = Math.min(Math.round((waterMl / WATER_TARGET_ML) * 100), 100)
  // Water display: metric "1,2 / 3,5 L" · imperial "41 / 118 fl oz".
  // The quick step is 200 ml in metric, 7 fl oz (207 ml) in imperial;
  // the stored value stays in ml either way.
  const waterStepMl = units === 'imperial' ? WATER_STEP_IMPERIAL_ML : WATER_STEP_ML
  const waterCurrentText = formatWaterValue(waterMl, units)
  const waterTargetText = formatWaterValue(WATER_TARGET_ML, units)
  const waterUnitText = formatWaterUnit(units)
  const waterStepText = units === 'imperial' ? '7 fl oz' : '200 ml'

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
            {glp1Enabled ? (
              <>
                <span style={styles.ringValue}>
                  {PROTEIN_CURRENT}
                  <span style={styles.ringValueUnit}>g</span>
                </span>
                <span style={styles.ringUnit}>πρωτεΐνη · απομένουν {PROTEIN_REMAINING}g</span>
                <span style={styles.ringSub}>
                  {CALORIE_EATEN.toLocaleString('el-GR')} από {CALORIE_GOAL.toLocaleString('el-GR')} kcal
                </span>
              </>
            ) : (
              <>
                <span style={styles.ringValue}>{CALORIE_REMAINING}</span>
                <span style={styles.ringUnit}>kcal απομένουν</span>
                <span style={styles.ringSub}>
                  {CALORIE_EATEN.toLocaleString('el-GR')} / {CALORIE_GOAL.toLocaleString('el-GR')}
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      {glp1Enabled ? (
        <button type="button" style={styles.doseStrip} onClick={() => navigate('/glp1')}>
          <span style={styles.doseStripIcon}>
            <Syringe size={18} strokeWidth={2} />
          </span>
          <span style={styles.doseStripText}>
            Επόμενη δόση {DOSE_DAY} {DOSE_TIME} · Ημέρα {CYCLE_DAY}/{CYCLE_TOTAL}
          </span>
          <ChevronRight size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        </button>
      ) : null}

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

      <section style={styles.waterRow} aria-label="Νερό">
        <span style={styles.waterIcon}>
          <Droplets size={20} strokeWidth={2.2} />
        </span>
        <span style={styles.waterLabel}>Νερό</span>
        <div style={{ ...styles.progressTrack, height: 8 }}>
          <div style={{ ...styles.progressFill, width: `${waterPercent}%`, background: 'var(--macro-fat)' }} />
        </div>
        <span style={styles.waterValue}>{waterCurrentText} / {waterTargetText} {waterUnitText}</span>
        <button type="button"
          style={{ ...styles.waterRemove, ...(waterMl === 0 ? styles.waterRemoveDisabled : null) }}
          onClick={() => setWaterMl((m) => Math.max(0, m - waterStepMl))}
          disabled={waterMl === 0}
          aria-label={`Αφαίρεση ${waterStepText} νερού`}>
          <Minus size={14} strokeWidth={2.4} />
        </button>
        <button type="button" style={styles.waterAdd}
          onClick={() => setWaterMl((m) => m + waterStepMl)}
          aria-label={`Προσθήκη ${waterStepText} νερού`}>
          <Plus size={14} strokeWidth={2.4} />
        </button>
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

      {/* Chef entry — slim row under the quick actions: the Chef
          cooks with what is in the fridge, so it sits with the
          logging actions, above the meals list. Tap → /chef. */}
      <button type="button" style={styles.chefRow} onClick={() => navigate('/chef')}>
        <span style={styles.chefTile}>
          <ChefHat size={22} strokeWidth={2} />
        </span>
        <span style={styles.chefMain}>
          <span style={styles.chefName}>Ο Σεφ μου</span>
          <span style={styles.chefSub}>Μαγείρεψε με ό,τι έχεις στο ψυγείο</span>
        </span>
        <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
      </button>

      <section>
        <button type="button" style={styles.sectionHeadButton} onClick={() => navigate('/meals')}>
          <span style={styles.sectionTitle}>Γεύματα σήμερα</span>
          <ChevronRight size={20} style={{ color: 'var(--muted)' }} />
        </button>
        <div style={styles.mealList}>
          {visibleMeals.map((slot) => {
            const { bg, Icon } = MEAL_STYLE[slot.id]
            // Planned (not yet eaten) slots show "—" for time, the
            // Home screen's existing convention (cf. dinner).
            const displayTime = slot.protein != null ? slot.time : '—'
            return (
              <button key={slot.id} type="button" style={styles.mealRow}
                onClick={() => navigate(`/meal-detail/${slot.id}`)}>
                <span style={{ ...styles.mealTile, background: bg }}>
                  <Icon size={22} strokeWidth={2} />
                </span>
                <span style={styles.mealMain}>
                  <span style={styles.mealName}>{slotNames[slot.id] || slot.label}</span>
                  <span style={styles.mealTime}>{displayTime}</span>
                </span>
                <span style={styles.mealKcal}>{slot.kcal} kcal</span>
                <ChevronRight size={18} style={{ color: 'var(--muted)' }} />
              </button>
            )
          })}
        </div>
      </section>

      <nav style={styles.bottomNav} aria-label="Κύρια πλοήγηση">
        {NAV_ITEMS.slice(0, 2).map(({ id, label, Icon, to }) => (
          <button key={id} type="button" onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{label}</span>
          </button>
        ))}
        <button type="button" style={styles.fab} aria-label="Προσθήκη γεύματος">
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>
        {NAV_ITEMS.slice(2).map(({ id, label, Icon, to }) => (
          <button key={id} type="button" onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{label}</span>
          </button>
        ))}
        <span aria-hidden="true" />
      </nav>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    padding: '20px 20px 96px', boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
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
  ringValueUnit: { fontSize: 22, fontWeight: 700, color: 'var(--muted)', marginLeft: 2 },
  ringUnit: { fontSize: 13, fontWeight: 600, marginTop: 6, color: 'var(--muted)' },
  ringSub: {
    marginTop: 10, paddingTop: 8,
    borderTop: '1px solid var(--border-soft)',
    fontSize: 12, fontWeight: 600, color: 'var(--muted)',
    minWidth: 100, textAlign: 'center',
  },
  doseStrip: {
    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
    marginTop: 10, padding: '10px 12px', boxSizing: 'border-box',
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, cursor: 'pointer', textAlign: 'left',
    color: 'var(--text)', font: 'inherit',
  },
  doseStripIcon: {
    width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  doseStripText: { flex: 1, fontSize: 14, fontWeight: 700, minWidth: 0 },
  waterRow: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 12, marginTop: 10, minHeight: 64, boxSizing: 'border-box',
    display: 'flex', alignItems: 'center', gap: 10,
  },
  waterIcon: {
    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-blue)', color: 'var(--macro-fat)',
  },
  waterLabel: { fontSize: 14, fontWeight: 700, flexShrink: 0 },
  waterValue: { fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 },
  waterAdd: {
    width: 28, height: 28, borderRadius: '50%', flexShrink: 0, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--surface)', border: '1px solid var(--border-soft)', color: 'var(--muted)',
  },
  waterRemove: {
    width: 28, height: 28, borderRadius: '50%', flexShrink: 0, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--surface)', border: '1px solid var(--border-soft)', color: 'var(--muted)',
  },
  waterRemoveDisabled: {
    opacity: 0.45, borderColor: 'var(--border-soft)', color: 'var(--muted)', cursor: 'default',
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
    border: 'none', background: 'var(--tint-green)', borderRadius: 14,
    padding: '10px 4px 9px', minHeight: 80, cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7,
    color: 'var(--text)', font: 'inherit',
  },
  quickIcon: {
    width: 42, height: 42, borderRadius: '50%',
    background: 'var(--qa-inner)', color: 'var(--qa-icon)',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  },
  quickLabel: { fontSize: 12.5, fontWeight: 700, color: 'var(--text)' },
  sectionHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '24px 0 10px' },
  sectionHeadButton: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', margin: '24px 0 10px', padding: 0, border: 'none',
    background: 'transparent', cursor: 'pointer', textAlign: 'left',
    color: 'var(--text)', font: 'inherit',
  },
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
  chefRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '10px 12px', marginTop: 10, borderRadius: 12, cursor: 'pointer', textAlign: 'left',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', font: 'inherit',
  },
  chefTile: {
    width: 46, height: 46, borderRadius: 14, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-food)', color: 'var(--text)',
  },
  chefMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  chefName: { fontSize: 15, fontWeight: 700 },
  chefSub: { fontSize: 12, color: 'var(--muted)' },
  bottomNav: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 0, width: '100%', maxWidth: 430, boxSizing: 'border-box',
    display: 'grid', gridTemplateColumns: '1fr 1fr auto 1fr 1fr', alignItems: 'end', justifyItems: 'center',
    padding: '8px 8px 14px', background: 'var(--surface)',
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
