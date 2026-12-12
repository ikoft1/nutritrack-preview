/**
 * WhrCalculator.jsx — goNutriTrack · WHR — Μέση / Γοφοί (Profile child)
 *
 * In-app version of the site's WHR calculator, in the new app
 * look. Real working math, local state only — no network,
 * nothing saved to the profile. The public SEO pages
 * (public/whr*.html) are NOT restyled here; only their
 * formula and wording are reused.
 *
 * Math (verified against production public/whr.html and
 * src/pages/MeasurementsPage.jsx — same WHO thresholds):
 *   WHR = waist / hip, shown to 2 decimals.
 *   Men: low < 0.90, moderate 0.90–0.99, high >= 1.00.
 *   Women: low < 0.80, moderate 0.80–0.84, high >= 0.85.
 *   Category is computed from the raw ratio (production
 *   behaviour — a raw 0.8989 shows as 0.90 but is still low).
 *   Sanity check (production): waist > hip x 1.3 shows the
 *   "check your measurements" error instead of a result.
 *   Scale marker (production mapping): scaleMin = low - 0.20,
 *   scaleMax = high + 0.15, position clamped to 0–100%.
 *
 * Prefill: waist 88 / hip 102, sex male — production's own
 * placeholder example values. They are marked with the
 * Παράδειγμα pill (same pattern as the Recipe screen) and
 * the pill disappears as soon as any value is edited: there
 * is no real measurement data for WHR in the preview, so
 * example values must never pass as the user's own.
 *
 * The category notes, the error text and the disclaimer are
 * production's exact wording (all 6 languages). The result
 * is general information, never a diagnosis — the high
 * category note says so itself.
 *
 * Units: the state stays metric (cm) — imperial (inches) is
 * display-only, via ../lib/units. The ratio itself is
 * unit-free. Steps: 0.5 cm / 0.5 in; range 40–200 cm
 * (production's ranges).
 *
 * Optional measurements (user's call 2026-12-11): chest, arm
 * and thigh — blank by default, local state only, nothing
 * saved anywhere (the preview has no backend). They are
 * recorded measurements only and never change the WHR result.
 * BMI is deliberately NOT here: it belongs in the future
 * Weight screen, not in the WHR calculator.
 *
 * Typed inputs keep a per-field draft while focused: the input
 * shows the typed text verbatim and the number is rounded and
 * clamped only on blur. (Formatting the value on every
 * keystroke corrupted typing — "105" became "1,1", then
 * clamped to "10,0" on blur. Fixed 2026-12-11.)
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * New strings via t('calculators.whr.*'); sex labels from
 * personalInfo.fields.*; the example pill from recipe.example;
 * nav labels from profile.nav.*; the InfoNote trigger word
 * and close label from chef.disclaimerNote / chef.disclaimer.close.
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import {
  Home, BarChart3, ChefHat, Plus, Dumbbell,
  ChevronLeft, ChevronRight,
  Minus, Plus as PlusIcon, Info, AlertTriangle,
} from 'lucide-react'
import { t } from '../i18n'
import InfoNote from '../components/InfoNote'
import { cmToInches, inchesToCm, round1 } from '../lib/units'

const EXAMPLE = { sex: 'male', waist: 88, hip: 102 }

// WHO thresholds, same as production (whr.html, MeasurementsPage).
const THRESHOLDS = {
  male: { low: 0.90, high: 1.00 },
  female: { low: 0.80, high: 0.85 },
}

const SEX_OPTIONS = [
  { id: 'male', labelKey: 'personalInfo.fields.sexMale' },
  { id: 'female', labelKey: 'personalInfo.fields.sexFemale' },
]

const MIN_CM = 40
const MAX_CM = 200
const STEP_CM = 0.5
const STEP_IN = 0.5
const OPT_MIN_CM = 10
const OPT_MAX_CM = 200

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — no tab highlighted.
// Πρόοδος navigates to /progress (hub + sub-pages).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'profile.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'profile.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'profile.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'profile.nav.chef', Icon: ChefHat, to: '/chef' },
]

function categoryFor(whr, sex) {
  const { low, high } = THRESHOLDS[sex]
  if (whr < low) return 'low'
  if (whr < high) return 'mod'
  return 'high'
}

// Parse typed text leniently: digits with an optional single
// decimal separator (',' or '.'). Returns null when the text
// holds no number yet (empty, or a lone separator).
function parseTypedNumber(text) {
  const cleaned = String(text).trim().replace(',', '.')
  if (cleaned === '' || cleaned === '.') return null
  if (!/^\d*\.?\d*$/.test(cleaned)) return null
  const n = parseFloat(cleaned)
  return Number.isNaN(n) ? null : n
}

// Plain editable text for a metric value: "88,5", not "88,5 cm".
const plainMetric = (value) => (value === null ? '' : String(value).replace('.', ','))
// Plain editable text for an imperial value in inches: "34,6".
const plainInches = (cm) => String(round1(cmToInches(cm))).replace('.', ',')

const CATEGORY_COLOR = {
  low: 'var(--success)',
  mod: 'var(--warning)',
  high: 'var(--danger)',
}

export default function WhrCalculator({ units = 'metric', onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState(null)
  const [sex, setSex] = useState(EXAMPLE.sex)
  const [waist, setWaist] = useState(EXAMPLE.waist)
  const [hip, setHip] = useState(EXAMPLE.hip)
  const [focusedField, setFocusedField] = useState(null)
  // Draft text per field while it is being typed into. See the
  // header note: the draft is what the input shows while
  // focused; the numeric state is updated live from the parse,
  // and rounded + clamped only on blur.
  const [drafts, setDrafts] = useState({})
  const draftFor = (field) => drafts[field]
  const setDraft = (field, value) => setDrafts((prev) => ({ ...prev, [field]: value }))
  const clearDraft = (field) => setDrafts((prev) => {
    const next = { ...prev }
    delete next[field]
    return next
  })
  // Optional measurements: blank by default (null = no value).
  const [chest, setChest] = useState(null)
  const [arm, setArm] = useState(null)
  const [thigh, setThigh] = useState(null)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  const isExample = sex === EXAMPLE.sex && waist === EXAMPLE.waist && hip === EXAMPLE.hip
  const tooBig = waist > hip * 1.3
  const whr = hip > 0 ? waist / hip : null
  const category = whr === null ? null : categoryFor(whr, sex)
  const { low, high } = THRESHOLDS[sex]
  const scaleMin = low - 0.20
  const scaleMax = high + 0.15
  const markerPct = whr === null
    ? 0
    : Math.min(100, Math.max(0, ((whr - scaleMin) / (scaleMax - scaleMin)) * 100))

  const fmt2 = (n) => Number(n).toLocaleString('el-GR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const fmt1 = (n) => Number(n).toLocaleString('el-GR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const displayCm = (cm) => (units === 'imperial'
    ? `${fmt1(cmToInches(cm))}"`
    : `${fmt1(cm)} cm`)

  const clamp = (cm) => Math.min(MAX_CM, Math.max(MIN_CM, cm))

  const handleFocus = (field) => {
    setFocusedField(field)
    if (field === 'waist' || field === 'hip') {
      const value = field === 'waist' ? waist : hip
      setDraft(field, units === 'imperial' ? plainInches(value) : plainMetric(value))
      return
    }
    const value = optValue(field)
    setDraft(field, value === null
      ? ''
      : (units === 'imperial' ? plainInches(value) : plainMetric(value)))
  }

  const handleStep = (field, direction) => {
    clearDraft(field)
    const current = field === 'waist' ? waist : hip
    const set = field === 'waist' ? setWaist : setHip
    const raw = units === 'imperial'
      ? round1(inchesToCm(cmToInches(current) + direction * STEP_IN))
      : round1(current + direction * STEP_CM)
    set(clamp(raw))
  }

  const handleTyped = (field, rawText) => {
    if (draftFor(field) !== undefined) setDraft(field, rawText)
    const parsed = parseTypedNumber(rawText)
    const set = field === 'waist' ? setWaist : setHip
    if (parsed === null) {
      set(0)
      return
    }
    if (units === 'imperial') {
      set(inchesToCm(parsed))
      return
    }
    set(parsed)
  }

  const handleTypedBlur = (field) => {
    setFocusedField(null)
    clearDraft(field)
    const current = field === 'waist' ? waist : hip
    const set = field === 'waist' ? setWaist : setHip
    set(clamp(round1(current)))
  }

  const optValue = (field) => (field === 'chest' ? chest : field === 'arm' ? arm : thigh)
  const optSet = (field) => (field === 'chest' ? setChest : field === 'arm' ? setArm : setThigh)

  const handleOptTyped = (field, rawText) => {
    if (draftFor(field) !== undefined) setDraft(field, rawText)
    const parsed = parseTypedNumber(rawText)
    if (parsed === null) {
      optSet(field)(null)
      return
    }
    if (units === 'imperial') {
      optSet(field)(inchesToCm(parsed))
      return
    }
    optSet(field)(parsed)
  }

  const handleOptBlur = (field) => {
    setFocusedField(null)
    clearDraft(field)
    const current = optValue(field)
    if (current === null) return
    optSet(field)(Math.min(OPT_MAX_CM, Math.max(OPT_MIN_CM, round1(current))))
  }

  const displayOptValue = (field) => {
    const draft = draftFor(field)
    if (draft !== undefined) return draft
    const value = optValue(field)
    if (value === null || value <= 0) return ''
    if (units === 'imperial') return `${fmt1(cmToInches(value))}"`
    return fmt1(value)
  }

  const displayValue = (field) => {
    const draft = draftFor(field)
    if (draft !== undefined) return draft
    const value = field === 'waist' ? waist : hip
    if (units === 'imperial') {
      return value > 0 ? `${fmt1(cmToInches(value))}"` : ''
    }
    return value > 0 ? fmt1(value) : ''
  }

  const renderStepperRow = (field, labelKey, index) => (
    <div key={field}
      style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
      <span style={styles.rowMain}>
        <span style={styles.rowName}>{t(labelKey)}</span>
      </span>
      <span style={styles.stepper}>
        <button type="button" onClick={() => handleStep(field, -1)}
          style={styles.stepButton} aria-label={`${t(labelKey)} −`}>
          <Minus size={18} strokeWidth={2.4} />
        </button>
        <span style={styles.stepValueWrap}>
          <input type="text" inputMode="decimal"
            value={displayValue(field)}
            onChange={(e) => handleTyped(field, e.target.value)}
            onFocus={() => handleFocus(field)}
            onBlur={() => handleTypedBlur(field)}
            aria-label={t(labelKey)}
            style={{
              ...styles.stepInput,
              borderColor: focusedField === field ? 'var(--green)' : 'transparent',
            }} />
          {units === 'imperial'
            ? <span style={styles.stepUnit} aria-hidden="true" />
            : <span style={styles.stepUnit}>{t('personalInfo.units.cm')}</span>}
        </span>
        <button type="button" onClick={() => handleStep(field, 1)}
          style={styles.stepButton} aria-label={`${t(labelKey)} +`}>
          <PlusIcon size={18} strokeWidth={2.4} />
        </button>
      </span>
    </div>
  )

  // Optional measurement row: label + how-to hint on the left,
  // a plain typed input on the right (no steppers — blank by
  // default, the value is recorded, nothing is computed from it).
  const renderOptRow = (field, labelKey, howKey, index) => (
    <div key={field}
      style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null), alignItems: 'flex-start' }}>
      <span style={styles.rowMain}>
        <span style={styles.rowName}>{t(labelKey)}</span>
        <span style={styles.rowHint}>{t(howKey)}</span>
      </span>
      <span style={styles.optInputWrap}>
        <input type="text" inputMode="decimal"
          value={displayOptValue(field)}
          onChange={(e) => handleOptTyped(field, e.target.value)}
          onFocus={() => handleFocus(field)}
          onBlur={() => handleOptBlur(field)}
          aria-label={t(labelKey)}
          style={{
            ...styles.optInput,
            borderColor: focusedField === field ? 'var(--green)' : 'transparent',
          }} />
        {units === 'imperial'
          ? <span style={styles.stepUnit} aria-hidden="true" />
          : <span style={styles.stepUnit}>{t('personalInfo.units.cm')}</span>}
      </span>
    </div>
  )

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('calculators.whr.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('calculators.whr.title')}</h1>
      </header>

      <div style={styles.fieldLabel}>{t('personalInfo.fields.sex')}</div>
      <div style={styles.pillRow}>
        {SEX_OPTIONS.map((option) => (
          <button key={option.id} type="button" onClick={() => setSex(option.id)}
            style={{ ...styles.pill, ...(sex === option.id ? styles.pillActive : null) }}
            aria-pressed={sex === option.id}>
            {t(option.labelKey)}
          </button>
        ))}
      </div>

      <div style={{ ...styles.card, marginTop: 14 }}>
        {renderStepperRow('waist', 'calculators.whr.waist', 0)}
        {renderStepperRow('hip', 'calculators.whr.hip', 1)}
      </div>

      <div style={styles.infoCard}>
        <Info size={18} strokeWidth={2} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 1 }} />
        <p style={styles.infoText}>
          <b>{t('calculators.whr.waist')}:</b> {t('calculators.whr.howWaist')}<br />
          <b>{t('calculators.whr.hip')}:</b> {t('calculators.whr.howHip')}
        </p>
      </div>

      {isExample ? (
        <p style={styles.examplePill}>{t('recipe.example')}</p>
      ) : null}

      {tooBig ? (
        <div style={styles.amberCard} role="alert">
          <AlertTriangle size={18} strokeWidth={2} style={{ color: 'var(--warning-text)', flexShrink: 0, marginTop: 1 }} />
          <p style={styles.amberText}>{t('calculators.whr.errorWaistTooBig')}</p>
        </div>
      ) : (
        <section style={styles.resultCard}>
          <div style={styles.eyebrow}>{t('calculators.whr.resultEyebrow')}</div>
          <div style={styles.big}>{fmt2(whr)}</div>
          <div>
            <span style={{ ...styles.catPill, background: CATEGORY_COLOR[category] }}>
              {t(`calculators.whr.cat.${category}`)}
            </span>
          </div>

          <div style={styles.scale} aria-hidden="true">
            <i style={{ ...styles.scaleSeg, background: 'var(--success)' }} />
            <i style={{ ...styles.scaleSeg, background: 'var(--warning)' }} />
            <i style={{ ...styles.scaleSeg, background: 'var(--danger)' }} />
            <span style={{ ...styles.marker, left: `${markerPct}%` }} />
          </div>
          <div style={styles.scaleLabels}>
            <span>{t('calculators.whr.scale.low')}</span>
            <span>{t('calculators.whr.scale.mod')}</span>
            <span>{t('calculators.whr.scale.high')}</span>
          </div>

          <p style={styles.note}>{t(`calculators.whr.note.${category}`)}</p>

          <div style={styles.breakdown}>
            <div style={styles.breakdownHead}>{t('calculators.whr.measurements')}</div>
            <div style={styles.breakdownRow}>
              <span>{t('calculators.whr.waist')}</span>
              <b>{displayCm(waist)}</b>
            </div>
            <div style={styles.breakdownRow}>
              <span>{t('calculators.whr.hip')}</span>
              <b>{displayCm(hip)}</b>
            </div>
            <div style={styles.breakdownRow}>
              <span>{t('calculators.whr.limits')}</span>
              <b>{t('calculators.whr.limitsValue', { low: fmt2(low), high: fmt2(high) })}</b>
            </div>
          </div>
        </section>
      )}

      <section style={{ ...styles.card, marginTop: 16 }}>
        <div style={styles.optHead}>{t('calculators.whr.opt.title')}</div>
        <p style={styles.optHint}>{t('calculators.whr.opt.hint')}</p>
        {renderOptRow('chest', 'calculators.whr.opt.chest', 'calculators.whr.opt.howChest', 0)}
        {renderOptRow('arm', 'calculators.whr.opt.arm', 'calculators.whr.opt.howArm', 1)}
        {renderOptRow('thigh', 'calculators.whr.opt.thigh', 'calculators.whr.opt.howThigh', 2)}
      </section>

      <InfoNote
        label={t('chef.disclaimerNote')}
        text={t('calculators.whr.disclaimer')}
        closeLabel={t('chef.disclaimer.close')}
      />

      <nav style={styles.bottomNav} aria-label={t('profile.nav.ariaLabel')}>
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
  fieldLabel: { fontSize: 13, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 },
  pillRow: { display: 'flex', gap: 8 },
  pill: {
    flex: 1, minHeight: 40, borderRadius: 999, cursor: 'pointer',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', font: 'inherit', fontSize: 14, fontWeight: 700,
  },
  pillActive: { background: 'var(--green)', border: '1px solid var(--green)', color: '#fff' },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden',
  },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14,
    minHeight: 52, boxSizing: 'border-box',
  },
  rowDivider: { borderTop: '1px solid var(--border-soft)' },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowHint: { fontSize: 12, color: 'var(--muted)', lineHeight: 1.4 },
  optHead: {
    padding: '14px 14px 0', fontSize: 12, fontWeight: 700, letterSpacing: '.8px',
    textTransform: 'uppercase', color: 'var(--muted)',
  },
  optHint: { margin: '6px 14px 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 },
  optInputWrap: { display: 'flex', alignItems: 'baseline', gap: 4, flexShrink: 0, width: 96 },
  optInput: {
    width: 56, boxSizing: 'border-box', padding: '6px 4px', flexShrink: 0,
    borderRadius: 8, background: 'transparent', color: 'var(--text)',
    border: '1px solid transparent',
    font: 'inherit', fontSize: 16, fontWeight: 700, textAlign: 'end',
    outline: 'none',
  },
  stepper: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, width: 200 },
  stepButton: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '2px solid var(--green)', background: 'transparent',
    color: 'var(--green)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  stepValueWrap: { display: 'flex', alignItems: 'baseline', gap: 4, flexShrink: 0, width: 96 },
  stepInput: {
    width: 56, boxSizing: 'border-box', padding: '6px 4px', flexShrink: 0,
    borderRadius: 8, background: 'transparent', color: 'var(--text)',
    border: '1px solid transparent',
    font: 'inherit', fontSize: 16, fontWeight: 700, textAlign: 'end',
    outline: 'none',
  },
  stepUnit: { fontSize: 13, color: 'var(--muted)', whiteSpace: 'nowrap', flexShrink: 0, width: 36, overflow: 'hidden' },
  infoCard: {
    display: 'flex', gap: 10, marginTop: 14, padding: 12,
    background: 'var(--tint-green)', borderRadius: 12,
  },
  infoText: { margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--text)' },
  examplePill: {
    display: 'inline-block', margin: '14px 0 0', padding: '4px 10px',
    borderRadius: 999, background: 'var(--tint-green)',
    color: 'var(--tint-green-text)', fontSize: 12, fontWeight: 700,
  },
  amberCard: {
    display: 'flex', gap: 10, marginTop: 14, padding: 12,
    background: 'var(--tint-amber)', borderRadius: 12,
  },
  amberText: { margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--text)' },
  resultCard: {
    marginTop: 16,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 18, boxSizing: 'border-box',
  },
  eyebrow: {
    fontSize: 12, fontWeight: 700, letterSpacing: '.8px',
    textTransform: 'uppercase', color: 'var(--green)', marginBottom: 6,
  },
  big: { fontSize: 46, fontWeight: 700, lineHeight: 1, color: 'var(--macro-kcal)', letterSpacing: '-1.5px' },
  catPill: {
    display: 'inline-block', marginTop: 12, padding: '6px 14px',
    borderRadius: 999, fontWeight: 700, fontSize: 15, color: '#fff',
  },
  scale: {
    display: 'flex', height: 10, borderRadius: 6, overflow: 'hidden',
    margin: '18px 0 6px', background: 'var(--border-soft)', position: 'relative',
  },
  scaleSeg: { display: 'block', height: '100%', flex: 1 },
  marker: {
    position: 'absolute', top: -4, width: 3, height: 18,
    background: 'var(--text)', borderRadius: 2, transform: 'translateX(-50%)',
  },
  scaleLabels: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: 12, color: 'var(--muted)', marginTop: 2,
  },
  note: { margin: '16px 0 0', fontSize: 14, color: 'var(--muted)', lineHeight: 1.5 },
  breakdown: {
    marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-soft)',
    fontSize: 14, color: 'var(--muted)',
  },
  breakdownHead: {
    fontSize: 12, fontWeight: 700, letterSpacing: '.8px',
    textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6,
  },
  breakdownRow: { display: 'flex', justifyContent: 'space-between', paddingBlock: 3 },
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
