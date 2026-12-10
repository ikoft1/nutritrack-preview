/**
 * MealPlanScreen.jsx — goNutriTrack · Πλάνο Γευμάτων (v1)
 *
 * Rocky's own design — PLAN-FIRST, not production's form:
 * production's MealPlannerPage is a form (day picker, profile
 * chips, fridge textarea, credits, big CTA) — the user fills
 * it in before seeing any food. Here the user sees today's
 * plan immediately, and the inputs sit below as controls to
 * change it. (User decision 2026-12-10: "use my own way, do
 * NOT follow the previous design".)
 *
 * Layout, top to bottom:
 * - Header: back button + h1, no subtitle (the day strip is
 *   the date display).
 * - Day strip: 7 days computed from the real date (Σημ., Αύρ.,
 *   then weekday + date, e.g. Σαβ 12) — today highlighted;
 *   tapping a day selects it. The plan shown is the example
 *   day, the same for every day in this preview.
 * - Day summary card (compact, no ring): what is EATEN so
 *   far vs the day goal, and what REMAINS. Eaten (breakfast,
 *   snack, lunch — the logged slots): 1.690 of the 2.370 kcal
 *   goal, 75 of the 144g protein goal. Remaining: 680 kcal ·
 *   69g protein — the plan suggests dinner inside what is
 *   left. The plan completes the day; it does not restart it
 *   (user rule 2026-12-10: the AI sees what is already eaten
 *   and suggests only the remaining meals).
 * - The plan: 4 meal rows from the shared slot table
 *   (breakfast 08:30, snack 11:00, lunch 13:15, dinner
 *   19:30), each with time, an example dish name, kcal and
 *   protein, and a chevron. Eaten rows carry a green check;
 *   the planned row (dinner — protein not yet logged) is
 *   muted and labelled Προγραμματισμένο. Dish names are
 *   EXAMPLE data
 *   (marked with the Παράδειγμα pill); row numbers are the
 *   slot-table day values, not the dish's own macros — e.g.
 *   the lunch dish is the AI Recognition mockup dish, whose
 *   own total is 340 kcal, while the row shows the slot's
 *   890 kcal. Rows are presentational: dish detail / swap
 *   is a later build.
 * - "Νέο πλάνο" controls card below the plan: compact fridge
 *   input (placeholder from production) + Φωτογράφισε button
 *   (→ /chef/fridge); "Από το προφίλ σου" chips (Υψηλή
 *   πρωτεΐνη, Ουρικό οξύ, Υπέρταση — preview DATA from the
 *   user's own profile/screenshot, selected by default,
 *   tappable); primary CTA "Δημιούργησε πλάνο" and the quiet
 *   "ή φτιάξε το πλάνο μόνος σου (χωρίς AI)" link — both
 *   presentational (no network, no real generation, no fake
 *   success state). The CTA is gated by the shared
 *   LowCreditsPopup: 0 credits blocks it (re-warns on every
 *   tap), 1–10 warns once per visit, above 10 no popup.
 *   The manual link is the non-AI path — no gate on it.
 *   Credits line (shared App balance 108/150; 1 plan =
 *   1 AI credit, verified against the Worker).
 * - InfoNote at the bottom with the Chef hub's disclaimer
 *   text (production's plan page has no disclaimer of its
 *   own). Same shared component as the Chef screen.
 *
 * Verified against the Worker (facts only — the layout is
 * NOT production's): POST /meal-plan takes { goals, diet,
 * planFor, lang, cuisineHint, ingredients, todayMeals,
 * dietaryPrefs, healthConditions, glp1 } and returns a JSON
 * array of meal objects { mealType, name, description,
 * ingredients, kcal, protein, carbs, fat, fiber, portion };
 * checkCredit gate (402 no_credits) + deductCredit after a
 * successful call — exactly 1 AI credit per successful plan.
 * The AI already sees what is eaten: the Worker takes
 * todayMeals (only when planFor is 'today'), puts
 * "Already eaten today: ..." in the prompt, and returns
 * ONLY the remaining meal types — breakfast and lunch
 * logged means it suggests dinner (and snack), fitting the
 * day goal minus what is logged. Caveat: the remaining
 * kcal/protein arithmetic is left to the model to infer
 * from the eaten list + goals — no explicit remaining
 * totals are passed. The client sends todayMeals only for
 * today (planFor === 0); a tomorrow plan has no diary yet.
 *
 * Route /chef/meal-plan (SUB_PAGES, parent 'Chef'); back
 * goes to /chef. Bottom nav Σεφ active.
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb (Decision A),
 *   --macro-fiber: #27500A, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('mealPlan.*'). Dish names, day
 * abbreviations, profile chips and numbers are DATA. The
 * disclaimer text comes from the chef dict (t('chef.*')) —
 * one shared text, not a copy. Chevrons flip with document
 * direction (Arabic).
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../i18n'
import InfoNote from '../components/InfoNote'
import LowCreditsPopup, { LOW_CREDITS_THRESHOLD } from '../components/LowCreditsPopup'
import { slotsFor } from '../data/mealSlots'
import {
  Home,
  BarChart3,
  ChefHat,
  Plus,
  User,
  ChevronLeft,
  ChevronRight,
  Camera,
  Check,
  Sparkles,
} from 'lucide-react'

// Day goals — the established constants (same as Home/GLP-1).
const KCAL_GOAL = 2370
const PROTEIN_GOAL = 144

// Credits balance comes from App (shared with FridgeScan and
// AiCredits) — default 108 of 150, the preview's canonical DATA.
const CREDITS_TOTAL = 150

// Example dish names per slot — EXAMPLE DATA, marked with the
// Παράδειγμα pill. Dishes already established in the app
// (EditMeal MEAL_DATA / AI Recognition mockup); row numbers
// are the slot-table day values, NOT the dish's own macros.
const DISH_FOR_SLOT = {
  breakfast: 'Αυγό βραστό',
  snack: 'Γιαούρτι στραγγιστό 2%',
  lunch: 'Κοτόπουλο με ρύζι και σαλάτα',
  dinner: 'Κοτόπουλο ψητό',
  snack2: 'Γιαούρτι στραγγιστό 2%',
  snack3: 'Γιαούρτι στραγγιστό 2%',
}

// Profile chips — preview DATA from the user's own profile
// (production's condition/preference keys, shown selected in
// his production screenshot). Selected by default; tappable.
const PROFILE_CHIPS = [
  { id: 'highProtein', name: 'Υψηλή πρωτεΐνη' },
  { id: 'uricAcid', name: 'Ουρικό οξύ' },
  { id: 'hypertension', name: 'Υπέρταση' },
]

// Greek weekday abbreviations — DATA (like the Home date line).
const WEEKDAY_ABBR = ['Κυρ', 'Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σαβ']

// 7 days from the real date: Σημ., Αύρ., then weekday + date
// (e.g. Σαβ 12) — the same pattern as production's picker.
function buildDays() {
  const today = new Date()
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    const label = i === 0 ? 'Σημ.' : i === 1 ? 'Αύρ.' : `${WEEKDAY_ABBR[d.getDay()]} ${d.getDate()}`
    return { offset: i, label, isToday: i === 0 }
  })
}
const DAYS = buildDays()

// Bottom nav: Αρχική, Στατιστικά, [+] Σεφ, Προφίλ — Σεφ active.
// Στατιστικά stays presentational (no React stats screen yet).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'mealPlan.nav.home', Icon: Home, to: '/home' },
  { id: 'stats', labelKey: 'mealPlan.nav.stats', Icon: BarChart3 },
  { id: 'chef', labelKey: 'mealPlan.nav.chef', Icon: ChefHat, to: '/chef' },
  { id: 'profile', labelKey: 'mealPlan.nav.profile', Icon: User, to: '/profile' },
]

export default function MealPlanScreen({ mealsPerDay = 4, aiCredits = 108 }) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('chef')
  const [selectedDay, setSelectedDay] = useState(0)
  const [fridgeText, setFridgeText] = useState('')
  const [selectedChips, setSelectedChips] = useState(
    () => PROFILE_CHIPS.map((chip) => chip.id)
  )

  // Low-credits warning for the Δημιούργησε πλάνο CTA (1 credit
  // per plan, verified against the Worker). 0 credits blocks the
  // action and re-warns on every tap; 1–10 warns once per visit
  // (dismissing lets the action run); above 10 no popup at all.
  // The manual link is the non-AI path — no gate on it.
  const [creditsPopup, setCreditsPopup] = useState(null) // 'low' | 'empty' | null
  const [lowWarnDismissed, setLowWarnDismissed] = useState(false)
  const handleCreatePlan = () => {
    if (aiCredits <= 0) { setCreditsPopup('empty'); return }
    if (aiCredits <= LOW_CREDITS_THRESHOLD && !lowWarnDismissed) { setCreditsPopup('low'); return }
    // Presentational: the AI call itself is a later build.
  }
  const closeCreditsPopup = () => {
    if (creditsPopup === 'low') setLowWarnDismissed(true)
    setCreditsPopup(null)
  }

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  const fmt = (n) => n.toLocaleString('el-GR')

  // Rows from the shared slot table, sorted chronologically by
  // time (at 5/6 meals the extra snack sits between lunch and
  // dinner — the MealsList convention; at 4 meals the order
  // matches Home/GLP-1).
  const slots = [...slotsFor(mealsPerDay)].sort((a, b) => a.time.localeCompare(b.time))

  // Summary: what is EATEN so far vs the day goal, and what
  // REMAINS. Eaten = the logged slots (protein != null);
  // planned slots (protein null) are not eaten yet. Nothing
  // is invented to force a match with the day goal — the
  // plan completes the day within what is left.
  const eatenSlots = slots.filter((slot) => slot.protein != null)
  const eatenKcal = eatenSlots.reduce((sum, slot) => sum + slot.kcal, 0)
  const eatenProtein = eatenSlots.reduce((sum, slot) => sum + slot.protein, 0)
  const remainingKcal = KCAL_GOAL - eatenKcal
  const remainingProtein = PROTEIN_GOAL - eatenProtein
  const kcalPercent = Math.round((eatenKcal / KCAL_GOAL) * 100)
  const proteinPercent = Math.round((eatenProtein / PROTEIN_GOAL) * 100)

  const toggleChip = (id) => {
    setSelectedChips((prev) => (
      prev.includes(id) ? prev.filter((chipId) => chipId !== id) : [...prev, id]
    ))
  }

  return (
    <div style={styles.screen}>
      {/* Header — back to the Chef hub + h1, no subtitle: the day
          strip below is the date display. */}
      <header style={styles.header}>
        <button type="button" style={styles.backButton} aria-label={t('mealPlan.header.back')}
          onClick={() => navigate('/chef')}>
          <BackIcon size={20} strokeWidth={2} />
        </button>
        <div style={styles.headerText}>
          <h1 style={styles.title}>{t('mealPlan.header.title')}</h1>
        </div>
      </header>

      {/* Day strip — 7 days from the real date; today highlighted.
          The plan shown is the example day, same for every day. */}
      <div style={styles.dayStrip}>
        {DAYS.map((day) => (
          <button key={day.offset} type="button"
            onClick={() => setSelectedDay(day.offset)}
            aria-pressed={selectedDay === day.offset}
            style={{
              ...styles.dayPill,
              ...(selectedDay === day.offset ? styles.dayPillSelected : null),
              ...(day.isToday && selectedDay !== day.offset ? styles.dayPillToday : null),
            }}>
            {day.label}
          </button>
        ))}
      </div>

      {/* Day summary — compact card, no ring */}
      <section style={styles.summaryCard} aria-label={t('mealPlan.summary.title')}>
        <span style={styles.summaryTitle}>{t('mealPlan.summary.title')}</span>
        <div style={styles.summaryStats}>
          <div style={styles.summaryStat}>
            <span style={styles.summaryLabel}>{t('mealPlan.summary.kcalLabel')}</span>
            <span style={styles.summaryValue}>
              {t('mealPlan.summary.kcalValue', { value: fmt(eatenKcal), goal: fmt(KCAL_GOAL) })}
            </span>
            <div style={styles.summaryTrack}>
              <div style={{ ...styles.summaryFill, width: `${kcalPercent}%`, background: 'var(--green)' }} />
            </div>
          </div>
          <div style={styles.summaryStat}>
            <span style={styles.summaryLabel}>{t('mealPlan.summary.proteinLabel')}</span>
            <span style={styles.summaryValue}>
              {t('mealPlan.summary.proteinValue', { value: fmt(eatenProtein), goal: fmt(PROTEIN_GOAL) })}
            </span>
            <div style={styles.summaryTrack}>
              <div style={{ ...styles.summaryFill, width: `${proteinPercent}%`, background: 'var(--macro-protein)' }} />
            </div>
          </div>
        </div>
        <span style={styles.summaryRemaining}>
          {t('mealPlan.summary.remaining', { kcal: fmt(remainingKcal), protein: remainingProtein })}
        </span>
      </section>

      {/* The plan — example day, same for every day in this preview.
          Rows are presentational: dish detail / swap is a later build. */}
      <section>
        <div style={styles.sectionHead}>
          <h2 style={styles.sectionTitle}>{t('mealPlan.plan.title')}</h2>
          <span style={styles.examplePill}>{t('mealPlan.plan.example')}</span>
        </div>
        <p style={styles.planNote}>{t('mealPlan.plan.note')}</p>
        <div style={styles.planList}>
          {slots.map((slot) => {
            const isEaten = slot.protein != null
            return (
            <div key={slot.id} style={{ ...styles.planRow, ...(isEaten ? null : styles.planRowPlanned) }}>
              <span style={styles.planTime}>{slot.time}</span>
              <span style={styles.planText}>
                <span style={styles.planMeal}>{t(slot.labelKey)}</span>
                <span style={styles.planDish}>{DISH_FOR_SLOT[slot.id]}</span>
                {!isEaten && <span style={styles.planPlanned}>{t('mealPlan.plan.planned')}</span>}
              </span>
              <span style={styles.planMeta}>
                <span style={styles.planKcal}>{t('mealPlan.plan.kcal', { kcal: fmt(slot.kcal) })}</span>
                <span style={styles.planProtein}>
                  {slot.protein != null ? t('mealPlan.plan.protein', { protein: slot.protein }) : '—'}
                </span>
              </span>
              {isEaten && <Check size={16} style={{ color: 'var(--green)', flexShrink: 0 }} />}
              <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
            </div>
            )
          })}
        </div>
      </section>

      {/* "Νέο πλάνο" controls — below the plan. The CTA and the
          manual link are presentational: no network, no real
          generation, no fake success state. */}
      <section style={styles.controlsCard} aria-label={t('mealPlan.controls.title')}>
        <h2 style={styles.controlsTitle}>{t('mealPlan.controls.title')}</h2>

        <label style={styles.fridgeLabel} htmlFor="mealplan-fridge">
          {t('mealPlan.controls.fridge.label')}
        </label>
        <div style={styles.fridgeRow}>
          <input id="mealplan-fridge" type="text" value={fridgeText}
            onChange={(e) => setFridgeText(e.target.value)}
            placeholder={t('mealPlan.controls.fridge.placeholder')}
            style={styles.fridgeInput} />
          <button type="button" style={styles.photoBtn}
            onClick={() => navigate('/chef/fridge')}>
            <Camera size={18} strokeWidth={2} />
            <span>{t('mealPlan.controls.fridge.photo')}</span>
          </button>
        </div>

        <span style={styles.profileLabel}>{t('mealPlan.controls.profile.label')}</span>
        <div style={styles.chipRow}>
          {PROFILE_CHIPS.map((chip) => {
            const selected = selectedChips.includes(chip.id)
            return (
              <button key={chip.id} type="button"
                onClick={() => toggleChip(chip.id)}
                aria-pressed={selected}
                style={{ ...styles.chip, ...(selected ? styles.chipSelected : null) }}>
                {selected && <Check size={13} strokeWidth={2.5} />}
                <span>{chip.name}</span>
              </button>
            )
          })}
        </div>

        <button type="button" style={styles.cta} onClick={handleCreatePlan}>
          <Sparkles size={18} strokeWidth={2} />
          <span>{t('mealPlan.controls.cta')}</span>
        </button>
        <button type="button" style={styles.manualLink}>
          {t('mealPlan.controls.manual')}
        </button>

        <div style={styles.creditsRow}>
          <span style={styles.creditsLeft}>
            <Sparkles size={13} strokeWidth={2} />
            <span>{t('mealPlan.controls.creditsLabel')}</span>
          </span>
          <span style={styles.creditsRight}>
            <span style={styles.creditsBalance}>{aiCredits}/{CREDITS_TOTAL}</span>
            <span style={styles.creditsCost}>{t('mealPlan.controls.creditsCost')}</span>
          </span>
        </div>
      </section>

      {/* Discreet disclaimer — same shared InfoNote as the Chef
          screen; production's plan page has no disclaimer of
          its own, so the Chef hub's text is reused (not copied). */}
      <InfoNote
        label={t('chef.disclaimerNote')}
        text={t('chef.disclaimer')}
        closeLabel={t('chef.disclaimer.close')}
      />

      {/* Low-credits warning — same shared popup as FridgeScan.
          Opens only from the Δημιούργησε πλάνο CTA (never on
          navigation); 'Δες τα πακέτα' goes to the AI Credits page. */}
      <LowCreditsPopup
        variant={creditsPopup}
        remaining={aiCredits}
        cost={1}
        labels={{
          title: creditsPopup === 'empty' ? t('lowCredits.empty.title') : t('lowCredits.low.title'),
          body: creditsPopup === 'empty' ? t('lowCredits.empty.body') : t('lowCredits.low.body'),
          cost: t('lowCredits.cost'),
          viewPackages: t('lowCredits.viewPackages'),
          dismiss: t('lowCredits.dismiss'),
          close: t('lowCredits.close'),
        }}
        onViewPackages={() => navigate('/profile/ai-credits')}
        onClose={closeCreditsPopup}
      />

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('mealPlan.nav.ariaLabel')}>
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

        <button type="button" style={styles.fab} aria-label={t('mealPlan.nav.addMeal')}>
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
    padding: '20px 20px 96px',
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'center', gap: 12 },
  backButton: {
    flexShrink: 0,
    width: 38,
    height: 38,
    borderRadius: '50%',
    background: 'var(--surface)',
    border: '1px solid var(--border-soft)',
    color: 'var(--text)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
  },
  headerText: { minWidth: 0 },
  title: { margin: 0, fontSize: 22, fontWeight: 800, lineHeight: 1.2 },
  dayStrip: { display: 'flex', gap: 6, marginTop: 16 },
  dayPill: {
    flex: '1 0 auto',
    padding: '8px 4px',
    borderRadius: 999,
    border: '1px solid var(--border-soft)',
    background: 'var(--card-bg)',
    color: 'var(--text)',
    font: 'inherit',
    fontSize: 13,
    fontWeight: 600,
    textAlign: 'center',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  dayPillSelected: { background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' },
  dayPillToday: { borderColor: 'var(--green)', color: 'var(--green)' },
  summaryCard: {
    marginTop: 16,
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    padding: '14px 16px',
  },
  summaryTitle: { display: 'block', marginBottom: 10, fontSize: 13, fontWeight: 700, color: 'var(--muted)' },
  summaryStats: { display: 'flex', gap: 20 },
  summaryStat: { flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
  summaryLabel: { fontSize: 12, fontWeight: 600, color: 'var(--muted)' },
  summaryValue: { fontSize: 15, fontWeight: 800 },
  summaryTrack: { height: 6, borderRadius: 999, background: 'var(--border-soft)', overflow: 'hidden' },
  summaryFill: { height: '100%', borderRadius: 999 },
  summaryRemaining: { display: 'block', marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-soft)', fontSize: 13, fontWeight: 600, color: 'var(--muted)' },
  sectionHead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    margin: '22px 0 10px',
  },
  sectionTitle: { margin: 0, fontSize: 16, fontWeight: 800, lineHeight: 1.3 },
  planNote: { margin: '0 0 10px', fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
  examplePill: {
    flexShrink: 0,
    padding: '3px 9px',
    borderRadius: 999,
    background: 'var(--tint-amber)',
    color: 'var(--text)',
    fontSize: 12,
    fontWeight: 700,
  },
  planList: { display: 'flex', flexDirection: 'column', gap: 10 },
  planRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    padding: '12px 14px',
    boxSizing: 'border-box',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    color: 'var(--text)',
  },
  planRowPlanned: { opacity: 0.7 },
  planPlanned: { fontSize: 12, fontWeight: 600, color: 'var(--muted)', lineHeight: 1.4 },
  planTime: { flexShrink: 0, width: 42, fontSize: 12, fontWeight: 600, color: 'var(--muted)' },
  planText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 },
  planMeal: { fontSize: 14, fontWeight: 700, lineHeight: 1.3 },
  planDish: { fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.4 },
  planMeta: { flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 },
  planKcal: { fontSize: 14, fontWeight: 700 },
  planProtein: { fontSize: 12, fontWeight: 500, color: 'var(--muted)' },
  controlsCard: {
    marginTop: 20,
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  controlsTitle: { margin: 0, fontSize: 16, fontWeight: 800, lineHeight: 1.3 },
  fridgeLabel: { fontSize: 13, fontWeight: 600 },
  fridgeRow: { display: 'flex', gap: 8 },
  fridgeInput: {
    flex: 1,
    minWidth: 0,
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid var(--border-soft)',
    background: 'var(--surface)',
    color: 'var(--text)',
    font: 'inherit',
    fontSize: 14,
  },
  photoBtn: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '10px 12px',
    borderRadius: 10,
    border: '1px solid var(--border-soft)',
    background: 'var(--surface)',
    color: 'var(--text)',
    font: 'inherit',
    fontSize: 13,
    fontWeight: 700,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  profileLabel: { fontSize: 13, fontWeight: 600 },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
    padding: '7px 12px',
    borderRadius: 999,
    border: '1px solid var(--border-soft)',
    background: 'var(--surface)',
    color: 'var(--text)',
    font: 'inherit',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  chipSelected: { background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' },
  cta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    minHeight: 52,
    borderRadius: 12,
    border: 'none',
    background: 'var(--green)',
    color: '#fff',
    font: 'inherit',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  manualLink: {
    background: 'transparent',
    border: 'none',
    padding: '4px 0',
    color: 'var(--muted)',
    font: 'inherit',
    fontSize: 13,
    fontWeight: 600,
    textAlign: 'center',
    cursor: 'pointer',
  },
  creditsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 12,
    borderTop: '1px solid var(--border-soft)',
  },
  creditsLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    fontWeight: 700,
    color: 'var(--green)',
  },
  creditsRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 },
  creditsBalance: { fontSize: 14, fontWeight: 800, color: 'var(--green)' },
  creditsCost: { fontSize: 12, fontWeight: 500, color: 'var(--muted)' },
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
