/**
 * MealsList.jsx — goNutriTrack · Γεύματα (Meals list, v1)
 *
 * Main tab (route /meals), not a sub-page: no back button,
 * bottom nav with no tab highlighted (the Γεύματα tab was
 * removed — the meals live on Home; the list is reached from
 * Home's 'Γεύματα σήμερα' header). Designed from the established
 * patterns — Home meals list, GLP-1 meals list, EditMeal —
 * there is no HTML mockup for this screen.
 *
 * Header: h1 "Γεύματα", subtitle "Σήμερα · Τετ, 9 Οκτ" as DATA
 * (same date line as Home/GLP-1). One compact summary card at
 * the top: total kcal eaten vs target (2.030 από 2.370 kcal)
 * and protein total (96 / 144g) — the same day totals as the
 * Home ring and the GLP-1 ring, but WITHOUT duplicating the
 * ring itself; this is a list screen, not a second home.
 *
 * The list renders rows from the shared slot table
 * (../data/mealSlots.js), sliced by the mealsPerDay prop
 * (4/5/6, default 4) and sorted chronologically by time, so
 * at 5/6 meals the extra afternoon snack sits between lunch
 * and dinner (at 4 meals the order matches Home/GLP-1). Each
 * row shows the meal name (custom name from slotNames when
 * set, else the slot table label), time, kcal and protein
 * grams. Eaten meals render normally; planned meals render
 * muted (grey tile, muted text, opacity 0.7, "Προγραμματισμένο
 * · {time}" meta, no invented protein value — the GLP-1
 * dinner-row convention). Each row taps through to
 * /meal-detail/:slot, like the GLP-1 rows.
 *
 * The FAB (+) stays presentational, as everywhere — no
 * add-meal flow is invented here.
 *
 * Bottom nav: Σήμερα, Gym and Σεφ navigate (/home, /gym, /chef);
 * Πρόοδος navigates to /progress. No Γεύματα tab — the meals live on Home.
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb (Decision A),
 *   --macro-fiber: #27500A, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('meals.*'); meal names, times, kcal and
 * protein grams are DATA (slot table + slotNames), not i18n keys.
 * Chevrons flip with document direction (Arabic).
 */
import { useState, Fragment } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import { slotsFor } from '../data/mealSlots'
import { slotTotals } from '../data/diaryExample'
import MealNoteLine from '../components/MealNoteLine'
import {
  Home,
  BarChart3, ChefHat,
  Plus,
  Dumbbell,
  ChevronRight,
  ChevronLeft,
  Croissant,
  Apple,
  Salad,
  Soup,
} from 'lucide-react'

// Day totals — the same established example data as the Home
// ring (2.030 / 2.370 kcal) and the GLP-1 ring (96 / 144g
// protein). In production these come from the diary, not from
// summing the slot table (the table's per-meal values are
// example data of their own).
const CALORIE_EATEN = 2030
const CALORIE_GOAL = 2370
const PROTEIN_CURRENT = 96
const PROTEIN_TARGET = 144

// DATA — not translated: today's date line, same as Home/GLP-1
const HEADER_DATE = 'Σήμερα · Τετ, 9 Οκτ'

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

