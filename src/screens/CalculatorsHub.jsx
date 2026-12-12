/**
 * CalculatorsHub.jsx — goNutriTrack · Υπολογιστές (Profile child hub)
 *
 * Hub for the in-app versions of the site's calculators, in the
 * new app look. Two cards, same card pattern as the Chef hub:
 * "Θερμίδες ημέρας" (Mifflin-St Jeor) and "WHR — Μέση / Γοφοί"
 * (WHO thresholds). The public SEO pages are
 * NOT restyled here — only their formulas are reused; those
 * pages are restyled after the app rebuild.
 *
 * Profile child: back button uses navigate(-1); no tab
 * is highlighted on the hub or on either calculator screen
 * (same pattern as the Chef hub, which keeps Σεφ active).
 * The entry is a full visible row in the Profile hub
 * ("Εργαλεία" section) — not an icon: the user already
 * complained once about a hidden Coach entry.
 *
 * No credits row anywhere — calculators are free and local:
 * real math, local state only, no network, nothing saved
 * to the profile.
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * Card strings via t('calculators.hub.*'); the bottom-nav labels
 * are reused from profile.nav.*.
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import {
  Home,
  BarChart3,
  Plus,
  ChefHat,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  Flame,
  Ruler,
} from 'lucide-react'

const ENTRIES = [
  { id: 'calories', titleKey: 'calculators.hub.calories.title', textKey: 'calculators.hub.calories.text', Icon: Flame, tint: 'var(--tint-green)', to: '/calculators/calories' },
  { id: 'whr', titleKey: 'calculators.hub.whr.title', textKey: 'calculators.hub.whr.text', Icon: Ruler, tint: 'var(--tint-sky)', to: '/calculators/whr' },
]

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — no tab highlighted.
// Πρόοδος navigates to /progress (hub + sub-pages).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'profile.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'profile.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'profile.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'profile.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function CalculatorsHub({ onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState(null)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('calculators.hub.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('calculators.hub.title')}</h1>
      </header>

      <div style={styles.entries}>
        {ENTRIES.map(({ id, titleKey, textKey, Icon, tint, to }) => (
          <button key={id} type="button" style={styles.entryCard}
            onClick={() => navigate(to)}>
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

      <nav style={styles.bottomNav} aria-label={t('profile.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button key={id} type="button" onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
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
    boxSizing: 'border-box', color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  backButton: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  entries: { marginTop: 4, display: 'flex', flexDirection: 'column', gap: 14 },
  entryCard: {
    display: 'flex', alignItems: 'center', gap: 16, width: '100%',
    minHeight: 132, padding: '18px', boxSizing: 'border-box',
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, cursor: 'pointer', textAlign: 'start',
    color: 'var(--text)', font: 'inherit',
  },
  entryIcon: {
    flexShrink: 0, width: 64, height: 64, borderRadius: 18,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--text)',
  },
  entryText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 },
  entryTitle: { fontSize: 18, fontWeight: 600, lineHeight: 1.2 },
  entryBody: { fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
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
