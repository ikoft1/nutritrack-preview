/**
 * ChefScreen.jsx — goNutriTrack · Ο Σεφ μου (My Chef, v1)
 *
 * Ported from the production Chef flows (features/chef/ChefPage,
 * pages/MealPlannerPage, pages/RecipePage): the production Chef
 * tab holds two big cards — Meal Plan and Recipes — and the
 * planner adds the fridge photo (Worker /fridge-scan) plus the
 * day plan built from goals, declared diets/conditions and what
 * was already eaten today. The Coach is a separate tool and is
 * not on this screen.
 *
 * Header: back button + h1 "Ο Σεφ μου" + one-line subtitle.
 * Three entry cards (presentational in this preview — no real
 * AI calls, no network, no invented results): (1) Φωτογράφισε
 * το ψυγείο — photo the fridge, get meal suggestions;
 * (2) Πλάνο εβδομάδας — a day plan to your goals;
 * (3) Συνταγές — enter ingredients, get macros per serving.
 * Below the cards: a compact week strip (today = Τετ, per the
 * Home date line "Σήμερα · Τετ, 9 Οκτ") and the example day —
 * the same 4 meals as the Home day, with the slot-table kcal
 * (620/180/890/340), marked "Παράδειγμα" — no invented dishes.
 * Then one example recipe row, marked as example: "Κοτόπουλο
 * με ρύζι και σαλάτα" with the AI Recognition mockup values
 * (340 kcal, 38g protein, 32g carbs, 8g fat). Bottom note is
 * the production disclaimer (not medical advice), in the
 * screen's own words.
 *
 * Reached from Home (slim "Ο Σεφ μου" entry row under the quick
 * actions) — there is no Chef tab in the bottom nav. Bottom
 * nav Αρχική active, like GLP-1. Back button returns
 * (window.history.back()).
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb (Decision A),
 *   --macro-fiber: #27500A, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('chef.*'); meal/dish names, week-day
 * abbreviations and numeric values are DATA, not i18n keys.
 * Chevrons flip with document direction (Arabic).
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../i18n'
import { slotsFor } from '../data/mealSlots'
import {
  Home,
  BarChart3,
  Plus,
  User,
  ChevronLeft,
  ChevronRight,
  Camera,
  CalendarDays,
  ChefHat,
  UtensilsCrossed,
} from 'lucide-react'

// DATA — not translated: week-day abbreviations (Greek, like the
// Home date line) and the example day (Wednesday, per "Σήμερα ·
// Τετ, 9 Οκτ"). The example day reuses the Home day's 4 slots
// from the shared table — same kcal, no invented dishes.
const WEEK_DAYS = ['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σαβ', 'Κυρ']
const TODAY_INDEX = 2 // Τετ
const EXAMPLE_DAY = 'Τετάρτη'

// DATA — example recipe, values from the AI Recognition mockup
// (chicken 120g + rice 100g + salad 80g = 340 kcal, 38g protein,
// 32g carbs, 8g fat). Marked "Παράδειγμα" in the UI.
const RECIPE_EXAMPLE = {
  name: 'Κοτόπουλο με ρύζι και σαλάτα',
  kcal: 340,
  protein: 38,
  carbs: 32,
  fat: 8,
}

const ENTRIES = [
  { id: 'fridge', titleKey: 'chef.fridge.title', textKey: 'chef.fridge.text', Icon: Camera, tint: 'var(--tint-food)' },
  { id: 'plan', titleKey: 'chef.plan.title', textKey: 'chef.plan.text', Icon: CalendarDays, tint: 'var(--tint-green)' },
  { id: 'recipes', titleKey: 'chef.recipes.title', textKey: 'chef.recipes.text', Icon: ChefHat, tint: 'var(--tint-purple)' },
]

// Bottom nav: Αρχική and Προφίλ navigate to their
// routes; Στατιστικά stays presentational (no React stats
// screen yet).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'chef.nav.home', Icon: Home, to: '/home' },
  { id: 'stats', labelKey: 'chef.nav.stats', Icon: BarChart3 },
  { id: 'profile', labelKey: 'chef.nav.profile', Icon: User, to: '/profile' },
]

export default function ChefScreen() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('home')

  // Example day = the Home day's 4 slots, in table order.
  const exampleMeals = slotsFor(4)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      {/* Header */}
      <header style={styles.header}>
        <button type="button" style={styles.backBtn} aria-label={t('chef.header.back')}
          onClick={() => window.history.back()}>
          <BackIcon size={24} strokeWidth={2} />
        </button>
        <div style={styles.headerText}>
          <h1 style={styles.title}>{t('chef.header.title')}</h1>
          <p style={styles.subtitle}>{t('chef.header.subtitle')}</p>
        </div>
      </header>

      {/* Entry cards — presentational in this preview: no real
          AI calls, no network, no results are generated. */}
      <div style={styles.entries}>
        {ENTRIES.map(({ id, titleKey, textKey, Icon, tint }) => (
          <button key={id} type="button" style={styles.entryCard}>
            <span style={{ ...styles.entryIcon, background: tint }} aria-hidden="true">
              <Icon size={28} strokeWidth={2} />
            </span>
            <span style={styles.entryText}>
              <span style={styles.entryTitle}>{t(titleKey)}</span>
              <span style={styles.entryBody}>{t(textKey)}</span>
            </span>
            <ForwardIcon size={20} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>
        ))}
      </div>

      {/* Week strip + example day */}
      <h2 style={styles.sectionTitle}>{t('chef.week.title')}</h2>
      <div style={styles.weekStrip} aria-label={t('chef.week.title')}>
        {WEEK_DAYS.map((day, i) => (
          <span
            key={day}
            style={{ ...styles.weekDay, ...(i === TODAY_INDEX ? styles.weekDayToday : null) }}
          >
            {day}
          </span>
        ))}
      </div>
      <section style={styles.planCard}>
        <div style={styles.planHead}>
          <span style={styles.planDay}>{EXAMPLE_DAY} · {t('chef.week.today')}</span>
          <span style={styles.examplePill}>{t('chef.week.example')}</span>
        </div>
        <div style={styles.planMeals}>
          {exampleMeals.map((slot) => (
            <div key={slot.id} style={styles.planRow}>
              <span style={styles.planName}>{slot.label}</span>
              <span style={styles.planTime}>{slot.time}</span>
              <span style={styles.planKcal}>{t('chef.planDay.kcal', { kcal: slot.kcal })}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Example recipe */}
      <h2 style={styles.sectionTitle}>{t('chef.recipeExample.title')}</h2>
      <div style={styles.recipeRow}>
        <span style={styles.recipeTile} aria-hidden="true">
          <UtensilsCrossed size={20} strokeWidth={2} />
        </span>
        <span style={styles.recipeText}>
          <span style={styles.recipeName}>{RECIPE_EXAMPLE.name}</span>
          <span style={styles.recipeMeta}>
            {t('chef.recipeExample.meta', {
              kcal: RECIPE_EXAMPLE.kcal,
              protein: RECIPE_EXAMPLE.protein,
              carbs: RECIPE_EXAMPLE.carbs,
              fat: RECIPE_EXAMPLE.fat,
            })}
          </span>
        </span>
        <span style={styles.examplePill}>{t('chef.week.example')}</span>
      </div>

      {/* Disclaimer — the production note, in this screen's words */}
      <p style={styles.disclaimer}>{t('chef.disclaimer')}</p>

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('chef.nav.ariaLabel')}>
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

        <button type="button" style={styles.fab} aria-label={t('chef.nav.addMeal')}>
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
        <span aria-hidden="true" />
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
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
  },
  backBtn: {
    flexShrink: 0,
    width: 40,
    height: 40,
    marginInlineStart: -8,
    marginTop: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    borderRadius: '50%',
    color: 'var(--text)',
    cursor: 'pointer',
    padding: 0,
  },
  headerText: { flex: 1, minWidth: 0 },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'nowrap' },
  subtitle: { margin: '3px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  entries: { marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 },
  entryCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    width: '100%',
    minHeight: 104,
    padding: '14px 16px',
    boxSizing: 'border-box',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    cursor: 'pointer',
    textAlign: 'start',
    color: 'var(--text)',
    font: 'inherit',
  },
  entryIcon: {
    flexShrink: 0,
    width: 56,
    height: 56,
    borderRadius: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text)',
  },
  entryText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 },
  entryTitle: { fontSize: 17, fontWeight: 700, lineHeight: 1.2 },
  entryBody: { fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  sectionTitle: { margin: '24px 0 0', fontSize: 16, fontWeight: 700 },
  weekStrip: { marginTop: 12, display: 'flex', gap: 6 },
  weekDay: {
    flex: 1,
    padding: '8px 0',
    textAlign: 'center',
    fontSize: 12.5,
    fontWeight: 700,
    color: 'var(--muted)',
    background: 'var(--surface)',
    border: '1px solid var(--border-soft)',
    borderRadius: 10,
  },
  weekDayToday: {
    background: 'var(--green)',
    borderColor: 'var(--green)',
    color: '#fff',
  },
  planCard: {
    marginTop: 10,
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    padding: '14px 16px',
  },
  planHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  planDay: { fontSize: 15, fontWeight: 700 },
  examplePill: {
    flexShrink: 0,
    padding: '4px 9px',
    border: '1px solid var(--border-soft)',
    borderRadius: 999,
    fontSize: 11.5,
    fontWeight: 700,
    color: 'var(--muted)',
    whiteSpace: 'nowrap',
  },
  planMeals: { marginTop: 6, display: 'flex', flexDirection: 'column' },
  planRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 10,
    padding: '8px 2px',
  },
  planName: { flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 700 },
  planTime: { fontSize: 12.5, fontWeight: 500, color: 'var(--muted)' },
  planKcal: { fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' },
  recipeRow: {
    marginTop: 12,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 14px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
  },
  recipeTile: {
    flexShrink: 0,
    width: 40,
    height: 40,
    borderRadius: 10,
    background: 'var(--tint-food)',
    color: 'var(--text)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipeText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
  recipeName: { fontSize: 14.5, fontWeight: 700 },
  recipeMeta: { fontSize: 12.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  disclaimer: {
    margin: '18px 0 0',
    padding: '0 4px',
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--muted)',
    lineHeight: 1.5,
  },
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
