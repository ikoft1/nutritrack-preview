/**
 * AiCredits.jsx — goNutriTrack · AI Credits (v1)
 *
 * Ported from the HTML mockup (ai-credits-donation-page): header,
 * balance (108 credits, 72%), usage this month (28/9/5, total 42),
 * tier cards, FAQ, bottom nav (Profile active).
 *
 * NEW three-tier donation model (decided 2026-12-10, replaces the old
 * single-25-euro layout): Free 10 credits to try (current pack, always
 * visible), 5 euro one-off pack of 100 credits valid 12 months, 25 euro
 * supporter tier 150 credits/month for 12 months (1,800 total, best
 * value). Every card states concretely what the user gets (credits,
 * validity, AI features: photo recognition, meal plans, recipe
 * analysis) — not just "support the app".
 *
 * Tier CTAs navigate to /donate/pack5 and /donate/supporter25 (the
 * tier-aware React donation checkout).
 * Balance and usage numbers are DATA (not i18n keys).
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb, --macro-fiber: #27500A,
 *   --card-bg: var(--surface-soft), --muted: var(--text-soft), --border-soft.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('aiCredits.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import {
  Home, BarChart3, ChefHat, Plus, Dumbbell,
  ChevronLeft, ChevronRight, ChevronDown, Check,
  Sparkles, Camera, CalendarDays, BookOpen, ShieldCheck, Zap,
} from 'lucide-react'
import { t } from '../i18n'

const CREDITS_TOTAL = 150

const USAGE_ROWS = [
  { id: 'photos', value: 28, Icon: Camera },
  { id: 'plans', value: 9, Icon: CalendarDays },
  { id: 'recipes', value: 5, Icon: BookOpen },
]
const USAGE_TOTAL = 42

const FEATURE_KEYS = [
  'aiCredits.tiers.features.photo',
  'aiCredits.tiers.features.plans',
  'aiCredits.tiers.features.recipes',
]

const TRUST_KEYS = [
  'aiCredits.tiers.supporter.noSubscription',
  'aiCredits.tiers.supporter.noRenewal',
  'aiCredits.tiers.supporter.freeForever',
]

const FAQ_ITEMS = [
  { id: 'credit', qKey: 'aiCredits.faq.q1', aKey: 'aiCredits.faq.a1' },
  { id: 'free', qKey: 'aiCredits.faq.q2', aKey: 'aiCredits.faq.a2' },
  { id: 'five', qKey: 'aiCredits.faq.q3', aKey: 'aiCredits.faq.a3' },
  { id: 'after', qKey: 'aiCredits.faq.q4', aKey: 'aiCredits.faq.a4' },
]

const NAV_ITEMS = [
  { id: 'home', labelKey: 'aiCredits.nav.home', Icon: Home },
  { id: 'progress', labelKey: 'aiCredits.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'aiCredits.nav.gym', Icon: Dumbbell },
  { id: 'chef', labelKey: 'aiCredits.nav.chef', Icon: ChefHat },
]

export default function AiCredits({ aiCredits = 108, onOpenQuickMenu }) {
  const [activeTab, setActiveTab] = useState(null)
  const [openFaq, setOpenFaq] = useState(null)
  const navigate = useNavTransition()

  // Balance comes from App (shared with MealPlan and
  // FridgeScan) — default 108 of 150, the preview's
  // canonical DATA. Percent is computed, not hardcoded.
  const CREDITS_PERCENT = Math.round((aiCredits / CREDITS_TOTAL) * 100)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  const renderFeatureList = (keys, dark) => (
    <ul style={styles.featureList}>
      {keys.map((key) => (
        <li key={key} style={styles.featureItem}>
          <span style={dark ? styles.checkCircleDark : styles.checkCircle}>
            <Check size={13} strokeWidth={2.5} />
          </span>
          <span style={dark ? styles.featureTextDark : styles.featureText}>{t(key)}</span>
        </li>
      ))}
    </ul>
  )

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('aiCredits.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <div>
          <h1 style={styles.title}>{t('aiCredits.header.title')}</h1>
          <p style={styles.subtitle}>{t('aiCredits.header.subtitle')}</p>
        </div>
      </header>

      <section style={styles.balanceCard} aria-label={t('aiCredits.balance.label')}>
        <div style={styles.balanceTop}>
          <span style={styles.balanceIcon}>
            <Sparkles size={26} strokeWidth={2} />
          </span>
          <div>
            <div style={styles.balanceNumber}>{aiCredits.toLocaleString('el-GR')}</div>
            <div style={styles.balanceLabel}>{t('aiCredits.balance.label')}</div>
          </div>
        </div>
        <div
          style={styles.progress}
          role="img"
          aria-label={t('aiCredits.balance.progressAria', { remaining: aiCredits, total: CREDITS_TOTAL, percent: CREDITS_PERCENT })}
        >
          <span style={{ ...styles.progressFill, width: `${CREDITS_PERCENT}%` }} />
        </div>
        <p style={styles.balanceNote}>{t('aiCredits.balance.renewal')}</p>
      </section>

      <h2 style={styles.sectionTitle}>{t('aiCredits.usage.title')}</h2>
      <section style={styles.usageCard} aria-label={t('aiCredits.usage.title')}>
        {USAGE_ROWS.map(({ id, value, Icon }, index) => (
          <div key={id} style={{ ...styles.usageRow, ...(index > 0 ? styles.rowDivider : null) }}>
            <span style={styles.usageIcon}>
              <Icon size={19} strokeWidth={2} />
            </span>
            <span style={styles.usageName}>{t(`aiCredits.usage.${id}`)}</span>
            <span style={styles.usageValue}>{t('aiCredits.usage.value', { n: value })}</span>
          </div>
        ))}
        <div style={{ ...styles.usageRow, ...styles.rowDivider }}>
          <span style={{ ...styles.usageName, ...styles.usageTotalName }}>{t('aiCredits.usage.total')}</span>
          <span style={{ ...styles.usageValue, ...styles.usageTotalValue }}>{t('aiCredits.usage.value', { n: USAGE_TOTAL })}</span>
        </div>
      </section>

      <h2 style={styles.sectionTitle}>{t('aiCredits.tiers.title')}</h2>

      <section style={styles.tierCard} aria-label={t('aiCredits.tiers.free.title')}>
        <div style={styles.tierHead}>
          <span style={styles.tierIcon}>
            <ShieldCheck size={22} strokeWidth={2} />
          </span>
          <span style={styles.tierTitle}>{t('aiCredits.tiers.free.title')}</span>
          <span style={styles.currentPill}>{t('aiCredits.tiers.free.current')}</span>
        </div>
        <p style={styles.tierCredits}>{t('aiCredits.tiers.free.credits')}</p>
        {renderFeatureList(FEATURE_KEYS, false)}
        <p style={styles.tierNote}>{t('aiCredits.tiers.free.note')}</p>
      </section>

      <section style={styles.tierCard} aria-label={t('aiCredits.tiers.paid.title', { amount: 5 })}>
        <div style={styles.tierHead}>
          <span style={styles.tierIcon}>
            <Zap size={22} strokeWidth={2} />
          </span>
          <span style={styles.tierTitle}>{t('aiCredits.tiers.paid.title', { amount: 5 })}</span>
        </div>
        <p style={styles.tierCredits}>{t('aiCredits.tiers.five.credits')}</p>
        <p style={styles.tierValidity}>{t('aiCredits.tiers.five.validity')}</p>
        {renderFeatureList(FEATURE_KEYS, false)}
        <p style={styles.tierNote}>{t('aiCredits.tiers.five.note')}</p>
        <button type="button" style={styles.ctaGreen} onClick={() => navigate('/donate/pack5')}>
          {t('aiCredits.tiers.cta', { amount: 5 })}
        </button>
      </section>

      <section style={styles.supporterCard} aria-label={t('aiCredits.tiers.paid.title', { amount: 25 })}>
        <div style={styles.supporterHead}>
          <span style={styles.supporterTitle}>{t('aiCredits.tiers.paid.title', { amount: 25 })}</span>
          <span style={styles.bestValueBadge}>{t('aiCredits.tiers.supporter.badge')}</span>
        </div>
        <p style={styles.supporterCredits}>{t('aiCredits.tiers.supporter.credits')}</p>
        <p style={styles.supporterTotal}>{t('aiCredits.tiers.supporter.total')}</p>
        {renderFeatureList(FEATURE_KEYS, true)}
        {renderFeatureList(TRUST_KEYS, true)}
        <button type="button" style={styles.ctaWhite} onClick={() => navigate('/donate/supporter25')}>
          {t('aiCredits.tiers.cta', { amount: 25 })}
        </button>
      </section>

      <div style={styles.faq}>
        {FAQ_ITEMS.map(({ id, qKey, aKey }) => {
          const open = openFaq === id
          return (
            <div key={id} style={styles.faqItem}>
              <button
                type="button"
                onClick={() => setOpenFaq(open ? null : id)}
                aria-expanded={open}
                style={styles.faqQuestion}
              >
                <span>{t(qKey)}</span>
                <ChevronDown
                  size={18}
                  strokeWidth={2}
                  style={{ color: 'var(--muted)', flexShrink: 0, transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
                />
              </button>
              {open ? <p style={styles.faqAnswer}>{t(aKey)}</p> : null}
            </div>
          )
        })}
      </div>

      <nav style={styles.bottomNav} aria-label={t('aiCredits.nav.ariaLabel')}>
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
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  backButton: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  subtitle: { margin: '3px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' },
  balanceCard: {
    marginTop: 18, padding: 18,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)', borderRadius: 12,
  },
  balanceTop: { display: 'flex', alignItems: 'center', gap: 14 },
  balanceIcon: {
    width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  balanceNumber: { fontSize: 44, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.03em' },
  balanceLabel: { marginTop: 4, fontSize: 13.5, fontWeight: 600, color: 'var(--muted)', lineHeight: 1.3 },
  progress: { marginTop: 16, height: 10, borderRadius: 999, background: 'var(--border-soft)', overflow: 'hidden' },
  progressFill: { display: 'block', height: '100%', borderRadius: 999, background: 'var(--green)' },
  balanceNote: { margin: '10px 0 0', fontSize: 12.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  sectionTitle: { margin: '22px 0 10px', fontSize: 16, fontWeight: 700 },
  usageCard: {
    padding: '6px 16px',
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)', borderRadius: 12,
  },
  usageRow: { display: 'flex', alignItems: 'center', gap: 12, paddingBlock: 12 },
  rowDivider: { borderTop: '1px solid var(--border-soft)' },
  usageIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  usageName: { flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 600, lineHeight: 1.3 },
  usageValue: { flexShrink: 0, fontSize: 14.5, fontWeight: 700 },
  usageTotalName: { fontSize: 15, fontWeight: 800 },
  usageTotalValue: { fontSize: 15, fontWeight: 800, color: 'var(--green)' },
  tierCard: {
    marginTop: 14, padding: 16,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)', borderRadius: 12,
  },
  tierHead: { display: 'flex', alignItems: 'center', gap: 12 },
  tierIcon: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  tierTitle: { flex: 1, fontSize: 16, fontWeight: 800, lineHeight: 1.25 },
  currentPill: {
    background: 'var(--tint-green)', color: 'var(--tint-green-text)', borderRadius: 999,
    padding: '6px 10px', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0, lineHeight: 1,
  },
  tierCredits: { margin: '12px 0 0', fontSize: 15, fontWeight: 800 },
  tierValidity: { margin: '4px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  tierNote: { margin: '12px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  featureList: { listStyle: 'none', margin: '12px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 9 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 600, lineHeight: 1.3 },
  featureText: { color: 'var(--text)' },
  featureTextDark: { color: '#fff' },
  checkCircle: {
    width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  checkCircleDark: {
    width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'rgba(255, 255, 255, 0.22)', color: '#fff',
  },
  ctaGreen: {
    marginTop: 16, width: '100%', minHeight: 50, cursor: 'pointer',
    border: 'none', borderRadius: 12, background: 'var(--green)', color: '#fff',
    font: 'inherit', fontSize: 16, fontWeight: 800,
  },
  supporterCard: {
    marginTop: 14, padding: '20px 18px',
    background: 'var(--green)', borderRadius: 12, color: '#fff',
  },
  supporterHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  supporterTitle: { fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 },
  bestValueBadge: {
    background: '#fff', color: 'var(--green)', borderRadius: 999,
    padding: '6px 10px', fontSize: 12, fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0, lineHeight: 1,
  },
  supporterCredits: { margin: '8px 0 0', fontSize: 15, fontWeight: 800, lineHeight: 1.4 },
  supporterTotal: { margin: '4px 0 0', fontSize: 14, fontWeight: 500, color: '#e2f2e8', lineHeight: 1.55 },
  ctaWhite: {
    marginTop: 18, width: '100%', minHeight: 50, cursor: 'pointer',
    border: 'none', borderRadius: 12, background: '#fff', color: 'var(--green)',
    font: 'inherit', fontSize: 16, fontWeight: 800,
  },
  faq: { marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 },
  faqItem: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: '4px 16px',
  },
  faqQuestion: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    width: '100%', minHeight: 48, paddingBlock: 10, border: 'none', background: 'transparent',
    cursor: 'pointer', textAlign: 'start', color: 'var(--text)', font: 'inherit',
    fontSize: 15, fontWeight: 700, lineHeight: 1.3,
  },
  faqAnswer: { margin: '0 0 14px', fontSize: 14, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.55 },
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
