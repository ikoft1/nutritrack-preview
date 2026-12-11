/**
 * Help.jsx — goNutriTrack · Βοήθεια & επαφή (Profile sub-page, v2)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (navigate(-1)). Order: How it works first (new users
 * read it first), then the FAQ (state-driven, one open at a time —
 * answers reuse the verified donation model), then Contact. The
 * contact row is a mailto link to the verified address
 * info@gonutritrack.com (DATA, not an i18n key). The contact form
 * is DESIGN ONLY: fields are controlled inputs with local state,
 * the submit button sends nothing — backend wiring (Supabase) is
 * pending, and the muted hint under the button says so. No fake
 * success state, no form element that reloads the page.
 *
 * i18n path '../i18n' (flat preview; production uses '../../i18n').
 * All UI strings via t('help.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronDown, Mail, Camera, LayoutDashboard, Sparkles, Target, Syringe } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'

const CONTACT_EMAIL = 'info@gonutritrack.com'

const HOW_STEPS = [
  { id: 'log', Icon: Camera, titleKey: 'help.how.step1.title', descKey: 'help.how.step1.desc' },
  { id: 'day', Icon: LayoutDashboard, titleKey: 'help.how.step2.title', descKey: 'help.how.step2.desc' },
  { id: 'credits', Icon: Sparkles, titleKey: 'help.how.step3.title', descKey: 'help.how.step3.desc' },
  { id: 'goals', Icon: Target, titleKey: 'help.how.step4.title', descKey: 'help.how.step4.desc' },
  { id: 'glp1', Icon: Syringe, titleKey: 'help.how.step5.title', descKey: 'help.how.step5.desc' },
]

const FAQ_ITEMS = [
  { id: 'free', qKey: 'help.faq.q1', aKey: 'help.faq.a1' },
  { id: 'five', qKey: 'help.faq.q2', aKey: 'help.faq.a2' },
  { id: 'supporter', qKey: 'help.faq.q3', aKey: 'help.faq.a3' },
  { id: 'after', qKey: 'help.faq.q4', aKey: 'help.faq.a4' },
]

export default function Help() {
  const navigate = useNavTransition()
  const [openFaq, setOpenFaq] = useState(null)
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formMessage, setFormMessage] = useState('')

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('help.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('help.header.title')}</h1>
      </header>

      <section>
        <h2 style={styles.sectionTitle}>{t('help.how.title')}</h2>
        <div style={styles.card}>
          {HOW_STEPS.map(({ id, Icon, titleKey, descKey }, index) => (
            <div key={id} style={index === 0 ? styles.step : { ...styles.step, borderTop: '1px solid var(--border-soft)' }}>
              <span style={styles.stepNumber}>{index + 1}</span>
              <span style={styles.stepMain}>
                <span style={styles.stepTitleRow}>
                  <Icon size={17} strokeWidth={2} style={{ color: 'var(--green)', flexShrink: 0 }} />
                  <span style={styles.stepTitle}>{t(titleKey)}</span>
                </span>
                <span style={styles.stepDesc}>{t(descKey)}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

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
          <a href={'mailto:' + CONTACT_EMAIL} style={styles.rowLink}>
            <span style={styles.rowIcon}>
              <Mail size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('help.contact.label')}</span>
              <span style={styles.rowValue}>{CONTACT_EMAIL}</span>
            </span>
            <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </a>
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('help.form.title')}</h2>
        <div style={styles.card}>
          <label style={styles.fieldLabel} htmlFor="help-form-name">{t('help.form.name.label')}</label>
          <input
            id="help-form-name"
            type="text"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder={t('help.form.name.placeholder')}
            style={styles.input}
          />
          <label style={styles.fieldLabel} htmlFor="help-form-email">{t('help.form.email.label')}</label>
          <input
            id="help-form-email"
            type="email"
            value={formEmail}
            onChange={(e) => setFormEmail(e.target.value)}
            placeholder={t('help.form.email.placeholder')}
            style={styles.input}
          />
          <label style={styles.fieldLabel} htmlFor="help-form-message">{t('help.form.message.label')}</label>
          <textarea
            id="help-form-message"
            value={formMessage}
            onChange={(e) => setFormMessage(e.target.value)}
            placeholder={t('help.form.message.placeholder')}
            rows={4}
            style={styles.textarea}
          />
          {/*
            Preview only: this button sends nothing. Backend wiring
            (Supabase) is pending — the muted hint below says so.
            No success message is shown, so nothing is faked.
          */}
          <button type="button" style={styles.submitButton}>
            {t('help.form.submit')}
          </button>
          <p style={styles.formHint}>{t('help.form.hint')}</p>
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
  step: {
    display: 'flex', alignItems: 'flex-start', gap: 12,
    paddingBlock: 12, boxSizing: 'border-box',
  },
  stepNumber: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)', fontSize: 16, fontWeight: 800,
  },
  stepMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0, paddingTop: 1 },
  stepTitleRow: { display: 'flex', alignItems: 'center', gap: 7 },
  stepTitle: { fontSize: 15, fontWeight: 700, lineHeight: 1.3 },
  stepDesc: { fontSize: 14, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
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
  fieldLabel: { display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6, marginTop: 12 },
  input: {
    width: '100%', boxSizing: 'border-box', height: 48, padding: '0 14px',
    borderRadius: 12, border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', font: 'inherit', fontSize: 16, outline: 'none',
  },
  textarea: {
    width: '100%', boxSizing: 'border-box', minHeight: 110, padding: '12px 14px',
    borderRadius: 12, border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', font: 'inherit', fontSize: 16, outline: 'none', resize: 'vertical',
  },
  submitButton: {
    width: '100%', minHeight: 54, marginTop: 16, borderRadius: 12, border: 'none',
    background: 'var(--green)', color: '#fff', font: 'inherit',
    fontSize: 16, fontWeight: 800, cursor: 'pointer',
  },
  formHint: { margin: '10px 0 0', fontSize: 13, fontWeight: 500, color: 'var(--muted)', textAlign: 'center', lineHeight: 1.5 },
}
