/**
 * Terms.jsx — goNutriTrack · Όροι χρήσης (Profile sub-page, v1)
 *
 * Sub-page of the Profile hub, reached from the About page —
 * no bottom nav; back button returns (navigate(-1)).
 * The summary points follow ONLY the live Terms of Service at
 * gonutritrack.com/terms (last updated June 2026): free app
 * forever, not a medical service, AI results are estimates,
 * account responsibility, PayPal payments non-refundable once
 * credits are used, provided as is. No full legal text is
 * written here and nothing is invented — the full text lives
 * on the website, linked below (DATA URL, not an i18n key).
 *
 * i18n path '../i18n' (flat preview; production uses '../../i18n').
 * All UI strings via t('terms.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { ChevronLeft, ChevronRight, ExternalLink, Gift, Stethoscope, Sparkles, KeyRound, Wallet, ShieldAlert } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'

const TERMS_URL = 'https://gonutritrack.com/terms'

const POINTS = [
  { id: 'free', Icon: Gift, titleKey: 'terms.point1.title', descKey: 'terms.point1.desc' },
  { id: 'medical', Icon: Stethoscope, titleKey: 'terms.point2.title', descKey: 'terms.point2.desc' },
  { id: 'ai', Icon: Sparkles, titleKey: 'terms.point3.title', descKey: 'terms.point3.desc' },
  { id: 'account', Icon: KeyRound, titleKey: 'terms.point4.title', descKey: 'terms.point4.desc' },
  { id: 'payments', Icon: Wallet, titleKey: 'terms.point5.title', descKey: 'terms.point5.desc' },
  { id: 'asis', Icon: ShieldAlert, titleKey: 'terms.point6.title', descKey: 'terms.point6.desc' },
]

export default function Terms() {
  const navigate = useNavTransition()
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('terms.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('terms.header.title')}</h1>
      </header>

      <div style={styles.card}>
        <p style={styles.intro}>{t('terms.intro')}</p>
        <p style={styles.updated}>{t('terms.updated')}</p>
      </div>

      <section>
        <h2 style={styles.sectionTitle}>{t('terms.points.title')}</h2>
        <div style={styles.card}>
          {POINTS.map(({ id, Icon, titleKey, descKey }, index) => (
            <div key={id} style={index === 0 ? styles.point : { ...styles.point, borderTop: '1px solid var(--border-soft)' }}>
              <span style={styles.pointIcon}>
                <Icon size={19} strokeWidth={2} />
              </span>
              <span style={styles.pointMain}>
                <span style={styles.pointTitle}>{t(titleKey)}</span>
                <span style={styles.pointDesc}>{t(descKey)}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div style={styles.card}>
          <a href={TERMS_URL} target="_blank" rel="noopener noreferrer" style={styles.rowLink}>
            <span style={styles.rowIcon}>
              <ExternalLink size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('terms.fullLink.label')}</span>
              <span style={styles.rowValue}>{TERMS_URL}</span>
            </span>
            <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </a>
        </div>
      </section>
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
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden', padding: 16,
  },
  intro: { margin: 0, fontSize: 15, fontWeight: 500, color: 'var(--text)', lineHeight: 1.55 },
  updated: { margin: '10px 0 0', fontSize: 13, fontWeight: 600, color: 'var(--muted)' },
  point: {
    display: 'flex', alignItems: 'flex-start', gap: 12,
    paddingBlock: 12, boxSizing: 'border-box',
  },
  pointIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  pointMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0, paddingTop: 1 },
  pointTitle: { fontSize: 15, fontWeight: 700, lineHeight: 1.3 },
  pointDesc: { fontSize: 14, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
  rowLink: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 0, paddingInlineEnd: 0,
    boxSizing: 'border-box', textDecoration: 'none', color: 'var(--text)',
    cursor: 'pointer',
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowValue: { fontSize: 14, fontWeight: 500, color: 'var(--muted)', wordBreak: 'break-all' },
}
