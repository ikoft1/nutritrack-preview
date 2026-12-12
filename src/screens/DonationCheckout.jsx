/**
 * DonationCheckout.jsx — goNutriTrack · Ολοκλήρωση δωρεάς (v1)
 *
 * Ported from the HTML mockup (donation-checkout-screen): header,
 * order summary, trust checks, PayPal + Buy Me a Coffee only (no
 * credit card, no card fields anywhere), CTA, padlock security note,
 * bottom nav (Profile active).
 *
 * Tier-aware: tier resolves from the route param /donate/:tier
 * ('pack5' or 'supporter25'), then the `tier` prop, then the
 * 'supporter25' default (the mockup). Supporter: 150 AI credits per
 * month for 12 months, 25 euro. Pack: 100 AI credits one-off, valid
 * 12 months, 5 euro. Amounts and credits are DATA via interpolation.
 *
 * Production rule (from the mockup): the "Ήδη σε χρήση" pill on
 * PayPal and preselecting PayPal happen ONLY if the user has
 * previously paid with PayPal. The `hasPaidWithPayPal` prop (default
 * false, first-time user) drives it: false means no pill, no
 * preselection, and the CTA stays disabled until a method is tapped.
 *
 * The CTA is PRESENTATIONAL in this preview step — no payment
 * processing; the Donation Confirmation React port comes later.
 * The free tier stays visible: a "Συνέχεια δωρεάν" link under the
 * CTA navigates back to AI Credits.
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb, --macro-fiber: #27500A,
 *   --card-bg: var(--surface-soft), --muted: var(--text-soft), --border-soft.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('donationCheckout.*').
 */
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useNavTransition } from '../lib/navTransition'
import {
  Home, BarChart3, ChefHat, Plus, Dumbbell,
  ChevronLeft, ChevronRight, Check, Lock, Coffee,
} from 'lucide-react'
import { t } from '../i18n'

const TIERS = {
  supporter25: { amount: 25 },
  pack5: { amount: 5 },
}

const PAY_METHODS = [
  { id: 'paypal', nameKey: 'donationCheckout.pay.paypal.name', descKey: 'donationCheckout.pay.paypal.desc' },
  { id: 'bmc', nameKey: 'donationCheckout.pay.bmc.name', descKey: 'donationCheckout.pay.bmc.desc' },
]

