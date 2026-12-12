/**
 * ChefScreen.jsx — goNutriTrack · Ο Σεφ μου (My Chef, v3)
 *
 * Aligned to the production Chef tab (features/chef/ChefPage.jsx,
 * confirmed against the live gonutritrack.com screenshots):
 * the Chef tab holds big cards — Πλάνο Γευμάτων and Συνταγές —
 * each opening its own screen (MealPlannerPage / RecipePage)
 * as a full screen. The Coach is a separate tool (a chat
 * bubble in the production header); in the preview it is the
 * FIRST card on this hub and opens /coach (CoachScreen,
 * built 2026-12-10) — the header bubble was removed
 * 2026-12-11 because the user said it was hidden there.
 *
 * THIRD card (user decision 2026-12-10): "Φωτογράφισε το
 * ψυγείο" is its own entry — photograph the fridge, the AI
 * analyses it and suggests food. Production has NO standalone
 * fridge UI (MealPlannerPage uses /fridge-scan only to fill
 * the fridge textarea), but the user wants this flow visible
 * as its own card; the meal-plan screen keeps its own fridge
 * input later. The Worker /fridge-scan returns ONLY a
 * comma-separated list of detected ingredients with
 * quantities — no dish suggestions, no macros — and costs
 * 1 AI credit per successful scan. The fridge card opens
 * /chef/fridge (FridgeScan screen, presentational here).
 * There is no week strip, no example day and no example
 * recipe on this screen. The meal-plan screen is built
 * (plan-first, /chef/meal-plan); the recipes card is still
 * presentational here (no real AI calls, no network, no
 * invented results) — its sub-screen is the next build.
 *
 * Header is the title only, centred — with the Γ avatar at
 * the header edge (tappable → /profile; no Προφίλ tab any
 * more, user decision 2026-12-11). No subtitle, no gear
 * and no Coach bubble: the user asked for the subtitle and
 * gear to be removed (2026-12-10), and for the bubble to be
 * removed (2026-12-11) once the Coach card became the entry.
 * No back button: this is a main tab, reached from the bottom
 * nav. The Home entry row is gone — production's LogPage has
 * none; the nav tab is the entry. Bottom nav Σεφ active.
 *
 * h1 "Ο Σεφ μου" is the user's chosen title (2026-12-10) — no
 * "AI" in the name. The nav tab label is production's short
 * "Σεφ" (chef.nav.chef). Card titles/subtitles and the
 * disclaimer use production's exact wording. The disclaimer
 * paragraph itself is hidden behind the shared InfoNote
 * trigger (src/components/InfoNote.jsx): a small muted
 * "Σημείωση" at the bottom — tap opens the popup card.
 * (The visible paragraph was off-putting, 2026-12-10.)
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb (Decision A),
 *   --macro-fiber: #27500A, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('chef.*'). Chevrons flip with document
 * direction (Arabic).
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import InfoNote from '../components/InfoNote'
import {
  Home,
  BarChart3,
  Plus,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Camera,
  ChefHat,
  MessageCircle,
} from 'lucide-react'

// Coach card FIRST (user decision 2026-12-11 — bring the
// Coach forward): MessageCircle tile, purple tint —
// production's Coach purple (user bubbles #534AB7).
// It opens /coach. Its subtitle is the Coach screen's own
// short subtitle (coach.header.subtitle) — the full
// production subtitle ("... & την εβδομάδα προπόνησής σου")
// does not fit a card body.
// Production cards: meal plan (calendar tile, green tint) and
// recipes (chef tile, mint tint — the preview's closest token
// to production's sage tint). Fridge card (camera tile, sky
// tint) is the user's own entry — it opens /chef/fridge.
// The plan card opens /chef/meal-plan (plan-first screen);
// the recipes card opens /chef/recipes (recipe analysis).
const ENTRIES = [
  { id: 'coach', titleKey: 'chef.coach.title', textKey: 'chef.coach.text', Icon: MessageCircle, tint: 'var(--tint-purple)', to: '/coach' },
  { id: 'plan', titleKey: 'chef.plan.title', textKey: 'chef.plan.text', Icon: CalendarDays, tint: 'var(--tint-green)', to: '/chef/meal-plan' },
  { id: 'fridge', titleKey: 'chef.fridge.title', textKey: 'chef.fridge.text', Icon: Camera, tint: 'var(--tint-sky)', to: '/chef/fridge' },
  { id: 'recipes', titleKey: 'chef.recipes.title', textKey: 'chef.recipes.text', Icon: ChefHat, tint: 'var(--tint-mint)', to: '/chef/recipes' },
]

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — Σεφ active.
// Πρόοδος navigates to /progress (hub + sub-pages).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'chef.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'chef.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'chef.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'chef.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function ChefScreen({ onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState('chef')

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      {/* Header — title centred only, with the Γ avatar at the
          header edge (tappable → /profile). The avatar is
          absolutely positioned so the title never shifts. No
          subtitle, no gear, no Coach bubble (the Coach card is
          the entry). */}
      <header style={styles.header}>
        <h1 style={styles.title}>{t('chef.header.title')}</h1>
        <button
          type="button"
          style={styles.avatar}
          onClick={() => navigate('/profile')}
          aria-label={t('chef.header.profile')}
        >
          Γ
        </button>
      </header>

      {/* Entry cards — the Coach card navigates to /coach,
          the plan card to /chef/meal-plan, the fridge card
          to /chef/fridge, the recipes card to /chef/recipes;
          no real AI calls, no network, no results are generated. */}
      <div style={styles.entries}>
        {ENTRIES.map(({ id, titleKey, textKey, Icon, tint, to }) => (
          <button key={id} type="button" style={styles.entryCard}
            onClick={to ? () => navigate(to) : undefined}>
            <span style={{ ...styles.entryIcon, background: tint }} aria-hidden="true">
              <Icon size={34} strokeWidth={2} />
            </span>
            <span style={styles.entryText}>
              <span style={styles.entryTitle}>{t(titleKey)}</span>
              <span style={styles.entryBody}>{t(textKey)}</span>
            </span>
            <ForwardIcon size={20} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>
        ))}
      </div>

      {/* Discreet disclaimer — the visible paragraph was
          off-putting, so it lives behind the shared InfoNote
          trigger (src/components/InfoNote.jsx). */}
      <InfoNote
        label={t('chef.disclaimerNote')}
        text={t('chef.disclaimer')}
        closeLabel={t('chef.disclaimer.close')}
      />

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
  entries: { marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 },
  entryCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    width: '100%',
    minHeight: 132,
    padding: '18px',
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
    width: 64,
    height: 64,
    borderRadius: 18,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text)',
  },
  entryText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 },
  entryTitle: { fontSize: 18, fontWeight: 600, lineHeight: 1.2 },
  entryBody: { fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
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
