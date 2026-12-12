/**
 * EditMeal.jsx — goNutriTrack · Επεξεργασία γεύματος (Edit Meal, v1)
 *
 * Ported from the HTML mockup (edit-meal-screen): food card
 * Κοτόπουλο ψητό 165 kcal / Π 31g, quantity stepper 120g with
 * live kcal, chips incl. "1 μερίδα · 120g", meal selector,
 * time card, save + delete buttons, bottom nav Γεύματα active.
 * Opens from a meal row's chevron (e.g. on the GLP-1 screen);
 * the route param :slot selects the meal (useParams), with
 * fallback to the optional meal prop, then to lunch.
 * Back button returns (navigate(-1)).
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb (Decision A),
 *   --macro-fiber: #27500A, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('editMeal.*'); food names are DATA, not
 * i18n keys. Chevrons flip with document direction (Arabic).
 */
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Drumstick,
  Egg,
  Milk,
  Trash2,
  Home,
  BarChart3, ChefHat,
  Dumbbell,
} from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'

// Preview example data: in production the diary entry (food,
// quantity, meal slot, time) comes from the database. The lunch
// entry below is the mockup exact; breakfast/snack/dinner are
// example foods already established in the app's example data.
const MEAL_DATA = {
  breakfast: {
    labelKey: 'editMeal.meals.breakfast',
    time: '08:30',
    food: {
      name: 'Αυγό βραστό',
      subtitle: 'βραστό · ανά 100g',
      kcalPer100g: 155, protein: 13, carbs: 1.1, fat: 11,
      tileBg: 'var(--tint-sky)', tileColor: 'var(--text)', Icon: Egg,
      defaultQty: 100,
      presets: [
        { id: '50g', grams: 50 },
        { id: '100g', grams: 100 },
        { id: '150g', grams: 150 },
        // '1 μερίδα': in production its grams come from the
        // smart_default_portion_g field in the database, per food.
        { id: 'portion', grams: 50 },
      ],
    },
  },
  lunch: {
    labelKey: 'editMeal.meals.lunch',
    time: '13:15',
    food: {
      name: 'Κοτόπουλο ψητό',
      subtitle: 'στήθος, χωρίς πέτσα · ανά 100g',
      kcalPer100g: 165, protein: 31, carbs: 0, fat: 3.6,
      tileBg: 'var(--tint-food)', tileColor: 'var(--warning-text)', Icon: Drumstick,
      defaultQty: 120,
      presets: [
        { id: '100g', grams: 100 },
        { id: '120g', grams: 120 },
        { id: '150g', grams: 150 },
        // '1 μερίδα': in production its grams come from the
        // smart_default_portion_g field in the database, per food.
        { id: 'portion', grams: 120 },
      ],
    },
  },
  snack: {
    labelKey: 'editMeal.meals.snack',
    time: '11:00',
    food: {
      name: 'Γιαούρτι στραγγιστό 2%',
      subtitle: 'στραγγιστό 2% · ανά 100g',
      kcalPer100g: 59, protein: 10, carbs: 3.6, fat: 2,
      tileBg: 'var(--tint-mint)', tileColor: 'var(--text)', Icon: Milk,
      defaultQty: 200,
      presets: [
        { id: '150g', grams: 150 },
        { id: '200g', grams: 200 },
        { id: '250g', grams: 250 },
        // '1 μερίδα': in production its grams come from the
        // smart_default_portion_g field in the database, per food.
        { id: 'portion', grams: 200 },
      ],
    },
  },
  dinner: {
    // Preview example data: same food as lunch (different slot
    // and time); production loads the real diary entry.
    labelKey: 'editMeal.meals.dinner',
    time: '19:30',
    food: {
      name: 'Κοτόπουλο ψητό',
      subtitle: 'στήθος, χωρίς πέτσα · ανά 100g',
      kcalPer100g: 165, protein: 31, carbs: 0, fat: 3.6,
      tileBg: 'var(--tint-food)', tileColor: 'var(--warning-text)', Icon: Drumstick,
      defaultQty: 150,
      presets: [
        { id: '100g', grams: 100 },
        { id: '150g', grams: 150 },
        { id: '200g', grams: 200 },
        // '1 μερίδα': in production its grams come from the
        // smart_default_portion_g field in the database, per food.
        { id: 'portion', grams: 150 },
      ],
    },
  },
  snack2: {
    // Preview example data: same food as the morning snack
    // (different slot and time); production loads the real diary entry.
    labelKey: 'editMeal.meals.snack',
    time: '16:30',
    food: {
      name: 'Γιαούρτι στραγγιστό 2%',
      subtitle: 'στραγγιστό 2% · ανά 100g',
      kcalPer100g: 59, protein: 10, carbs: 3.6, fat: 2,
      tileBg: 'var(--tint-mint)', tileColor: 'var(--text)', Icon: Milk,
      defaultQty: 200,
      presets: [
        { id: '150g', grams: 150 },
        { id: '200g', grams: 200 },
        { id: '250g', grams: 250 },
        // '1 μερίδα': in production its grams come from the
        // smart_default_portion_g field in the database, per food.
        { id: 'portion', grams: 200 },
      ],
    },
  },
  snack3: {
    // Preview example data: same food as the morning snack
    // (different slot and time); production loads the real diary entry.
    labelKey: 'editMeal.meals.snack',
    time: '21:00',
    food: {
      name: 'Γιαούρτι στραγγιστό 2%',
      subtitle: 'στραγγιστό 2% · ανά 100g',
      kcalPer100g: 59, protein: 10, carbs: 3.6, fat: 2,
      tileBg: 'var(--tint-mint)', tileColor: 'var(--text)', Icon: Milk,
      defaultQty: 200,
      presets: [
        { id: '150g', grams: 150 },
        { id: '200g', grams: 200 },
        { id: '250g', grams: 250 },
        // '1 μερίδα': in production its grams come from the
        // smart_default_portion_g field in the database, per food.
        { id: 'portion', grams: 200 },
      ],
    },
  },
}