const NAV_ITEMS = [
  { id: 'home', labelKey: 'meals.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'meals.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'meals.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'meals.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function MealsList({ mealsPerDay = 4, slotNames = {}, diary = null, onOpenAddSheet, onOpenQuickMenu, mealNotes = {}, onEditNote, onDeleteNote }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState(null)

  // Meal rows come from the shared slot table, sliced to the
  // "Γεύματα ανά ημέρα" setting (4/5/6, default 4), then sorted
  // chronologically by time — the table lists dinner before
  // snack2, so at 5/6 meals the sort puts the afternoon snack
  // between lunch and dinner.
  const visibleMeals = [...slotsFor(mealsPerDay)].sort((a, b) =>
    a.time.localeCompare(b.time)
  )

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  const kcalPercent = Math.round((CALORIE_EATEN / CALORIE_GOAL) * 100) // ~86
  const proteinPercent = Math.round((PROTEIN_CURRENT / PROTEIN_TARGET) * 100) // ~67
  const kcalText = t('meals.summary.caloriesValue', {
    eaten: CALORIE_EATEN.toLocaleString('el-GR'),
    goal: CALORIE_GOAL.toLocaleString('el-GR'),
  })

  const handleNav = (item) => {
    if (item.to) navigate(item.to)
    else setActiveTab(item.id)
  }

  return (
    <div style={styles.screen}>
      {/* Header — main tab, no back button */}
      <header style={styles.header}>
        <h1 style={styles.title}>{t('meals.header.title')}</h1>
        <p style={styles.subtitle}>{HEADER_DATE}</p>
      </header>

      {/* Day summary — compact card, no ring */}
      <section style={styles.summaryCard} aria-label={t('meals.header.title')}>
        <div style={styles.summaryStat}>
          <span style={styles.summaryLabel}>{t('meals.summary.calories')}</span>
          <span style={styles.summaryValue}>{kcalText}</span>
          <div style={styles.summaryTrack}>
            <div style={{ ...styles.summaryFill, width: `${kcalPercent}%`, background: 'var(--green)' }} />
          </div>
        </div>
        <div style={styles.summaryStat}>
          <span style={styles.summaryLabel}>{t('meals.summary.protein')}</span>
          <span style={styles.summaryValue}>{PROTEIN_CURRENT} / {PROTEIN_TARGET}g</span>
          <div style={styles.summaryTrack}>
            <div style={{ ...styles.summaryFill, width: `${proteinPercent}%`, background: 'var(--macro-protein)' }} />
          </div>
        </div>
      </section>

      {/* Meals list */}
      <div style={styles.mealList}>
        {visibleMeals.map((slot) => {
          const { bg, Icon } = MEAL_STYLE[slot.id]
          // Diary totals when foods are logged in the slot; the
          // slot table's planned values until then. Planned = no
          // food logged yet: muted row, meta line reads
          // "Προγραμματισμένο · {time}", no kcal and no protein
          // value — the GLP-1 dinner-row convention.
          const totals = diary ? slotTotals(diary, slot) : { kcal: slot.kcal, protein: slot.protein, eaten: slot.protein != null }
          const planned = !totals.eaten
          const mealNote = mealNotes[slot.id]
          return (
            <Fragment key={slot.id}>
              <button type="button"
                style={{ ...styles.mealRow, ...(planned ? styles.mealRowPlanned : null) }}
                onClick={() => navigate(`/meal-detail/${slot.id}`)}>
                <span style={{ ...styles.mealTile, background: planned ? 'var(--border-soft)' : bg, ...(planned ? styles.mealTilePlanned : null) }}>
                  <Icon size={22} strokeWidth={2} />
                </span>
                <span style={styles.mealMain}>
                  <span style={{ ...styles.mealName, ...(planned ? styles.mealNamePlanned : null) }}>
                    {slotNames[slot.id] || slot.label}
                  </span>
                  <span style={styles.mealMeta}>
                    {planned
                      ? t('meals.rows.planned', { time: slot.time })
                      : t('meals.rows.proteinMeta', { protein: totals.protein, time: slot.time })}
                  </span>
                </span>
                {planned ? null : (
                  <span style={styles.mealKcal}>{totals.kcal} kcal</span>
                )}
                <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              </button>
              {mealNote ? (
                <MealNoteLine
                  text={mealNote}
                  onEdit={() => onEditNote && onEditNote({ destination: 'meal', mealId: slot.id, text: mealNote })}
                  onDelete={() => onDeleteNote && onDeleteNote('meal', slot.id)}
                />
              ) : null}
            </Fragment>
          )
        })}
      </div>

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('meals.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNav(item)}
            style={{ ...styles.navItem, ...(activeTab === item.id ? styles.navItemActive : null) }}
            aria-current={activeTab === item.id ? 'page' : undefined}
          >
            <item.Icon size={22} strokeWidth={activeTab === item.id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(item.labelKey)}</span>
          </button>
        ))}

        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')}
          onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>

        {NAV_ITEMS.slice(2).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNav(item)}
            style={{ ...styles.navItem, ...(activeTab === item.id ? styles.navItemActive : null) }}
            aria-current={activeTab === item.id ? 'page' : undefined}
          >
            <item.Icon size={22} strokeWidth={activeTab === item.id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(item.labelKey)}</span>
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
    padding: '20px 20px 96px',
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { marginBottom: 16 },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  subtitle: { margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' },
  summaryCard: {
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    padding: '14px 16px',
    display: 'flex',
    gap: 20,
  },
  summaryStat: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 },
  summaryLabel: { fontSize: 12, fontWeight: 600, color: 'var(--muted)' },
  summaryValue: { fontSize: 16, fontWeight: 800, whiteSpace: 'nowrap' },
  summaryTrack: { height: 6, borderRadius: 999, background: 'var(--border-soft)', overflow: 'hidden' },
  summaryFill: { height: '100%', borderRadius: 999 },
  mealList: { marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 },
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
  mealMeta: { fontSize: 12, color: 'var(--muted)' },
  mealKcal: { fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' },
  mealRowPlanned: { opacity: 0.7 },
  mealTilePlanned: { color: 'var(--muted)' },
  mealNamePlanned: { color: 'var(--muted)' },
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
