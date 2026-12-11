/**
 * DataExport.jsx — goNutriTrack · Εξαγωγή δεδομένων (Profile sub-page, v1)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (navigate(-1)). PDF export is the verified format (the
 * live site has PDF export); no other format is offered because
 * none is verified as existing. The button is PRESENTATIONAL in the
 * preview — no real file is generated here.
 *
 * i18n path '../i18n' (flat preview; production uses '../../i18n').
 * All UI strings via t('dataExport.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { ChevronLeft, ChevronRight, FileText, Check, Download } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'

export default function DataExport() {
  const navigate = useNavTransition()
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('dataExport.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('dataExport.header.title')}</h1>
      </header>

      <p style={styles.intro}>{t('dataExport.intro')}</p>

      <section>
        <h2 style={styles.sectionTitle}>{t('dataExport.format.title')}</h2>
        <div style={styles.card}>
          <div style={styles.row}>
            <span style={styles.rowIcon}>
              <FileText size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('dataExport.format.pdf.title')}</span>
              <span style={styles.rowDesc}>{t('dataExport.format.pdf.desc')}</span>
            </span>
            <span style={styles.checkCircle} aria-hidden="true">
              <Check size={16} strokeWidth={2.5} />
            </span>
          </div>
        </div>
      </section>

      <button type="button" style={styles.cta}>
        <Download size={20} strokeWidth={2.2} />
        {t('dataExport.cta')}
      </button>

      <p style={styles.note}>{t('dataExport.note')}</p>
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
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden', padding: 16,
  },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 0, paddingInlineEnd: 0,
    boxSizing: 'border-box',
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowDesc: { fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
  checkCircle: {
    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--green)', color: '#fff',
  },
  cta: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
    width: '100%', minHeight: 54, marginTop: 24, cursor: 'pointer',
    border: 'none', borderRadius: 12, background: 'var(--green)', color: '#fff',
    font: 'inherit', fontSize: 16, fontWeight: 700,
  },
  note: { margin: '14px 0 0', textAlign: 'center', fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 },
}
