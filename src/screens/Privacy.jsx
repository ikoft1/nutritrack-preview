/**
 * Privacy.jsx — goNutriTrack · Απόρρητο (Profile sub-page, v1)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (navigate(-1)). Content uses ONLY verified claims about
 * the app: the same EU-level protection standards (GDPR Article 9
 * for health data) for every user, wherever they are; EU servers
 * (Supabase Frankfurt), no ads, no tracking cookies, data never
 * sold, never shared with advertisers, guest mode without an
 * account, one-tap account deletion.
 *
 * i18n path '../i18n' (flat preview; production uses '../../i18n').
 * All UI strings via t('privacy.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { ChevronLeft, ChevronRight, Shield, Server, MegaphoneOff, Cookie, Ban, EyeOff, Ghost, Trash2 } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'

const ROWS = [
  { id: 'gdpr', titleKey: 'privacy.rows.gdpr.title', descKey: 'privacy.rows.gdpr.desc', Icon: Shield },
  { id: 'servers', titleKey: 'privacy.rows.servers.title', descKey: 'privacy.rows.servers.desc', Icon: Server },
  { id: 'noAds', titleKey: 'privacy.rows.noAds.title', descKey: 'privacy.rows.noAds.desc', Icon: MegaphoneOff },
  { id: 'noCookies', titleKey: 'privacy.rows.noCookies.title', descKey: 'privacy.rows.noCookies.desc', Icon: Cookie },
  { id: 'noSale', titleKey: 'privacy.rows.noSale.title', descKey: 'privacy.rows.noSale.desc', Icon: Ban },
  { id: 'noAdvertisers', titleKey: 'privacy.rows.noAdvertisers.title', descKey: 'privacy.rows.noAdvertisers.desc', Icon: EyeOff },
  { id: 'guest', titleKey: 'privacy.rows.guest.title', descKey: 'privacy.rows.guest.desc', Icon: Ghost },
  { id: 'delete', titleKey: 'privacy.rows.delete.title', descKey: 'privacy.rows.delete.desc', Icon: Trash2 },
]

export default function Privacy() {
  const navigate = useNavTransition()
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('privacy.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('privacy.header.title')}</h1>
      </header>

      <p style={styles.intro}>{t('privacy.intro')}</p>

      <div style={styles.card}>
        {ROWS.map(({ id, titleKey, descKey, Icon }, index) => (
          <div key={id} style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
            <span style={styles.rowIcon}>
              <Icon size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t(titleKey)}</span>
              <span style={styles.rowDesc}>{t(descKey)}</span>
            </span>
          </div>
        ))}
      </div>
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
  intro: { margin: '0 0 16px', fontSize: 15, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden', padding: 16,
  },
  row: {
    display: 'flex', alignItems: 'flex-start', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 0, paddingInlineEnd: 0,
    boxSizing: 'border-box',
  },
  rowDivider: { borderTop: '1px solid var(--border-soft)' },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowDesc: { fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
}
