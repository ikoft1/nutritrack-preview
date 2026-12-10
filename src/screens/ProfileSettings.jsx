/**
 * ProfileSettings.jsx — goNutriTrack · Προφίλ & Ρυθμίσεις
 *
 * Muse-generated for the preview sandbox.
 * i18n path '../i18n' (flat preview layout).
 * For production port, adjust to '../../i18n' when placed in
 * src/features/profile/ProfileSettings.jsx.
 */
import { useState } from 'react'
import {
  Home, BarChart3, Plus, UtensilsCrossed, User,
  ChevronRight, ChevronLeft,
  Scale, Flame, Beef, Syringe,
  Globe, Ruler, Bell, Sparkles, Shield, HelpCircle,
} from 'lucide-react'
import { t } from '../i18n'

// User identity is DATA (from the account), not UI copy — stays out of i18n.
const USER = { name: 'Γιάννης', email: 'ikoft4@gmail.com', initial: 'Γ' }
const MEMBER_SINCE = 'Μάιο 2026'
const MEMBER_DAYS = 198
const CREDITS_REMAINING = 108
const NEXT_DOSE_TIME = '09:00'
const APP_VERSION = '1.7.0'

const GOALS = [
  { id: 'weightTarget', labelKey: 'profile.goals.weightTarget', value: 'Απώλεια · 90 kg', Icon: Scale },
  { id: 'calories', labelKey: 'profile.goals.caloriesPerDay', value: '2.370 kcal', Icon: Flame },
  { id: 'protein', labelKey: 'profile.goals.proteinPerDay', value: '144 g', Icon: Beef },
  { id: 'currentWeight', labelKey: 'profile.goals.currentWeight', value: '99,1 kg', Icon: Scale },
]

const SETTINGS = [
  { id: 'language', labelKey: 'profile.settings.language', valueKey: 'profile.settings.languageValue', Icon: Globe },
  { id: 'units', labelKey: 'profile.settings.units', valueKey: 'profile.settings.unitsValue', Icon: Ruler },
  { id: 'notifications', labelKey: 'profile.settings.notifications', valueKey: 'profile.settings.notificationsValue', Icon: Bell },
  { id: 'credits', labelKey: 'profile.settings.aiCredits', pill: true, Icon: Sparkles },
  { id: 'privacy', labelKey: 'profile.settings.privacy', Icon: Shield },
  { id: 'support', labelKey: 'profile.settings.support', Icon: HelpCircle },
]

const NAV_ITEMS = [
  { id: 'home', labelKey: 'profile.nav.home', Icon: Home },
  { id: 'stats', labelKey: 'profile.nav.stats', Icon: BarChart3 },
  { id: 'meals', labelKey: 'profile.nav.meals', Icon: UtensilsCrossed },
  { id: 'profile', labelKey: 'profile.nav.profile', Icon: User },
]

// Toggle switch: 50×30 pill, green when on. Knob via CSS logical props for RTL.
function ToggleSwitch({ checked, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      style={{
        ...styles.toggle,
        background: checked ? 'var(--green)' : '#d2d2cb',
      }}
    >
      <span
        style={{
          ...styles.toggleKnob,
          ...(checked ? { insetInlineEnd: 3 } : { insetInlineStart: 3 }),
        }}
      />
    </button>
  )
}

