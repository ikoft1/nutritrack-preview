/**
 * FoodDetail.jsx — goNutriTrack · Προσθήκη γεύματος (Add Food)
 *
 * React 18 functional component (.jsx)
 * Styling: inline style objects + CSS variables from globals.css
 * No Tailwind, no CSS Modules, no styled-components.
 * i18n: all UI strings via t('foodDetail.*') from '../i18n';
 *       translations live in foodDetail.i18n.js (el, en, de, fr, es, ar).
 *       Food names are DATA (database, per-language) — not i18n keys.
 * RTL: direction-dependent layout uses CSS logical properties
 *       (inset-inline-*, padding-inline-*, textAlign: 'start')
 *       and chevrons flip with document direction (Arabic).
 *
 * NOTE: path adjusted for preview repo (was '../../i18n' in Muse output,
 * which assumed src/features/addFood/ production layout).
 */
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  ChevronLeft, ChevronRight, Search, Barcode, Minus, Plus,
  Drumstick, Milk, Wheat, Egg,
  Home, BarChart3, ChefHat, Dumbbell,
} from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'

// Default example food (the screen's original hardcoded chicken).
// When opened from Food Search, location.state.food replaces it:
// the name + per-100g values come from the example food data.
const DEFAULT_FOOD = { id: 'chicken_grilled', name: 'Κοτόπουλο ψητό', kcal: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 }

const QTY_PRESETS = [
  { id: '100g', grams: 100 },
  { id: '120g', grams: 120 },
  { id: '150g', grams: 150 },
  { id: 'portion', grams: 120 },
]

const MEALS = [
  { id: 'breakfast', labelKey: 'foodDetail.meals.breakfast' },
  { id: 'lunch', labelKey: 'foodDetail.meals.lunch' },
  { id: 'snack', labelKey: 'foodDetail.meals.snack' },
  { id: 'dinner', labelKey: 'foodDetail.meals.dinner' },
]

// Food names below are DATA, not UI strings: in production they come
// from the database with per-language names, so they stay out of i18n.
const RECENT = [
  { id: 'yogurt', name: 'Γιαούρτι στραγγιστό 2%', kcal: 59, bg: 'var(--tint-mint)', Icon: Milk },
  { id: 'oats', name: 'Βρώμη', kcal: 389, bg: 'var(--tint-food)', Icon: Wheat },
  { id: 'egg', name: 'Αυγό βραστό', kcal: 155, bg: 'var(--tint-sky)', Icon: Egg },
]

