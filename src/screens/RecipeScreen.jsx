/**
 * RecipeScreen.jsx — goNutriTrack · Ανάλυση Συνταγής (v1)
 *
 * The third Chef card (after Πλάνο Γευμάτων and Φωτογράφισε
 * το ψυγείο). Input-first, one screen: write the ingredients,
 * analyse, see the result below — production's own flow, in
 * the preview's design system. Grounded in production:
 * - RecipePage.jsx: result shows BELOW on the same screen;
 *   servings are adjusted AFTER analysis (number input 1–20,
 *   step 0.5; the AI suggests recommended_servings) and the
 *   per-serving values recompute client-side with NO new
 *   credit; the result card has the 5-tile macro grid (kcal,
 *   protein, carbs, fat, fiber), a per-100g row (EU label
 *   standard), a log-now button ("Πρόσθεσε στο {meal}" —
 *   meal by time of day) and "Αποθήκευση στα Custom"; the
 *   tips list has 4 tips (grams, cooking method, oil/butter,
 *   servings adjust free); the Φωνή button is browser
 *   SpeechRecognition dictation into the textarea (auto-stop
 *   3s after a result, 8s max) — it does NOT call the Worker.
 *   No disclaimer on the Recipes screen itself; the Chef
 *   hub's disclaimer covers it. The analyse CTA is purple
 *   in production; here it is brand green (design system).
 * - Worker POST /recipe takes { ingredients, servings, lang }
 *   and returns the Anthropic JSON { name, total_grams,
 *   total_kcal, total_protein, total_carbs, total_fat,
 *   total_fiber, recommended_servings, kcal, protein, carbs,
 *   fat, fiber, portion } (totals + per-serving values,
 *   USDA data, portion anchors ~350g main course).
 *   checkCredit gate (402 no_credits) + deductCredit after
 *   a successful call — exactly 1 AI credit per successful
 *   analysis. The Worker /voice endpoint (POST { transcript,
 *   lang }, public, NO credit gate) extracts food items from
 *   a transcript with an ambiguous flag — it belongs to the
 *   voice-log flow, not to this screen.
 * - The AI-context rule does NOT apply to /recipe: the
 *   endpoint takes NO todayMeals — a recipe analysis is
 *   ingredient-only, it does not see what the user ate.
 *   (The diary context lives in /meal-plan and /coach.)
 *
 * Example result — EXAMPLE DATA, marked with the Παράδειγμα
 * pill. The ingredients are production's own textarea
 * placeholder (a μουσακάς). The totals are derived from
 * USDA per-100g values (the same source production's prompt
 * uses), NOT invented — working:
 * - 500g ground beef 80/20 (250 kcal, P 17g, F 20g /100g)
 *   → 1250 kcal, P 85g, F 100g
 * - 600g eggplant raw (25 kcal, P 1.0g, C 5.9g, F 0.2g,
 *   fiber 3.0g /100g) → 150 kcal, P 6g, C 35g, F 1g,
 *   fiber 18g
 * - 200g feta (264 kcal, P 14.2g, C 3.9g, F 21.3g /100g)
 *   → 528 kcal, P 28g, C 8g, F 43g
 * - 2 eggs ~100g (the app's own Αυγό βραστό 155 kcal/100g;
 *   USDA P 12.6g, C 1.1g, F 10.6g) → 155 kcal, P 13g,
 *   C 1g, F 11g
 * - 200ml whole milk (61 kcal, P 3.2g, C 4.8g, F 3.3g
 *   /100ml) → 122 kcal, P 6g, C 10g, F 7g
 * Totals (raw-ingredient sum; no oil listed, no water-loss
 * adjustment): 2205 kcal, P 138g, C 54g, F 161g, fiber
 * 18g, 1600g. Recommended servings 4 (~400g each, the
 * main-course anchor): per serving 551 kcal, P 35g, C 14g,
 * F 40g, fiber 5g; per 100g 138 kcal, P 9g, C 3g, F 10g,
 * fiber 1g. Servings adjust 1–20 in 0.5 steps; per-serving
 * and portion recompute from the totals, no new credit —
 * exactly like production.
 *
 * All presentational in this preview: NO network, NO real
 * analysis. The CTA is gated by the shared LowCreditsPopup
 * (1 credit per analysis, verified). The log/save buttons
 * are presentational — logging a recipe into the diary and
 * saving to Custom are later builds. No credits row on this
 * screen: the popup is the only credits surface here.
 *
 * Route /chef/recipes (SUB_PAGES, parent 'Chef'); back
 * returns to the Chef hub. Bottom nav Σεφ active.
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-kcal: #534AB7,
 *   --macro-protein: #1D9E75, --macro-carbs: #BA7517,
 *   --macro-fat: #2563eb (Decision A), --macro-fiber: #27500A,
 *   --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('recipe.*'). Ingredient names, dish
 * names and numbers are DATA. Chevrons flip with document
 * direction (Arabic).
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import InfoNote from '../components/InfoNote'
import LowCreditsPopup, { LOW_CREDITS_THRESHOLD } from '../components/LowCreditsPopup'
import {
  Home,
  BarChart3,
  ChefHat,
  Plus,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  Mic,
  Minus,
  Sparkles,
  CalendarPlus,
  Save,
} from 'lucide-react'

// Example ingredients — production's own textarea placeholder
// (a μουσακάς). DATA, Greek, editable in the textarea.
const EXAMPLE_INGREDIENTS = '500g κιμάς μοσχαρίσιος\n2 μελιτζάνες (600g)\n200g φέτα\n2 αυγά\n200ml γάλα'

// Example dish name — DATA (the AI would name it Μουσακάς).
const EXAMPLE_NAME = 'Μουσακάς'

// Example totals — derived from USDA per-100g values, see the
// header comment for the working. EXAMPLE DATA, marked with
// the Παράδειγμα pill; never presented as a real analysis.
const EXAMPLE_TOTALS = {
  grams: 1600,
  kcal: 2205,
  protein: 138,
  carbs: 54,
  fat: 161,
  fiber: 18,
}
const RECOMMENDED_SERVINGS = 4
const MIN_SERVINGS = 1
const MAX_SERVINGS = 20
const SERVINGS_STEP = 0.5

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — Σεφ active.
// Πρόοδος navigates to /progress (hub + sub-pages).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'recipe.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'recipe.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'recipe.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'recipe.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function RecipeScreen({ aiCredits = 108, onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState('chef')
  const [ingredients, setIngredients] = useState(EXAMPLE_INGREDIENTS)
  const [servings, setServings] = useState(RECOMMENDED_SERVINGS)

  // Low-credits warning for the Ανάλυση συνταγής CTA (1 credit
  // per analysis, verified against the Worker). 0 credits blocks
  // the action and re-warns on every tap; 1–10 warns once per
  // visit (dismissing lets the action run); above 10 no popup.
  const [creditsPopup, setCreditsPopup] = useState(null) // 'low' | 'empty' | null
  const [lowWarnDismissed, setLowWarnDismissed] = useState(false)
  const handleAnalyze = () => {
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

  // Per-serving + per-100g recompute from the example totals —
  // exactly like production (client-side, no new credit).
  // Math.round matches production's rounding to integers.
  const perServing = {
    portion: Math.round(EXAMPLE_TOTALS.grams / servings),
    kcal: Math.round(EXAMPLE_TOTALS.kcal / servings),
    protein: Math.round(EXAMPLE_TOTALS.protein / servings),
    carbs: Math.round(EXAMPLE_TOTALS.carbs / servings),
    fat: Math.round(EXAMPLE_TOTALS.fat / servings),
    fiber: Math.round(EXAMPLE_TOTALS.fiber / servings),
  }
  const per100g = {
    kcal: Math.round((EXAMPLE_TOTALS.kcal / EXAMPLE_TOTALS.grams) * 100),
    protein: Math.round((EXAMPLE_TOTALS.protein / EXAMPLE_TOTALS.grams) * 100),
    carbs: Math.round((EXAMPLE_TOTALS.carbs / EXAMPLE_TOTALS.grams) * 100),
    fat: Math.round((EXAMPLE_TOTALS.fat / EXAMPLE_TOTALS.grams) * 100),
    fiber: Math.round((EXAMPLE_TOTALS.fiber / EXAMPLE_TOTALS.grams) * 100),
  }
  const changeServings = (delta) => {
    setServings((prev) => {
      const next = Math.round((prev + delta) * 2) / 2
      return Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, next))
    })
  }
  const fmtServings = (n) => (Number.isInteger(n) ? String(n) : n.toLocaleString('el-GR'))

  const MACRO_TILES = [
    { key: 'kcal', value: perServing.kcal, label: t('recipe.result.kcalLabel'), color: 'var(--macro-kcal)', suffix: '' },
    { key: 'protein', value: perServing.protein, label: t('recipe.result.proteinLabel'), color: 'var(--macro-protein)', suffix: 'g' },
    { key: 'carbs', value: perServing.carbs, label: t('recipe.result.carbsLabel'), color: 'var(--macro-carbs)', suffix: 'g' },
    { key: 'fat', value: perServing.fat, label: t('recipe.result.fatLabel'), color: 'var(--macro-fat)', suffix: 'g' },
    { key: 'fiber', value: perServing.fiber, label: t('recipe.result.fiberLabel'), color: 'var(--macro-fiber)', suffix: 'g' },
  ]
  const PER_100G_VALUES = [per100g.kcal, per100g.protein, per100g.carbs, per100g.fat, per100g.fiber]

  return (
    <div style={styles.screen}>
      {/* Header — back to the Chef hub + h1 + production subtitle. */}
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('recipe.header.back')}
          onClick={() => navigate('/chef')}>
          <BackIcon size={20} strokeWidth={2} />
        </button>
        <div style={styles.headerText}>
          <h1 style={styles.title}>{t('recipe.header.title')}</h1>
          <p style={styles.subtitle}>{t('recipe.header.subtitle')}</p>
        </div>
      </header>

      {/* Ingredients input — textarea prefilled with the example
          (editable), Παράδειγμα pill, Φωνή button. Voice is
          presentational here: in production it is browser
          SpeechRecognition dictation into this textarea (the
          Worker /voice endpoint belongs to the voice-log flow). */}
      <div style={styles.inputRow}>
        <label style={styles.inputLabel} htmlFor="recipe-ingredients">
          {t('recipe.input.label')}
        </label>
        <span style={styles.examplePill}>{t('recipe.example')}</span>
        <button type="button" style={styles.voiceButton} aria-label={t('recipe.input.voice')}>
          <Mic size={14} strokeWidth={2} />
          <span>{t('recipe.input.voice')}</span>
        </button>
      </div>
      <textarea
        id="recipe-ingredients"
        style={styles.textarea}
        value={ingredients}
        onChange={(e) => setIngredients(e.target.value)}
        placeholder={t('recipe.input.placeholder')}
        rows={5}
      />

      {/* Analyse CTA — gated by the LowCreditsPopup. */}
      <button type="button" style={styles.cta} onClick={handleAnalyze}>
        <Sparkles size={18} strokeWidth={2} />
        <span>{t('recipe.cta')}</span>
      </button>

      {/* Result card — the example analysis for the example
          ingredients, BELOW the input on the same screen
          (production's flow). Servings adjust after analysis;
          per-serving + portion recompute client-side, no new
          credit. Log/save are presentational — logging a recipe
          into the diary and saving to Custom are later builds. */}
      <section style={styles.resultCard} aria-label={EXAMPLE_NAME}>
        <div style={styles.resultHead}>
          <h2 style={styles.resultName}>{EXAMPLE_NAME}</h2>
          <span style={styles.examplePill}>{t('recipe.example')}</span>
        </div>

        <div style={styles.servingsRow}>
          <span style={styles.servingsLabel}>{t('recipe.result.servings')}</span>
          <div style={styles.stepper}>
            <button type="button" style={styles.stepButton} aria-label="−"
              onClick={() => changeServings(-SERVINGS_STEP)}>
              <Minus size={16} strokeWidth={2.5} />
            </button>
            <span style={styles.servingsValue}>{fmtServings(servings)}</span>
            <button type="button" style={styles.stepButton} aria-label="+"
              onClick={() => changeServings(SERVINGS_STEP)}>
              <Plus size={16} strokeWidth={2.5} />
            </button>
          </div>
          {servings !== RECOMMENDED_SERVINGS && (
            <span style={styles.suggestedHint}>{t('recipe.result.suggested', { n: RECOMMENDED_SERVINGS })}</span>
          )}
        </div>

        <p style={styles.perServingLine}>{t('recipe.result.perServing', { portion: perServing.portion })}</p>
        <div style={styles.macroGrid}>
          {MACRO_TILES.map(({ key, value, label, color, suffix }) => (
            <div key={key} style={styles.macroTile}>
              <span style={{ ...styles.macroValue, color }}>{value}{suffix}</span>
              <span style={styles.macroLabel}>{label}</span>
            </div>
          ))}
        </div>

        <div style={styles.per100gBox}>
          <p style={styles.per100gTitle}>{t('recipe.result.per100g')}</p>
          <div style={styles.per100gGrid}>
            {PER_100G_VALUES.map((value, i) => (
              <span key={MACRO_TILES[i].key} style={{ ...styles.per100gValue, color: MACRO_TILES[i].color }}>
                {value}{MACRO_TILES[i].suffix}
              </span>
            ))}
          </div>
        </div>

        <button type="button" style={styles.logButton}>
          <CalendarPlus size={16} strokeWidth={2} />
          <span>{t('recipe.result.log')}</span>
        </button>
        <button type="button" style={styles.saveButton}>
          <Save size={16} strokeWidth={2} />
          <span>{t('recipe.result.save')}</span>
        </button>
        <p style={styles.laterNote}>{t('recipe.result.laterNote')}</p>
      </section>

      {/* Tips — production's 4 tips, verbatim. */}
      <section style={styles.tipsBox}>
        <p style={styles.tipsTitle}>{t('recipe.tips.title')}</p>
        {[1, 2, 3, 4].map((n) => (
          <p key={n} style={styles.tipLine}>• {t(`recipe.tips.${n}`)}</p>
        ))}
      </section>

      {/* Discreet disclaimer — same shared InfoNote as the Chef
          screen; production's Recipes screen has no disclaimer
          of its own, so the Chef hub's text is reused (not copied). */}
      <InfoNote
        label={t('chef.disclaimerNote')}
        text={t('chef.disclaimer')}
        closeLabel={t('chef.disclaimer.close')}
      />

      {/* Low-credits warning — same shared popup as MealPlan and
          FridgeScan. Opens only from the Ανάλυση συνταγής CTA
          (never on navigation); 'Δες τα πακέτα' goes to the
          AI Credits page. */}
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
      <nav style={styles.bottomNav} aria-label={t('recipe.nav.ariaLabel')}>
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
    padding: '20px 20px 96px',
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'flex-start', gap: 12 },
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
  subtitle: { margin: '4px 0 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.4 },
  inputRow: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 20, marginBottom: 8 },
  inputLabel: { fontSize: 13, fontWeight: 700, color: 'var(--text)' },
  examplePill: {
    fontSize: 11, fontWeight: 700, color: 'var(--muted)',
    background: 'var(--surface-muted)', border: '1px solid var(--border-soft)',
    borderRadius: 999, padding: '2px 8px', whiteSpace: 'nowrap',
  },
  voiceButton: {
    marginLeft: 'auto',
    display: 'flex', alignItems: 'center', gap: 4,
    background: 'var(--surface)', color: 'var(--muted)',
    border: '1px solid var(--border-soft)', borderRadius: 8,
    padding: '4px 10px', font: 'inherit', fontSize: 13, fontWeight: 600,
    cursor: 'pointer',
  },
  textarea: {
    width: '100%', boxSizing: 'border-box', minHeight: 132, resize: 'vertical',
    border: '1px solid var(--border-soft)', borderRadius: 12, padding: 12,
    font: 'inherit', fontSize: 16, lineHeight: 1.5,
    background: 'var(--card-bg)', color: 'var(--text)',
  },
  cta: {
    width: '100%', marginTop: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 12,
    padding: '13px 0', font: 'inherit', fontSize: 15, fontWeight: 700,
    cursor: 'pointer',
  },
  resultCard: {
    marginTop: 16,
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 14,
    padding: 16,
  },
  resultHead: { display: 'flex', alignItems: 'center', gap: 8 },
  resultName: { margin: 0, fontSize: 17, fontWeight: 800, lineHeight: 1.3 },
  servingsRow: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 14 },
  servingsLabel: { fontSize: 13, fontWeight: 600, color: 'var(--muted)' },
  stepper: { display: 'flex', alignItems: 'center', gap: 10 },
  stepButton: {
    width: 32, height: 32, borderRadius: '50%',
    background: 'var(--surface)', border: '1px solid var(--border-soft)',
    color: 'var(--text)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', cursor: 'pointer', padding: 0,
  },
  servingsValue: { minWidth: 28, textAlign: 'center', fontSize: 16, fontWeight: 800 },
  suggestedHint: { fontSize: 12, color: 'var(--muted)' },
  perServingLine: { margin: '12px 0 10px', fontSize: 12, color: 'var(--muted)' },
  macroGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 },
  macroTile: {
    textAlign: 'center', background: 'var(--surface)',
    borderRadius: 10, padding: '10px 4px',
  },
  macroValue: { display: 'block', fontSize: 18, fontWeight: 800, lineHeight: 1.2 },
  macroLabel: { display: 'block', fontSize: 10, color: 'var(--muted)', marginTop: 2 },
  per100gBox: {
    marginTop: 12, padding: '10px 12px',
    background: 'var(--surface)', borderRadius: 10,
    border: '1px solid var(--border-soft)',
  },
  per100gTitle: { margin: '0 0 6px', fontSize: 11, color: 'var(--muted)', fontWeight: 600, textAlign: 'center' },
  per100gGrid: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, textAlign: 'center' },
  per100gValue: { fontSize: 13, fontWeight: 700 },
  logButton: {
    width: '100%', marginTop: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    background: 'var(--green)', color: '#fff', border: 'none', borderRadius: 10,
    padding: '12px 0', font: 'inherit', fontSize: 14, fontWeight: 700,
    cursor: 'pointer',
  },
  saveButton: {
    width: '100%', marginTop: 8,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    background: 'var(--surface)', color: 'var(--text)',
    border: '1px solid var(--border-soft)', borderRadius: 10,
    padding: '11px 0', font: 'inherit', fontSize: 14, fontWeight: 700,
    cursor: 'pointer',
  },
  laterNote: { margin: '10px 0 0', fontSize: 12, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.4 },
  tipsBox: {
    marginTop: 16, padding: '12px 14px',
    background: 'var(--surface)', borderRadius: 12,
    border: '1px solid var(--border-soft)',
  },
  tipsTitle: { margin: '0 0 8px', fontSize: 12, fontWeight: 600, color: 'var(--text)' },
  tipLine: { margin: '0 0 4px', fontSize: 12, color: 'var(--muted)', lineHeight: 1.5, paddingInlineStart: 8 },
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