export default function ProfileSettings() {
  const [glp1Enabled, setGlp1Enabled] = useState(true)
  const [activeTab, setActiveTab] = useState('profile')

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const renderRowContent = ({ labelKey, valueKey, pill, Icon }) => (
    <>
      <span style={styles.rowIcon}>
        <Icon size={19} strokeWidth={2} />
      </span>
      <span style={styles.rowMain}>
        <span style={styles.rowName}>{t(labelKey)}</span>
      </span>
      {pill ? (
        <span style={styles.pill}>
          {t('profile.settings.creditsRemaining', { credits: CREDITS_REMAINING })}
        </span>
      ) : valueKey ? (
        <span style={styles.rowValue}>{t(valueKey)}</span>
      ) : null}
      <ForwardChevron size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
    </>
  )

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <h1 style={styles.title}>{t('profile.header.title')}</h1>
      </header>

      <button type="button" style={styles.userCard} aria-label={t('profile.user.openProfile')}>
        <span style={styles.avatar} aria-hidden="true">{USER.initial}</span>
        <span style={styles.userMain}>
          <span style={styles.userName}>{USER.name}</span>
          <span style={styles.userEmail}>{USER.email}</span>
        </span>
        <ForwardChevron size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
      </button>
      <p style={styles.memberLine}>
        {t('profile.memberSince', { since: MEMBER_SINCE, days: MEMBER_DAYS })}
      </p>

      <section>
        <h2 style={styles.sectionTitle}>{t('profile.goals.title')}</h2>
        <div style={styles.card}>
          {GOALS.map(({ id, labelKey, value, Icon }, index) => (
            <button key={id} type="button"
              style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
              <span style={styles.rowIcon}>
                <Icon size={19} strokeWidth={2} />
              </span>
              <span style={styles.rowMain}>
                <span style={styles.rowName}>{t(labelKey)}</span>
              </span>
              <span style={styles.rowValue}>{value}</span>
              <ForwardChevron size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('profile.glp1.title')}</h2>
        <div style={styles.card}>
          <div style={{ ...styles.row, cursor: 'default' }}>
            <span style={styles.rowIcon}>
              <Syringe size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('profile.glp1.label')}</span>
              <span style={styles.rowSub}>{t('profile.glp1.description')}</span>
            </span>
            <ToggleSwitch
              checked={glp1Enabled}
              onToggle={() => setGlp1Enabled((prev) => !prev)}
              label={t('profile.glp1.toggleLabel')}
            />
          </div>
          <p style={styles.doseLine}>
            {t('profile.glp1.nextDoseLabel')}{' '}
            <strong style={styles.doseStrong}>
              {t('profile.glp1.nextDoseDay')} {NEXT_DOSE_TIME}
            </strong>
          </p>
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('profile.settings.title')}</h2>
        <div style={styles.card}>
          {SETTINGS.map((setting, index) => (
            <button key={setting.id} type="button"
              style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
              {renderRowContent(setting)}
            </button>
          ))}
        </div>
      </section>

      <button type="button" style={styles.logout}>{t('profile.logout')}</button>
      <p style={styles.version}>{t('profile.version', { version: APP_VERSION })}</p>

      <nav style={styles.bottomNav} aria-label={t('profile.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon }) => (
          <button key={id} type="button" onClick={() => setActiveTab(id)}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
        <button type="button" style={styles.fab} aria-label={t('profile.nav.addMeal')}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>
        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon }) => (
          <button key={id} type="button" onClick={() => setActiveTab(id)}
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
    background: 'linear-gradient(180deg, #e7f2ea 0, #ffffff 160px)',
  },
  header: { marginBottom: 16 },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  userCard: {
    display: 'flex', alignItems: 'center', gap: 14, width: '100%',
    padding: 14, borderRadius: 12, cursor: 'pointer', textAlign: 'start',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', font: 'inherit',
  },
  avatar: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--green)', color: '#fff', fontSize: 18, fontWeight: 700,
  },
  userMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  userName: { fontSize: 17, fontWeight: 700 },
  userEmail: { fontSize: 14, color: 'var(--muted)', overflowWrap: 'anywhere' },
  memberLine: { margin: '10px 0 0', fontSize: 13, color: 'var(--muted)' },
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden',
  },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14,
    minHeight: 52, boxSizing: 'border-box',
    border: 'none', background: 'transparent', cursor: 'pointer',
    textAlign: 'start', color: 'var(--text)', font: 'inherit',
  },
  rowDivider: { borderTop: '1px solid var(--border-soft)' },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#dff2e6', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowSub: { fontSize: 12, color: 'var(--muted)', lineHeight: 1.35 },
  rowValue: {
    fontSize: 14, fontWeight: 600, color: 'var(--muted)',
    whiteSpace: 'nowrap', flexShrink: 0,
  },
  pill: {
    background: '#dff2e6', color: '#116644', borderRadius: 999,
    padding: '6px 10px', fontSize: 12, fontWeight: 700,
    whiteSpace: 'nowrap', flexShrink: 0, lineHeight: 1,
  },
  toggle: {
    width: 50, height: 30, borderRadius: 999, border: 'none',
    cursor: 'pointer', padding: 0, position: 'relative',
    flexShrink: 0, font: 'inherit',
  },
  toggleKnob: {
    position: 'absolute', top: 3, width: 24, height: 24,
    borderRadius: '50%', background: '#fff', display: 'block',
  },
  doseLine: {
    margin: 0, paddingBlock: 11, paddingInlineStart: 14, paddingInlineEnd: 14,
    borderTop: '1px solid var(--border-soft)',
    fontSize: 13, color: 'var(--muted)',
  },
  doseStrong: { fontWeight: 700, color: 'var(--text)' },
  logout: {
    width: '100%', minHeight: 54, marginTop: 24, cursor: 'pointer',
    border: '1px solid #dc2626', background: '#fff', color: '#dc2626',
    borderRadius: 12, font: 'inherit', fontSize: 15, fontWeight: 700,
  },
  version: {
    margin: '12px 0 0', textAlign: 'center',
    fontSize: 12, color: 'var(--muted)',
  },
  bottomNav: {
    position: 'fixed', insetInlineStart: 0, insetInlineEnd: 0,
    bottom: 0, width: '100%', maxWidth: 430, marginInlineStart: 'auto', marginInlineEnd: 'auto',
    boxSizing: 'border-box',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around',
    padding: '8px 8px 14px', background: '#fff',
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