const NAV_ITEMS = [
  { id: 'home', labelKey: 'foodDetail.nav.home', Icon: Home },
  { id: 'progress', labelKey: 'foodDetail.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'foodDetail.nav.gym', Icon: Dumbbell },
  { id: 'chef', labelKey: 'foodDetail.nav.chef', Icon: ChefHat },
]

export default function FoodDetail({ onAddFood, onOpenAddSheet, onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const location = useLocation()
  const stateFood = location.state?.food || null
  const food = stateFood || DEFAULT_FOOD
  const [quantity, setQuantity] = useState(120)
  const [activeMeal, setActiveMeal] = useState(location.state?.mealId || 'lunch')
  // Origin route the [+] menu was opened from (null when the
  // detail was reached from a screen button, not from [+]) —
  // the save returns there; without an origin it goes back.
  const origin = location.state?.origin || null
  const [activeQtyChip, setActiveQtyChip] = useState('120g')
  const [activeTab, setActiveTab] = useState(null)

  const kcal = Math.round((food.kcal * quantity) / 100)
  const kcalText = kcal.toLocaleString('el-GR')

  // Per-100g stats for the shown food (Greek decimal comma, as before).
  const FOOD_STATS = [
    { id: 'kcal', value: `${food.kcal} kcal`, labelKey: 'foodDetail.stats.calories' },
    { id: 'protein', value: `${food.protein}g`, labelKey: 'foodDetail.stats.protein' },
    { id: 'carbs', value: `${food.carbs}g`, labelKey: 'foodDetail.stats.carbs' },
    { id: 'fat', value: `${String(food.fat).replace('.', ',')}g`, labelKey: 'foodDetail.stats.fat' },
    { id: 'fiber', value: `${String(food.fiber ?? 0).replace('.', ',')}g`, labelKey: 'foodDetail.stats.fiber' },
  ]

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackChevron = isRTL ? ChevronRight : ChevronLeft
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const handleStepper = (delta) => {
    const next = Math.max(10, quantity + delta)
    setQuantity(next)
    const matching = QTY_PRESETS.find((preset) => preset.grams === next)
    setActiveQtyChip(matching ? matching.id : null)
  }

  const handleQtyChip = (preset) => {
    setQuantity(preset.grams)
    setActiveQtyChip(preset.id)
  }

  const qtyChipLabel = (preset) =>
    preset.id === 'portion'
      ? t('foodDetail.quantity.portion', { grams: preset.grams })
      : `${preset.grams}g`

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('foodDetail.header.back')}
          onClick={() => navigate(-1)}>
          <BackChevron size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('foodDetail.header.title')}</h1>
      </header>

      <div style={styles.searchBar}>
        <span style={styles.searchIcon}>
          <Search size={20} strokeWidth={2} />
        </span>
        <input
          type="text"
          placeholder={t('foodDetail.search.placeholder')}
          style={styles.searchInput}
        />
        <button type="button" style={styles.barcodeButton} aria-label={t('foodDetail.search.barcode')}>
          <Barcode size={22} strokeWidth={2} />
        </button>
      </div>

      <section style={styles.card}>
        <div style={styles.foodHead}>
          <span style={styles.foodTile}>
            <Drumstick size={28} strokeWidth={2} />
          </span>
          <div style={styles.foodMain}>
            <p style={styles.foodName}>{food.name}</p>
            <p style={styles.foodSubtitle}>
              {stateFood ? t('foodDetail.food.per100g') : 'στήθος, χωρίς πέτσα · ανά 100g'}
            </p>
          </div>
        </div>
        <div style={styles.statsRow}>
          {FOOD_STATS.map(({ id, value, labelKey }) => (
            <div key={id} style={styles.statCell}>
              <p style={styles.statValue}>{value}</p>
              <p style={styles.statLabel}>{t(labelKey)}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ ...styles.card, marginTop: 16 }}>
        <h2 style={styles.cardLabel}>{t('foodDetail.quantity.title')}</h2>
        <div style={styles.stepperRow}>
          <button type="button" style={styles.stepperButton}
            onClick={() => handleStepper(-10)}
            aria-label={t('foodDetail.quantity.decrease')}>
            <Minus size={20} strokeWidth={2.4} />
          </button>
          <span style={styles.stepperValue}>{quantity}g</span>
          <button type="button" style={styles.stepperButton}
            onClick={() => handleStepper(10)}
            aria-label={t('foodDetail.quantity.increase')}>
            <Plus size={20} strokeWidth={2.4} />
          </button>
        </div>
        <p style={styles.kcalLine}>
          {t('foodDetail.quantity.kcalFor', { kcal: kcalText, grams: quantity })}
        </p>
        <div style={styles.qtyChips}>
          {QTY_PRESETS.map((preset) => (
            <button key={preset.id} type="button"
              onClick={() => handleQtyChip(preset)}
              style={{
                ...styles.chip,
                ...(activeQtyChip === preset.id ? styles.chipActive : null),
              }}>
              {qtyChipLabel(preset)}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('foodDetail.meals.title')}</h2>
        <div style={styles.mealChips}>
          {MEALS.map(({ id, labelKey }) => (
            <button key={id} type="button"
              onClick={() => setActiveMeal(id)}
              style={{
                ...styles.mealChip,
                ...(activeMeal === id ? styles.chipActive : null),
              }}>
              {t(labelKey)}
            </button>
          ))}
        </div>
      </section>

      <button type="button" style={styles.cta}
        onClick={() => { if (onAddFood) onAddFood(activeMeal, food, quantity); if (origin) navigate(origin); else navigate(-1) }}>
        {t('foodDetail.cta.save', { kcal: kcalText })}
      </button>

      <section>
        <h2 style={styles.sectionTitle}>{t('foodDetail.recent.title')}</h2>
        <div style={styles.recentList}>
          {RECENT.map(({ id, name, kcal: itemKcal, bg, Icon }) => (
            <button key={id} type="button" style={styles.recentRow}>
              <span style={{ ...styles.recentTile, background: bg }}>
                <Icon size={22} strokeWidth={2} />
              </span>
              <span style={styles.recentMain}>
                <span style={styles.recentName}>{name}</span>
              </span>
              <span style={styles.recentKcal}>
                {itemKcal.toLocaleString('el-GR')} {t('foodDetail.recent.kcalPer100g')}
              </span>
              <ForwardChevron size={18} style={{ color: 'var(--muted)' }} />
            </button>
          ))}
        </div>
      </section>

      <nav style={styles.bottomNav} aria-label={t('foodDetail.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button key={id} type="button" onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')}
          onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>
        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon, to }) => (
          <button key={id} type="button" onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    paddingTop: 20, paddingInlineStart: 20, paddingInlineEnd: 20, paddingBottom: 96,
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 },
  backButton: {
    width: 40, height: 40, borderRadius: 12, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  title: { margin: 0, fontSize: 20, fontWeight: 800, lineHeight: 1.15 },
  searchBar: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14,
    marginBottom: 16,
  },
  searchIcon: { color: 'var(--muted)', display: 'inline-flex', flexShrink: 0 },
  searchInput: {
    flex: 1, minWidth: 0, border: 'none', background: 'transparent',
    outline: 'none', font: 'inherit', fontSize: 16, color: 'var(--text)', padding: 0,
  },
  barcodeButton: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    color: 'var(--green)', display: 'inline-flex', padding: 0, flexShrink: 0,
  },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 16,
  },
  foodHead: { display: 'flex', alignItems: 'center', gap: 14 },
  foodTile: {
    width: 56, height: 56, borderRadius: 14, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-food)', color: 'var(--text)',
  },
  foodMain: { flex: 1, minWidth: 0 },
  foodName: { margin: 0, fontSize: 17, fontWeight: 800 },
  foodSubtitle: { margin: '3px 0 0', fontSize: 13, color: 'var(--muted)' },
  statsRow: {
    display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
    marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-soft)',
  },
  statCell: { textAlign: 'center' },
  statValue: { margin: 0, fontSize: 15, fontWeight: 800 },
  statLabel: { margin: '3px 0 0', fontSize: 11, color: 'var(--muted)' },
  cardLabel: { margin: 0, fontSize: 14, fontWeight: 700 },
  stepperRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 20, marginTop: 14,
  },
  stepperButton: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '2px solid var(--green)', background: 'transparent',
    color: 'var(--green)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  stepperValue: { fontSize: 28, fontWeight: 800, minWidth: 90, textAlign: 'center' },
  kcalLine: { margin: '12px 0 0', fontSize: 14, color: 'var(--muted)', textAlign: 'center' },
  qtyChips: { display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chip: {
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    borderRadius: 999, paddingBlock: 8, paddingInlineStart: 14, paddingInlineEnd: 14,
    cursor: 'pointer', color: 'var(--text)', font: 'inherit', fontSize: 13, fontWeight: 600,
  },
  chipActive: { background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' },
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  mealChips: { display: 'flex', gap: 8 },
  mealChip: {
    flex: 1, border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    borderRadius: 999, paddingBlock: 11, paddingInlineStart: 4, paddingInlineEnd: 4,
    cursor: 'pointer', color: 'var(--text)', font: 'inherit', fontSize: 13, fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  cta: {
    width: '100%', marginTop: 24, border: 'none', cursor: 'pointer',
    background: 'var(--green)', color: '#fff', borderRadius: 12,
    paddingBlock: 16, paddingInlineStart: 16, paddingInlineEnd: 16,
    font: 'inherit', fontSize: 16, fontWeight: 700,
  },
  recentList: { display: 'flex', flexDirection: 'column', gap: 10 },
  recentRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 10, paddingInlineStart: 12, paddingInlineEnd: 12,
    borderRadius: 12, cursor: 'pointer', textAlign: 'start',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', font: 'inherit',
  },
  recentTile: {
    width: 46, height: 46, borderRadius: 14, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)',
  },
  recentMain: { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 },
  recentName: { fontSize: 15, fontWeight: 700 },
  recentKcal: { fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', color: 'var(--muted)' },
  bottomNav: {
    position: 'fixed', insetInlineStart: 0, insetInlineEnd: 0,
    bottom: 0, width: '100%', maxWidth: 430, marginInlineStart: 'auto', marginInlineEnd: 'auto',
    boxSizing: 'border-box',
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