const MEAL_ORDER = ['breakfast', 'lunch', 'snack', 'dinner']

// snack2/snack3 ARE snack slots, so in the 4-option meal selector
// they map to the 'snack' chip (the selector has no 5th/6th chip).
const selectorIdFor = (slotId) =>
  (slotId === 'snack2' || slotId === 'snack3') ? 'snack' : slotId

const NAV_ITEMS = [
  { id: 'home', labelKey: 'editMeal.nav.home', Icon: Home },
  { id: 'progress', labelKey: 'editMeal.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'editMeal.nav.gym', Icon: Dumbbell },
  { id: 'chef', labelKey: 'editMeal.nav.chef', Icon: ChefHat },
]

const presetIdFor = (presets, grams) => {
  const match = presets.find((preset) => preset.grams === grams)
  return match ? match.id : null
}

export default function EditMeal({ meal, onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const { slot } = useParams()
  // Route param wins, then the optional meal prop, then lunch.
  const initialSlot = (slot && MEAL_DATA[slot])
    ? slot
    : (meal && MEAL_DATA[meal.slot] ? meal.slot : 'lunch')
  const initialData = MEAL_DATA[initialSlot]
  // A meal prop passed by the router can override the food/time
  // of its slot (real diary entry); otherwise the map provides it.
  // meal.name is not used: slot labels come from editMeal.meals.*.
  const initialFood = meal && meal.food
    ? { ...initialData.food, ...meal.food }
    : initialData.food
  const initialTime = (meal && meal.time) || initialData.time

  const [activeMeal, setActiveMeal] = useState(initialSlot)
  const [quantity, setQuantity] = useState(initialFood.defaultQty)
  const [activeQtyChip, setActiveQtyChip] = useState(
    presetIdFor(initialFood.presets, initialFood.defaultQty)
  )
  const [activeTab, setActiveTab] = useState(null)

  const isInitialSlot = activeMeal === initialSlot
  const mealData = MEAL_DATA[activeMeal]
  const food = isInitialSlot ? initialFood : mealData.food
  const time = isInitialSlot ? initialTime : mealData.time
  const FoodIcon = food.Icon

  const kcal = Math.round((food.kcalPer100g * quantity) / 100)
  const kcalText = kcal.toLocaleString('el-GR')
  const fmt = (n) => n.toLocaleString('el-GR')

  // RTL awareness: chevrons point the other way in RTL (e.g. Arabic).
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackChevron = isRTL ? ChevronRight : ChevronLeft

  const handleStepper = (delta) => {
    const next = Math.max(10, quantity + delta)
    setQuantity(next)
    setActiveQtyChip(presetIdFor(food.presets, next))
  }

  const handleQtyChip = (preset) => {
    setQuantity(preset.grams)
    setActiveQtyChip(preset.id)
  }

  const handleMealChange = (id) => {
    setActiveMeal(id)
    const nextFood = id === initialSlot ? initialFood : MEAL_DATA[id].food
    setQuantity(nextFood.defaultQty)
    setActiveQtyChip(presetIdFor(nextFood.presets, nextFood.defaultQty))
  }

  // If the route param changes (navigating from one
  // /meal-detail/:slot to another), reset to that slot's data.
  useEffect(() => {
    if (slot && MEAL_DATA[slot] && slot !== activeMeal) {
      handleMealChange(slot)
    }
  }, [slot])

  const qtyChipLabel = (preset) =>
    preset.id === 'portion'
      ? t('editMeal.quantity.portion', { grams: preset.grams })
      : `${preset.grams}g`

  return (
    <div style={styles.screen}>
      {/* Header */}
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('editMeal.header.back')}
          onClick={() => navigate(-1)}>
          <BackChevron size={22} strokeWidth={2.2} />
        </button>
        <div style={styles.headerText}>
          <h1 style={styles.title}>{t('editMeal.header.title')}</h1>
          <p style={styles.subtitle}>
            {t('editMeal.header.subtitle', { meal: t(mealData.labelKey), time })}
          </p>
        </div>
      </header>

      {/* Food card — name/subtitle are DATA, not i18n */}
      <section style={styles.card} aria-label={t('editMeal.food.ariaLabel')}>
        <div style={styles.foodHead}>
          <span style={{ ...styles.foodTile, background: food.tileBg, color: food.tileColor }}>
            <FoodIcon size={28} strokeWidth={2} />
          </span>
          <div style={styles.foodMain}>
            <p style={styles.foodName}>{food.name}</p>
            <p style={styles.foodSubtitle}>{food.subtitle}</p>
          </div>
        </div>
        <div style={styles.foodValues}>
          <span style={styles.kcalValue}>{fmt(food.kcalPer100g)} {t('editMeal.stats.kcal')}</span>
          <span>{t('editMeal.stats.protein')} {fmt(food.protein)}g</span>
          <span>{t('editMeal.stats.carbs')} {fmt(food.carbs)}g</span>
          <span>{t('editMeal.stats.fat')} {fmt(food.fat)}g</span>
        </div>
      </section>

      {/* Quantity */}
      <section style={{ ...styles.card, marginTop: 16 }}>
        <h2 style={styles.cardLabel}>{t('editMeal.quantity.title')}</h2>
        <div style={styles.stepperRow}>
          <button
            type="button"
            style={styles.stepperButton}
            onClick={() => handleStepper(-10)}
            aria-label={t('editMeal.quantity.decrease')}
          >
            <Minus size={20} strokeWidth={2.4} />
          </button>
          <span style={styles.stepperValue}>{quantity}g</span>
          <button
            type="button"
            style={styles.stepperButton}
            onClick={() => handleStepper(10)}
            aria-label={t('editMeal.quantity.increase')}
          >
            <Plus size={20} strokeWidth={2.4} />
          </button>
        </div>
        <p style={styles.kcalLine}>
          {t('editMeal.quantity.kcalFor', { kcal: kcalText, grams: quantity })}
        </p>
        <div style={styles.qtyChips}>
          {food.presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleQtyChip(preset)}
              style={{
                ...styles.chip,
                ...(activeQtyChip === preset.id ? styles.chipActive : null),
              }}
            >
              {qtyChipLabel(preset)}
            </button>
          ))}
        </div>
      </section>

      {/* Meal selector */}
      <section>
        <h2 style={styles.sectionTitle}>{t('editMeal.meals.title')}</h2>
        <div style={styles.mealChips}>
          {MEAL_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => handleMealChange(id)}
              style={{
                ...styles.mealChip,
                ...(selectorIdFor(activeMeal) === id ? styles.chipActive : null),
              }}
            >
              {t(MEAL_DATA[id].labelKey)}
            </button>
          ))}
        </div>
      </section>

      {/* Time card */}
      <section style={{ ...styles.card, marginTop: 20 }}>
        <h2 style={styles.cardLabel}>{t('editMeal.time.title')}</h2>
        <p style={styles.timeValue}>{time}</p>
        <p style={styles.timeNote}>{t('editMeal.time.note')}</p>
      </section>

      {/* Save */}
      <button type="button" style={styles.saveButton}>
        {t('editMeal.cta.save', { kcal: kcalText })}
      </button>

      {/* Delete — no confirm step in the mockup; plain button, no modal */}
      <button type="button" style={styles.deleteButton}>
        <Trash2 size={20} strokeWidth={2} />
        <span>{t('editMeal.delete.label')}</span>
      </button>

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('editMeal.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}

        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>

        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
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
    maxWidth: 430,
    margin: '0 auto',
    minHeight: '100vh',
    paddingTop: 20,
    paddingInlineStart: 20,
    paddingInlineEnd: 20,
    paddingBottom: 96,
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: {
    display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 20,
  },
  headerText: { flex: 1, minWidth: 0 },
  backButton: {
    width: 40, height: 40, borderRadius: 12, flexShrink: 0, marginTop: 2,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' },
  subtitle: { margin: '4px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 16,
  },
  foodHead: { display: 'flex', alignItems: 'center', gap: 14 },
  foodTile: {
    width: 56, height: 56, borderRadius: 14, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  foodMain: { flex: 1, minWidth: 0 },
  foodName: { margin: 0, fontSize: 18, fontWeight: 700, lineHeight: 1.25 },
  foodSubtitle: { margin: '3px 0 0', fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.35 },
  foodValues: {
    display: 'flex', flexWrap: 'wrap', gap: '6px 14px',
    marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-soft)',
    fontSize: 13.5, fontWeight: 600,
  },
  kcalValue: { fontWeight: 800, color: 'var(--green)' },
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
  kcalLine: {
    margin: '12px 0 0', fontSize: 14, color: 'var(--muted)', textAlign: 'center',
  },
  qtyChips: {
    display: 'flex', justifyContent: 'center', flexWrap: 'wrap',
    gap: 8, marginTop: 14,
  },
  chip: {
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    borderRadius: 999, paddingBlock: 8, paddingInlineStart: 14, paddingInlineEnd: 14,
    cursor: 'pointer', color: 'var(--text)', font: 'inherit', fontSize: 13, fontWeight: 600,
  },
  chipActive: {
    background: 'var(--green)', borderColor: 'var(--green)', color: '#fff',
  },
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  mealChips: { display: 'flex', gap: 8 },
  mealChip: {
    flex: 1, border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    borderRadius: 999, paddingBlock: 11, paddingInlineStart: 4, paddingInlineEnd: 4,
    cursor: 'pointer', color: 'var(--text)', font: 'inherit', fontSize: 13, fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  timeValue: {
    margin: '6px 0 0', fontSize: 30, fontWeight: 800,
    letterSpacing: '-0.02em', lineHeight: 1.1,
  },
  timeNote: { margin: '5px 0 0', fontSize: 13, fontWeight: 500, color: 'var(--muted)' },
  saveButton: {
    width: '100%', marginTop: 20, border: 'none', cursor: 'pointer',
    background: 'var(--green)', color: '#fff', borderRadius: 12,
    paddingBlock: 16, paddingInlineStart: 16, paddingInlineEnd: 16,
    font: 'inherit', fontSize: 16, fontWeight: 700,
  },
  deleteButton: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    width: '100%', marginTop: 10, minHeight: 54,
    paddingBlock: 14, paddingInlineStart: 16, paddingInlineEnd: 16,
    borderRadius: 12, background: 'var(--surface)', border: '1.5px solid var(--danger-text)',
    color: 'var(--danger-text)', cursor: 'pointer', font: 'inherit', fontSize: 16, fontWeight: 700,
  },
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
