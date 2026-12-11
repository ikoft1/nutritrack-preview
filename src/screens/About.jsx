/**
 * About.jsx — goNutriTrack · Σχετικά (Profile sub-page, v2)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (navigate(-1)). Content uses ONLY verified facts: app
 * name goNutriTrack, version 1.7.0 (DATA), the one-line description,
 * and the 6 languages (DATA, not i18n keys). Nothing beyond the
 * verified facts. The Privacy row navigates to
 * /profile/privacy; the Terms row navigates to
 * /profile/terms.
 *
 * i18n path '../i18n' (flat preview; production uses '../../i18n').
 * All UI strings via t('about.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { useNavTransition } from '../lib/navTransition'
import { ChevronLeft, ChevronRight, Shield, FileText } from 'lucide-react'
import { t } from '../i18n'

const APP_VERSION = '1.7.0'
const LANGUAGES = ['Ελληνικά', 'English', 'Deutsch', 'Français', 'Español', 'العربية']

export default function About() {
  const navigate = useNavTransition()
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('about.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('about.header.title')}</h1>
      </header>

      <div style={styles.card}>
        <p style={styles.appName}>{t('about.app.name')}</p>
        <p style={styles.appTagline}>{t('about.app.tagline')}</p>
        <p style={styles.appVersion}>{t('about.app.version', { version: APP_VERSION })}</p>
      </div>

      <section>
        <h2 style={styles.sectionTitle}>{t('about.languages.title')}</h2>
        <div style={styles.card}>
          <div style={styles.chipRow}>
            {LANGUAGES.map((lang) => (
              <span key={lang} style={styles.chip}>{lang}</span>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div style={styles.card}>
          <button type="button" style={styles.rowButton} onClick={() => navigate('/profile/privacy')}>
            <span style={styles.rowIcon}>
              <Shield size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('about.privacy.label')}</span>
            </span>
            <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>
          <div style={styles.divider} />
          <button type="button" style={styles.rowButton} onClick={() => navigate('/profile/terms')}>
            <span style={styles.rowIcon}>
              <FileText size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('about.terms.label')}</span>
            </span>
            <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>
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
  appName: { margin: 0, fontSize: 20, fontWeight: 800 },
  appTagline: { margin: '6px 0 0', fontSize: 14, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
  appVersion: { margin: '10px 0 0', fontSize: 13, fontWeight: 600, color: 'var(--muted)' },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  chip: {
    padding: '8px 12px', borderRadius: 999, fontSize: 13, fontWeight: 700,
    border: '1px solid var(--border-soft)', background: 'var(--surface)', color: 'var(--text)',
  },
  rowButton: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 0, paddingInlineEnd: 0,
    boxSizing: 'border-box', border: 'none', background: 'transparent',
    cursor: 'pointer', textAlign: 'start', color: 'var(--text)', font: 'inherit',
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  divider: { height: 1, background: 'var(--border-soft)' },
}
