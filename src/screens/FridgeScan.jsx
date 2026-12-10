/**
 * FridgeScan.jsx — goNutriTrack · Φωτογράφισε το ψυγείο (v1)
 *
 * The fridge flow, as its own Chef card (user decision 2026-12-10):
 * photograph what is in the fridge, the AI analyses it and
 * suggests food. Grounded in production:
 * - Worker POST /fridge-scan takes { base64, lang } and returns
 *   ONLY a comma-separated list of detected ingredients with
 *   quantities (e.g. "κοτόπουλο 400g, γάλα 200ml, αυγά 3") —
 *   no dish suggestions, no macros. It costs 1 AI credit per
 *   successful scan (checkCredit gate + deductCredit, same as
 *   every AI endpoint).
 * - Production has NO standalone fridge-scan UI: MealPlannerPage
 *   uses /fridge-scan only to fill the fridge textarea inside
 *   the meal-plan flow. This screen is a preview-only flow;
 *   the meal-plan screen keeps its own fridge input later.
 *
 * All presentational in this preview: NO real camera, NO file
 * input, NO network calls, NO real analysis. The photo area is
 * a drawn SVG fridge scene (same idea as the AI Recognition
 * screen's SVG plate placeholder). The detected items and the
 * suggested dish are EXAMPLE data, marked with the Παράδειγμα
 * pill: items follow production's own placeholder ("π.χ.
 * κοτόπουλο, ρύζι, ντομάτες, αυγά...") and quantities follow
 * production's /fridge-scan prompt example format; the dish
 * reuses the AI Recognition mockup values (Κοτόπουλο με ρύζι
 * και σαλάτα, 340 kcal · 38g/32g/8g) — no new nutritional
 * values are invented. Suggestion rows are presentational:
 * logging a suggested dish into the diary is a later build.
 * Credits balance is the shared App value (108/150 by default);
 * 1 scan = 1 AI credit, verified. No disclaimer on this
 * screen: production's flow has none here either — the Chef
 * hub's disclaimer covers it.
 *
 * Route /chef/fridge (SUB_PAGES, parent 'Chef'); back
 * returns to the screen you came from — navigate(-1),
 * the router's history-back: the Chef hub when opened
 * from the hub's fridge card, the MealPlan screen when
 * opened from the plan's Φωτογράφισε button. (The old
 * hardcoded navigate('/chef') was a bug: plan → fridge
 * → back landed on the hub instead of the plan.)
 * Bottom nav Σεφ active.
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb (Decision A),
 *   --macro-fiber: #27500A, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('fridgeScan.*'). Food/dish names are DATA.
 * Chevrons flip with document direction (Arabic).
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../i18n'
import LowCreditsPopup, { LOW_CREDITS_THRESHOLD } from '../components/LowCreditsPopup'
import {
  Home,
  BarChart3,
  ChefHat,
  Plus,
  User,
  ChevronLeft,
  ChevronRight,
  Camera,
  ImagePlus,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react'

// Example detected items — EXAMPLE DATA, marked with the
// Παράδειγμα pill in the UI. Grounded in production's own
// placeholder ("π.χ. κοτόπουλο, ρύζι, ντομάτες, αυγά...");
// quantities follow production's /fridge-scan prompt example
// format ("κοτόπουλο 400g, γάλα 200ml, αυγά 3").
const DETECTED_ITEMS = [
  { id: 'chicken', name: 'Κοτόπουλο', qty: '400g' },
  { id: 'rice', name: 'Ρύζι', qty: '500g' },
  { id: 'tomatoes', name: 'Ντομάτες', qty: '4' },
  { id: 'eggs', name: 'Αυγά', qty: '3' },
]

// Example suggested dish — EXAMPLE DATA, marked with the
// Παράδειγμα pill. Values reused from the AI Recognition
// mockup (Κοτόπουλο με ρύζι και σαλάτα); nothing new invented.
const SUGGESTED_DISH = {
  name: 'Κοτόπουλο με ρύζι και σαλάτα',
  kcal: 340,
  protein: 38,
  carbs: 32,
  fat: 8,
}

// Credits balance comes from App (shared with MealPlan and
// AiCredits) — default 108 of 150, the preview's canonical DATA.
const CREDITS_TOTAL = 150

// Bottom nav: Αρχική, Στατιστικά, [+] Σεφ, Προφίλ — Σεφ active.
// Στατιστικά stays presentational (no React stats screen yet).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'fridgeScan.nav.home', Icon: Home, to: '/home' },
  { id: 'stats', labelKey: 'fridgeScan.nav.stats', Icon: BarChart3 },
  { id: 'chef', labelKey: 'fridgeScan.nav.chef', Icon: ChefHat, to: '/chef' },
  { id: 'profile', labelKey: 'fridgeScan.nav.profile', Icon: User, to: '/profile' },
]

export default function FridgeScan({ aiCredits = 108 }) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('chef')

  // Low-credits warning for both photo buttons (1 scan =
  // 1 credit, verified against the Worker). 0 credits blocks
  // the action and re-warns on every tap; 1–10 warns once
  // per visit (one shared flag for both buttons — dismissing
  // on one does not re-warn on the other); above 10 no popup.
  const [creditsPopup, setCreditsPopup] = useState(null) // 'low' | 'empty' | null
  const [lowWarnDismissed, setLowWarnDismissed] = useState(false)
  const handleAiAction = () => {
    if (aiCredits <= 0) { setCreditsPopup('empty'); return }
    if (aiCredits <= LOW_CREDITS_THRESHOLD && !lowWarnDismissed) { setCreditsPopup('low'); return }
    // Presentational: the camera/file input is a later build.
  }
  const closeCreditsPopup = () => {
    if (creditsPopup === 'low') setLowWarnDismissed(true)
    setCreditsPopup(null)
  }

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  return (
    <div style={styles.screen}>
      {/* Header — back to the screen you came from + h1 + one-line subtitle */}
      <header style={styles.header}>
        <button type="button" style={styles.backButton} aria-label={t('fridgeScan.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={20} strokeWidth={2} />
        </button>
        <div style={styles.headerText}>
          <h1 style={styles.title}>{t('fridgeScan.header.title')}</h1>
          <p style={styles.subtitle}>{t('fridgeScan.header.subtitle')}</p>
        </div>
      </header>

      {/* Photo step — drawn SVG fridge scene (placeholder, not a
          real photo) with an AI badge, in the style of the AI
          Recognition screen's SVG plate placeholder. The two
          buttons are gated by the shared LowCreditsPopup (0
          credits blocks, 1–10 warns once per visit); in
          production the camera/file input opens here and
          /fridge-scan fills the detected list; no network
          calls in this preview. */}
      <section style={styles.photoCard} aria-label={t('fridgeScan.photo.alt')}>
        <svg viewBox="0 0 400 300" role="img" aria-label={t('fridgeScan.photo.alt')} style={styles.scene}>
          <rect x="0" y="0" width="400" height="300" style={{ fill: 'var(--tint-green)' }} />
          <rect x="110" y="18" width="180" height="264" rx="18" style={{ fill: 'var(--surface)', stroke: 'var(--border-soft)', strokeWidth: 2 }} />
          <rect x="124" y="32" width="152" height="236" rx="10" style={{ fill: 'var(--surface-soft)' }} />
          <line x1="124" y1="110" x2="276" y2="110" style={{ stroke: 'var(--border-soft)', strokeWidth: 3 }} />
          <line x1="124" y1="186" x2="276" y2="186" style={{ stroke: 'var(--border-soft)', strokeWidth: 3 }} />
          <rect x="140" y="62" width="30" height="48" rx="3" style={{ fill: 'var(--tint-food)' }} />
          <path d="M140 62 L155 46 L170 62 Z" style={{ fill: 'var(--tint-food)' }} />
          <rect x="196" y="58" width="20" height="52" rx="8" style={{ fill: 'var(--tint-green)' }} />
          <rect x="201" y="44" width="10" height="16" rx="3" style={{ fill: 'var(--tint-green)' }} />
          <rect x="232" y="70" width="26" height="40" rx="6" style={{ fill: 'var(--tint-blue)' }} />
          <circle cx="150" cy="164" r="11" style={{ fill: 'var(--tint-food)' }} />
          <circle cx="174" cy="164" r="11" style={{ fill: 'var(--tint-food)' }} />
          <circle cx="198" cy="164" r="11" style={{ fill: 'var(--tint-food)' }} />
          <circle cx="238" cy="162" r="13" style={{ fill: 'var(--macro-carbs)' }} />
          <circle cx="262" cy="166" r="11" style={{ fill: 'var(--macro-carbs)' }} />
          <ellipse cx="170" cy="240" rx="34" ry="16" style={{ fill: 'var(--tint-mint)' }} />
          <circle cx="240" cy="238" r="14" style={{ fill: 'var(--macro-protein)' }} />
          <circle cx="258" cy="244" r="10" style={{ fill: 'var(--tint-fiber)' }} />
        </svg>
        <span style={styles.aiBadge}>
          <Sparkles size={13} strokeWidth={2.5} />
          AI
        </span>
      </section>

      <div style={styles.photoButtons}>
        <button type="button" style={styles.photoPrimary} onClick={handleAiAction}>
          <Camera size={18} strokeWidth={2} />
          {t('fridgeScan.photo.take')}
        </button>
        <button type="button" style={styles.photoSecondary} onClick={handleAiAction}>
          <ImagePlus size={18} strokeWidth={2} />
          {t('fridgeScan.photo.upload')}
        </button>
      </div>

      {/* Credits — the scan costs 1 AI credit (verified against
          the Worker); balance is the preview's canonical DATA. */}
      <div style={styles.creditsRow}>
        <span style={styles.creditsLeft}>
          <Sparkles size={16} strokeWidth={2} />
          {t('fridgeScan.credits.label')}
        </span>
        <span style={styles.creditsRight}>
          <span style={styles.creditsBalance}>{aiCredits}/{CREDITS_TOTAL}</span>
          <span style={styles.creditsCost}>{t('fridgeScan.credits.cost')}</span>
        </span>
      </div>

      {/* Analysis step — detected items (EXAMPLE data, pill). */}
      <section>
        <div style={styles.sectionHead}>
          <h2 style={styles.sectionTitle}>{t('fridgeScan.detected.title')}</h2>
          <span style={styles.examplePill}>{t('fridgeScan.example')}</span>
        </div>
        <ul style={styles.itemList}>
          {DETECTED_ITEMS.map(({ id, name, qty }) => (
            <li key={id} style={styles.itemRow}>
              <span style={styles.itemName}>{name}</span>
              <span style={styles.itemQty}>{qty}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* AI suggestions — one example dish, presentational.
          Logging a suggested dish into the diary is a later build. */}
      <section>
        <div style={styles.sectionHead}>
          <h2 style={styles.sectionTitle}>{t('fridgeScan.suggestions.title')}</h2>
          <span style={styles.examplePill}>{t('fridgeScan.example')}</span>
        </div>
        <div style={styles.dishCard}>
          <span style={styles.dishTile} aria-hidden="true">
            <UtensilsCrossed size={26} strokeWidth={2} />
          </span>
          <span style={styles.dishText}>
            <span style={styles.dishName}>{SUGGESTED_DISH.name}</span>
            <span style={styles.dishMeta}>
              {t('fridgeScan.suggestions.meta', {
                kcal: SUGGESTED_DISH.kcal,
                protein: SUGGESTED_DISH.protein,
                carbs: SUGGESTED_DISH.carbs,
                fat: SUGGESTED_DISH.fat,
              })}
            </span>
          </span>
        </div>
        <p style={styles.logLater}>{t('fridgeScan.suggestions.logLater')}</p>
      </section>

      {/* Low-credits warning — same shared popup as MealPlan.
          Opens only from the two photo buttons (never on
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
      <nav style={styles.bottomNav} aria-label={t('fridgeScan.nav.ariaLabel')}>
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

        <button type="button" style={styles.fab} aria-label={t('fridgeScan.nav.addMeal')}>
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
  subtitle: { margin: '3px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  photoCard: {
    position: 'relative',
    marginTop: 18,
    borderRadius: 12,
    overflow: 'hidden',
    border: '1px solid var(--border-soft)',
  },
  scene: { display: 'block', width: '100%', height: 'auto' },
  aiBadge: {
    position: 'absolute',
    top: 10,
    insetInlineEnd: 10,
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    padding: '4px 8px',
    borderRadius: 999,
    background: 'var(--green)',
    color: '#fff',
    fontSize: 12,
    fontWeight: 700,
  },
  photoButtons: { display: 'flex', gap: 10, marginTop: 12 },
  photoPrimary: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 12,
    border: 'none',
    background: 'var(--green)',
    color: '#fff',
    font: 'inherit',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  photoSecondary: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 12,
    border: '1px solid var(--border-soft)',
    background: 'var(--card-bg)',
    color: 'var(--text)',
    font: 'inherit',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  creditsRow: {
    marginTop: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '12px 16px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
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
  sectionHead: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    margin: '22px 0 10px',
  },
  sectionTitle: { margin: 0, fontSize: 16, fontWeight: 800, lineHeight: 1.3 },
  examplePill: {
    flexShrink: 0,
    padding: '3px 9px',
    borderRadius: 999,
    background: 'var(--tint-amber)',
    color: 'var(--text)',
    fontSize: 12,
    fontWeight: 700,
  },
  itemList: { listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '12px 16px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
  },
  itemName: { fontSize: 15, fontWeight: 600 },
  itemQty: { fontSize: 14, fontWeight: 700, color: 'var(--muted)' },
  dishCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '14px 16px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
  },
  dishTile: {
    flexShrink: 0,
    width: 56,
    height: 56,
    borderRadius: 14,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--tint-food)',
    color: 'var(--text)',
  },
  dishText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 },
  dishName: { fontSize: 15, fontWeight: 700, lineHeight: 1.3 },
  dishMeta: { fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  logLater: { margin: '10px 0 0', padding: '0 4px', fontSize: 12.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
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
