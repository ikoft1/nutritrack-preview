/**
 * SubPageNav.jsx — goNutriTrack · bottom nav for sub-pages
 *
 * The standard 5-item nav (Αρχική · Πρόοδος · [+] · Gym · Σεφ)
 * with NO tab highlighted — sub-pages belong to no tab. The
 * central [+] opens the add-meal sheet (same sheet as Home's
 * FAB), so it is never a dead button. Labels reuse
 * foodDetail.nav.* — no new keys.
 */
import { Home, BarChart3, Dumbbell, ChefHat, Plus } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'

const ITEMS_LEFT = [
  { id: 'home', labelKey: 'foodDetail.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'foodDetail.nav.progress', Icon: BarChart3, to: '/progress' },
]

const ITEMS_RIGHT = [
  { id: 'gym', labelKey: 'foodDetail.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'foodDetail.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function SubPageNav({ onFab }) {
  const navigate = useNavTransition()

  return (
    <nav style={styles.bottomNav} aria-label={t('foodDetail.nav.ariaLabel')}>
      {ITEMS_LEFT.map(({ id, labelKey, Icon, to }) => (
        <button key={id} type="button" onClick={() => navigate(to)} style={styles.navItem}>
          <Icon size={22} strokeWidth={2} />
          <span style={styles.navLabel}>{t(labelKey)}</span>
        </button>
      ))}
      <button type="button" style={styles.fab} aria-label={t('foodDetail.nav.addMeal')} onClick={onFab}>
        <Plus size={28} strokeWidth={2.4} color="#fff" />
      </button>
      {ITEMS_RIGHT.map(({ id, labelKey, Icon, to }) => (
        <button key={id} type="button" onClick={() => navigate(to)} style={styles.navItem}>
          <Icon size={22} strokeWidth={2} />
          <span style={styles.navLabel}>{t(labelKey)}</span>
        </button>
      ))}
    </nav>
  )
}

const styles = {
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
  navLabel: { fontSize: 11, fontWeight: 600 },
  fab: {
    width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'var(--green)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, marginTop: -22,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
}
