/**
 * Help.jsx — goNutriTrack · Βοήθεια & επαφή (Profile sub-page, v1)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (window.history.back()). FAQ is state-driven (one open at a time),
 * same pattern as the AI Credits FAQ; answers reuse the verified
 * donation model. The contact row is PRESENTATIONAL: no contact
 * email has been verified, so no address appears anywhere.
 *
 * i18n path '../i18n' (flat preview; production uses '../../i18n').
 * All UI strings via t('help.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, Mail } from 'lucide-react'
import { t } from '../i18n'

const FAQ_ITEMS = [
  { id: 'free', qKey: 'help.faq.q1', aKey: 'help.faq.a1' },
  { id: 'five', qKey: 'help.faq.q2', aKey: 'help.faq.a2' },
  { id: 'supporter', qKey: 'help.faq.q3', aKey: 'help.faq.a3' },
  { id: 'after', qKey: 'help.faq.q4', aKey: 'help.faq.a4' },
]

export default function Help() {
  const [openFaq, setOpenFaq] = useState(null)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} aria-label={t('help.header.back')}
          onClick={() => window.history.back()}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('help.header.title')}</h1>
      </header>

      <section>
        <h2 style={styles.sectionTitle}>{t('help.faq.title')}</h2>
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
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('help.contact.title')}</h2>
        <div style={styles.card}>
          <div style={styles.row}>
            <span style={styles.rowIcon}>
              <Mail size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('help.contact.label')}</span>
            </span>
            <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </div>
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
    background: 'linear-gradient(180deg, #e7f2ea 0, #ffffff 160px)',
  },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  backButton: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: '#fff',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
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
    background: '#dff2e6', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  faq: { display: 'flex', flexDirection: 'column', gap: 10 },
  faqItem: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden', paddingInline: 16,
  },
  faqQuestion: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    width: '100%', paddingBlock: 14, paddingInline: 0,
    border: 'none', background: 'transparent', cursor: 'pointer',
    textAlign: 'start', color: 'var(--text)', font: 'inherit',
    fontSize: 15, fontWeight: 700,
  },
  faqAnswer: { margin: '0 0 14px', fontSize: 14, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.55 },
}
