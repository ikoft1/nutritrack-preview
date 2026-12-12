/**
 * ProgressNav.jsx — goNutriTrack · shared bottom nav for Progress
 *
 * The same nav on all five Progress screens (hub + 4 sub-pages):
 * Σήμερα · Πρόοδος · [+] · Gym · Σεφ, Πρόοδος active. One copy
 * instead of the same NAV_ITEMS + markup + styles pasted into
 * every screen. The nav owns its active tab (always Πρόοδος
 * here — every item navigates, none is presentational).
 */
import { useState } from 'react'
import {
  Home, BarChart3, Plus, Dumbbell, ChefHat,
} from 'lucide-react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'

const NAV_ITEMS = [
  { id: 'home', labelKey: 'progress.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'progress.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'progress.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'progress.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function ProgressNav({ onFab }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState('progress')

  return (
    <nav style={styles.bottomNav} aria-label={t('progress.nav.ariaLabel')}>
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
      <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onFab && onFab()}>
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
  )
}

const styles = {
  bottomNav: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 0, width: '100%', maxWidth: 430, boxSizing: 'border-box',
    display: 'grid', gridTemplateColumns: '1fr 1fr auto 1fr 1fr', alignItems: 'end', justifyItems: 'center',
    padding: '8px 8px 14px', background: 'var(--surface)',
    borderTop: '1px solid var(--border-soft)',
  },
  navItem: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
    background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px',
    color: 'var(--text-soft)', fontSize: 11,
  },
  navItemActive: { color: 'var(--green)' },
  navLabel: { fontSize: 11, lineHeight: 1 },
  fab: {
    width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--green)', border: 'none', cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)', marginBottom: 2,
  },
}