const NAV_ITEMS = [
  { id: 'home', labelKey: 'donationCheckout.nav.home', Icon: Home },
  { id: 'progress', labelKey: 'donationCheckout.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'donationCheckout.nav.gym', Icon: Dumbbell },
  { id: 'chef', labelKey: 'donationCheckout.nav.chef', Icon: ChefHat },
]

export default function DonationCheckout({ tier: tierProp, hasPaidWithPayPal = false, onOpenQuickMenu }) {
  const { tier: tierParam } = useParams()
  const navigate = useNavTransition()
  const resolvedTier = TIERS[tierParam] ? tierParam : (TIERS[tierProp] ? tierProp : 'supporter25')
  const amount = TIERS[resolvedTier].amount
  const isPack = resolvedTier === 'pack5'
  const [selectedMethod, setSelectedMethod] = useState(hasPaidWithPayPal ? 'paypal' : null)
  const [activeTab, setActiveTab] = useState(null)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  const renderPayOption = (method) => {
    const selected = selectedMethod === method.id
    return (
      <label key={method.id} style={{ ...styles.payOption, ...(selected ? styles.payOptionSelected : null) }}>
        <input
          type="radio"
          name="pay-method"
          value={method.id}
          checked={selected}
          onChange={() => setSelectedMethod(method.id)}
          style={{ ...styles.radioInput, ...(selected ? styles.radioInputChecked : null) }}
          aria-label={t(method.nameKey)}
        />
        <span style={styles.payText}>
          <span style={styles.payName}>{t(method.nameKey)}</span>
          <span style={styles.payDesc}>{t(method.descKey)}</span>
        </span>
        {method.id === 'paypal' && hasPaidWithPayPal ? (
          <span style={styles.payPill}>{t('donationCheckout.pay.paypal.usedPill')}</span>
        ) : null}
        {method.id === 'bmc' ? (
          <Coffee size={24} strokeWidth={2} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        ) : null}
      </label>
    )
  }

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('donationCheckout.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <div>
          <h1 style={styles.title}>{t('donationCheckout.header.title', { amount })}</h1>
          <p style={styles.subtitle}>
            {t(isPack ? 'donationCheckout.header.subtitle.pack' : 'donationCheckout.header.subtitle.supporter')}
          </p>
        </div>
      </header>

      <section style={styles.summary} aria-label={t('donationCheckout.summary.label')}>
        <div style={styles.summaryRow}>
          <span style={styles.summaryLabel}>
            {t(isPack ? 'donationCheckout.summary.item.pack' : 'donationCheckout.summary.item.supporter')}
          </span>
          <span style={styles.summaryValue}>{t('donationCheckout.summary.amount', { amount })}</span>
        </div>
        {isPack ? (
          <p style={styles.summaryNote}>{t('donationCheckout.summary.item.packNote')}</p>
        ) : null}
        <div style={styles.summaryRow}>
          <span style={styles.summaryLabel}>{t('donationCheckout.summary.vat')}</span>
          <span style={{ ...styles.summaryValue, ...styles.summaryNote }}>{t('donationCheckout.summary.vatNote')}</span>
        </div>
        <div style={styles.summaryDivider} />
        <div style={styles.summaryRow}>
          <span style={{ ...styles.summaryLabel, ...styles.summaryTotalLabel }}>{t('donationCheckout.summary.total')}</span>
          <span style={{ ...styles.summaryValue, ...styles.summaryTotalValue }}>{t('donationCheckout.summary.amount', { amount })}</span>
        </div>
        <div style={styles.summaryChecks}>
          <span style={styles.checkItem}>
            <Check size={16} strokeWidth={2} style={{ color: 'var(--green)', flexShrink: 0 }} />
            {t('donationCheckout.summary.noSubscription')}
          </span>
          <span style={styles.checkItem}>
            <Check size={16} strokeWidth={2} style={{ color: 'var(--green)', flexShrink: 0 }} />
            {t('donationCheckout.summary.noRenewal')}
          </span>
        </div>
      </section>

      <h2 style={styles.sectionTitle}>{t('donationCheckout.pay.title')}</h2>
      <div style={styles.payOptions} role="radiogroup" aria-label={t('donationCheckout.pay.title')}>
        {PAY_METHODS.map(renderPayOption)}
      </div>

      <button
        type="button"
        disabled={selectedMethod === null}
        style={{ ...styles.cta, ...(selectedMethod === null ? styles.ctaDisabled : null) }}
      >
        {t('donationCheckout.cta', { amount })}
      </button>

      <p style={styles.freeWrap}>
        <button type="button" onClick={() => navigate('/profile/ai-credits')} style={styles.freeLink}>
          {t('donationCheckout.freeLink')}
        </button>
      </p>

      <p style={styles.securityNote}>
        <Lock size={14} strokeWidth={2} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        <span>{t('donationCheckout.security')}</span>
      </p>

      <nav style={styles.bottomNav} aria-label={t('donationCheckout.nav.ariaLabel')}>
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
    paddingTop: 20, paddingInlineStart: 20, paddingInlineEnd: 20, paddingBottom: 110,
    boxSizing: 'border-box', color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  backButton: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0, marginTop: 2,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' },
  subtitle: { margin: '4px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' },
  summary: {
    marginTop: 20, padding: 16,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)', borderRadius: 12,
  },
  summaryRow: {
    display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
    gap: 16, paddingBlock: 4,
  },
  summaryLabel: { fontSize: 14, fontWeight: 600, lineHeight: 1.35 },
  summaryValue: { flexShrink: 0, fontSize: 14, fontWeight: 700 },
  summaryNote: { margin: '2px 0 0', fontSize: 12.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.35 },
  summaryDivider: { height: 1, background: 'var(--border-soft)', marginBlock: 10 },
  summaryTotalLabel: { fontSize: 16, fontWeight: 800 },
  summaryTotalValue: { fontSize: 16, fontWeight: 800, color: 'var(--green)' },
  summaryChecks: { marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: '8px 20px' },
  checkItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600 },
  sectionTitle: { margin: '24px 0 0', fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em' },
  payOptions: { marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 },
  payOption: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '14px 16px', minHeight: 64, boxSizing: 'border-box', cursor: 'pointer',
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)', borderRadius: 12,
  },
  payOptionSelected: { borderColor: 'var(--green)' },
  radioInput: {
    appearance: 'none', WebkitAppearance: 'none', flexShrink: 0,
    width: 22, height: 22, margin: 0, borderRadius: '50%',
    border: '2px solid var(--disabled-bg)', background: 'transparent', cursor: 'pointer',
  },
  radioInputChecked: {
    borderColor: 'var(--green)',
    background: 'radial-gradient(circle at center, var(--green) 0 6px, rgba(29,158,117,0) 7px)',
  },
  payText: { flex: 1, minWidth: 0 },
  payName: { display: 'block', fontSize: 15, fontWeight: 800, lineHeight: 1.25 },
  payDesc: { display: 'block', marginTop: 2, fontSize: 12.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.35 },
  payPill: {
    flexShrink: 0, fontSize: 11, fontWeight: 700, color: 'var(--tint-green-text)',
    background: 'var(--tint-green)', borderRadius: 999, padding: '4px 10px',
  },
  cta: {
    display: 'block', width: '100%', marginTop: 20, minHeight: 56,
    appearance: 'none', border: 'none', cursor: 'pointer', borderRadius: 12,
    background: 'var(--green)', color: '#fff', font: 'inherit',
    fontSize: 16, fontWeight: 800, letterSpacing: '-0.01em', padding: 16, textAlign: 'center',
  },
  ctaDisabled: { background: 'var(--disabled-bg)', cursor: 'not-allowed' },
  freeWrap: { margin: '14px 0 0', textAlign: 'center' },
  freeLink: {
    border: 'none', background: 'transparent', cursor: 'pointer', font: 'inherit',
    fontSize: 13, fontWeight: 500, color: 'var(--muted)', textDecoration: 'underline', padding: 0,
  },
  securityNote: {
    margin: '14px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 6, textAlign: 'center', fontSize: 12, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45,
  },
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
