/**
 * CalorieCalculator.jsx — goNutriTrack · Θερμίδες ημέρας (Profile child)
 *
 * In-app version of the site's calorie calculator, in the new app
 * look. Real working math, local state only — no network, nothing
 * saved to the profile. The public SEO pages are
 * NOT restyled here; only their formulas are reused.
 *
 * Math (verified against production src/lib/mifflin.js):
 *   BMR (Mifflin-St Jeor): men 10w + 6.25h - 5a + 5,
 *   women 10w + 6.25h - 5a - 161 (w kg, h cm, a years).
 *   TDEE = round(BMR x activity factor).
 *   Target = TDEE +/- rate x 7700 / 7 (deficit for loss,
 *   surplus for gain); rate pills 0.25 / 0.5 / 1 kg/week,
 *   hidden on Διατήρηση — the PersonalInfo pattern.
 *   Floor: 1500 kcal (men) / 1200 kcal (women), the mifflin.js
 *   rule; when the floor holds, the floored note shows INSTEAD
 *   of the rate hint (no fake deficit number).
 *   Macros (mifflin.js default branch): protein =
 *   min(round(w x 1.8), floor(target x 0.40 / 4)); fat =
 *   round(target x 0.28 / 9); carbs = remainder, min 0;
 *   fiber 38 g (men) / 25 g (women).
 *   Default profile: male, 65, 175 cm, 99.1 kg, moderate,
 *   loss 0.5 kg/week — the PREVIEW PersonalInfo defaults
 *   (his real data per the preview profile), so the results
 *   are his numbers, not an example: BMR 1765, TDEE 2735,
 *   target 2185, protein 178 g, fat 68 g, carbs 215 g.
 *
 * Deliberate differences from the SEO calculator page
 * (thermides.html): the page uses percentage goals (-10% /
 * -20% / 0 / +10%) and fat 27% and floor max(BMR, 1500/1200)
 * and age 14+; the in-app calculator uses the PersonalInfo
 * rate pills, fat 28% and floor 1500/1200 (the mifflin.js
 * app rule) and adults only (age min 18, same gate as
 * PersonalInfo — clamp + modal). The gain delta follows the
 * rate formula here, not mifflin.js's fixed +300.
 *
 * CTA "Χρήση ως στόχοι" navigates to /profile/goals-macros —
 * presentational: it does NOT write the profile. The
 * disclaimer lives behind the shared InfoNote trigger
 * (production's exact wording). No credits row anywhere.
 *
 * Typed inputs keep a per-field draft while focused: the input
 * shows the typed text verbatim and the number is normalized
 * only on blur. (Formatting the value on every keystroke
 * corrupted typing — "87,5" became "8,1", then clamped to
 * the minimum on blur. Fixed 2026-12-11.)
 *
 * Units: the state stays metric (kg, cm) — imperial (lb,
 * ft/in) is display-only, via ../lib/units (same as
 * PersonalInfo). Macro grams and kcal never convert.
 * The goal/rate rows stay in kg/week in both systems.
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * New strings via t('calculators.calories.*'); sex/age/height/
 * weight/activity labels, goal + rate pills, the rate hint and
 * the age-gate modal are reused from personalInfo.*; macro row
 * labels from goalsMacros.daily.*; nav labels from profile.nav.*.
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import {
  Home, BarChart3, ChefHat, Plus, Dumbbell,
  ChevronLeft, ChevronRight,
  Minus, Plus as PlusIcon, AlertTriangle, Check, X,
  Beef, Wheat, Droplets, Leaf,
} from 'lucide-react'
import { t } from '../i18n'
import InfoNote from '../components/InfoNote'
import {
  WEIGHT_STEP_KG, WEIGHT_STEP_LB, HEIGHT_STEP_CM, HEIGHT_STEP_INCH,
  kgToLb, lbToKg, cmToInches, inchesToCm, formatHeight, parseHeightInches,
  round1, round2,
} from '../lib/units'

const DEFAULT_INPUTS = {
  sex: 'male',
  age: 65,
  height: 175,
  weight: 99.1,
  activityLevel: 'moderate',
  goal: 'loss',
  rateKgPerWeek: 0.5,
}

const KCAL_FLOOR = { male: 1500, female: 1200 }

const SEX_OPTIONS = [
  { id: 'male', labelKey: 'personalInfo.fields.sexMale' },
  { id: 'female', labelKey: 'personalInfo.fields.sexFemale' },
]

const ACTIVITY_LEVELS = [
  { id: 'sedentary', labelKey: 'personalInfo.activity.levels.sedentary', descKey: 'personalInfo.activity.levels.sedentaryDesc', factor: 1.2 },
  { id: 'light', labelKey: 'personalInfo.activity.levels.light', descKey: 'personalInfo.activity.levels.lightDesc', factor: 1.375 },
  { id: 'moderate', labelKey: 'personalInfo.activity.levels.moderate', descKey: 'personalInfo.activity.levels.moderateDesc', factor: 1.55 },
  { id: 'active', labelKey: 'personalInfo.activity.levels.active', descKey: 'personalInfo.activity.levels.activeDesc', factor: 1.725 },
  { id: 'veryActive', labelKey: 'personalInfo.activity.levels.veryActive', descKey: 'personalInfo.activity.levels.veryActiveDesc', factor: 1.9 },
]

const GOAL_OPTIONS = [
  { id: 'loss', labelKey: 'personalInfo.goal.loss' },
  { id: 'maintain', labelKey: 'personalInfo.goal.maintain' },
  { id: 'gain', labelKey: 'personalInfo.goal.gain' },
]

const RATE_OPTIONS = [
  { id: 'slow', labelKey: 'personalInfo.goal.rateSlow', value: 0.25 },
  { id: 'moderate', labelKey: 'personalInfo.goal.rateModerate', value: 0.5 },
  { id: 'fast', labelKey: 'personalInfo.goal.rateFast', value: 1 },
]

const STEPPERS = [
  { field: 'age', labelKey: 'personalInfo.fields.age' },
  { field: 'height', labelKey: 'personalInfo.fields.height' },
  { field: 'weight', labelKey: 'personalInfo.fields.weight' },
]

// mifflin.js calcGoals, default branch — with the goal delta
// from the rate pills (PersonalInfo pattern) instead of the
// fixed loss/gain deltas in mifflin.js.
function calcGoals({ sex, age, height, weight, activityFactor, goal, rateKgPerWeek }) {
  const bmr = sex === 'male'
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161
  const tdee = Math.round(bmr * activityFactor)
  const delta = goal === 'maintain'
    ? 0
    : (goal === 'loss' ? -1 : 1) * Math.round(rateKgPerWeek * 7700 / 7)
  const rawKcal = tdee + delta
  const kcal = Math.max(KCAL_FLOOR[sex], rawKcal)
  const floored = kcal > rawKcal
  const proteinCap = Math.floor((kcal * 0.40) / 4)
  const protein = Math.min(Math.round(weight * 1.8), proteinCap)
  const fat = Math.round((kcal * 0.28) / 9)
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4))
  const fiber = sex === 'male' ? 38 : 25
  return { bmr: Math.round(bmr), tdee, kcal, floored, protein, fat, carbs, fiber }
}

function stepInfoFor(row, units) {
  if (row.field === 'age') return { step: 1, min: 18, decimal: false, unitKey: 'personalInfo.units.years' }
  if (row.field === 'height') {
    return units === 'imperial'
      ? { step: HEIGHT_STEP_INCH, min: 100, decimal: false, unitKey: null }
      : { step: HEIGHT_STEP_CM, min: 100, decimal: false, unitKey: 'personalInfo.units.cm' }
  }
  return units === 'imperial'
    ? { step: WEIGHT_STEP_LB, min: 30, decimal: true, unitKey: 'personalInfo.units.lb' }
    : { step: WEIGHT_STEP_KG, min: 30, decimal: true, unitKey: 'personalInfo.units.kg' }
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

// Plain editable text for a metric value: "99,1", not "99,1 kg".
const plainMetric = (value) => String(value).replace('.', ',')
// Plain editable text for a weight in lb: "218,5".
const plainLb = (kg) => String(round1(kgToLb(kg))).replace('.', ',')

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — no tab highlighted.
// Πρόοδος navigates to /progress (hub + sub-pages).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'profile.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'profile.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'profile.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'profile.nav.chef', Icon: ChefHat, to: '/chef' },
]

const MACRO_ROWS = [
  { id: 'protein', labelKey: 'goalsMacros.daily.protein', Icon: Beef, iconColor: 'var(--macro-protein)', kcalPerGram: 4 },
  { id: 'carbs', labelKey: 'goalsMacros.daily.carbs', Icon: Wheat, iconColor: 'var(--macro-carbs)', kcalPerGram: 4 },
  { id: 'fat', labelKey: 'goalsMacros.daily.fat', Icon: Droplets, iconColor: 'var(--macro-fat)', kcalPerGram: 9 },
  { id: 'fiber', labelKey: 'goalsMacros.daily.fiber', Icon: Leaf, iconColor: 'var(--macro-fiber)', kcalPerGram: null },
]

export default function CalorieCalculator({ units = 'metric', onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState(null)
  const [inputs, setInputs] = useState(DEFAULT_INPUTS)
  const [showAgeGate, setShowAgeGate] = useState(false)
  const [showActivitySheet, setShowActivitySheet] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  // Draft text per field while it is being typed into. See the
  // header note: the draft is what the input shows while
  // focused; the numeric state is updated live from the parse,
  // and normalized only on blur.
  const [drafts, setDrafts] = useState({})
  const draftFor = (field) => drafts[field]
  const setDraft = (field, value) => setDrafts((prev) => ({ ...prev, [field]: value }))
  const clearDraft = (field) => setDrafts((prev) => {
    const next = { ...prev }
    delete next[field]
    return next
  })

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  const activityFactor = (ACTIVITY_LEVELS.find((l) => l.id === inputs.activityLevel) || ACTIVITY_LEVELS[2]).factor
  const result = calcGoals({ ...inputs, activityFactor })

  const fmt = (n) => Number(n || 0).toLocaleString('el-GR')
  const percentFor = (grams, kcalPerGram) => {
    if (!kcalPerGram || !result.kcal) return null
    return Math.round(((grams * kcalPerGram) / result.kcal) * 100)
  }

  const update = (field, value) =>
    setInputs((prev) => ({ ...prev, [field]: value }))

  const handleFocus = (row) => {
    setFocusedField(row.field)
    const value = Number(inputs[row.field]) || 0
    if (row.field === 'height' && units === 'imperial') {
      setDraft(row.field, formatHeight(value, 'imperial'))
      return
    }
    if (row.field === 'weight' && units === 'imperial') {
      setDraft(row.field, plainLb(value))
      return
    }
    setDraft(row.field, plainMetric(value))
  }

  const handleStep = (row, direction) => {
    clearDraft(row.field)
    const info = stepInfoFor(row, units)
    const current = Number(inputs[row.field]) || 0
    let raw
    if (row.field === 'height' && units === 'imperial') {
      raw = round1(inchesToCm(cmToInches(current) + direction * info.step))
    } else if (row.field === 'weight' && units === 'imperial') {
      raw = round2(lbToKg(kgToLb(current) + direction * info.step))
    } else {
      raw = info.decimal ? round1(current + direction * info.step) : current + direction * info.step
    }
    if (raw < info.min) {
      update(row.field, info.min)
      if (row.field === 'age') setShowAgeGate(true)
      return
    }
    update(row.field, raw)
  }

  const handleTyped = (row, rawText) => {
    const info = stepInfoFor(row, units)
    if (draftFor(row.field) !== undefined) setDraft(row.field, rawText)
    if (row.field === 'height' && units === 'imperial') {
      const inches = parseHeightInches(rawText)
      if (inches === null) {
        update(row.field, 0)
        return
      }
      update(row.field, round1(inchesToCm(inches)))
      return
    }
    const parsed = parseTypedNumber(rawText)
    if (parsed === null) {
      update(row.field, 0)
      return
    }
    if (row.field === 'weight' && units === 'imperial') {
      update(row.field, round2(lbToKg(parsed)))
      return
    }
    update(row.field, info.decimal ? parsed : Math.round(parsed))
  }

  const handleTypedBlur = (row) => {
    setFocusedField(null)
    clearDraft(row.field)
    const info = stepInfoFor(row, units)
    const current = Number(inputs[row.field]) || 0
    // Weight (metric) is stored exact while typing; normalize to
    // 1 decimal on blur, like the old round-on-change behaviour.
    const normalized = row.field === 'weight' && units !== 'imperial'
      ? round1(current)
      : current
    if (normalized < info.min) {
      update(row.field, info.min)
      if (row.field === 'age') setShowAgeGate(true)
      return
    }
    if (normalized !== current) update(row.field, normalized)
  }

  const displayValue = (row) => {
    const draft = draftFor(row.field)
    if (draft !== undefined) return draft
    const value = Number(inputs[row.field]) || 0
    if (row.field === 'height' && units === 'imperial') return formatHeight(value, 'imperial')
    if (row.field === 'weight' && units === 'imperial') {
      return kgToLb(value).toLocaleString('el-GR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    }
    const info = stepInfoFor(row, units)
    return info.decimal
      ? value.toLocaleString('el-GR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
      : value.toLocaleString('el-GR')
  }

  const renderStepperRow = (row, index) => {
    const info = stepInfoFor(row, units)
    return (
    <div key={row.field}
      style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
      <span style={styles.rowMain}>
        <span style={styles.rowName}>{t(row.labelKey)}</span>
      </span>
      <span style={styles.stepper}>
        <button type="button" onClick={() => handleStep(row, -1)}
          style={styles.stepButton} aria-label={`${t(row.labelKey)} −`}>
          <Minus size={18} strokeWidth={2.4} />
        </button>
        <span style={styles.stepValueWrap}>
          <input type="text" inputMode={row.field === 'height' && units === 'imperial' ? 'text' : (info.decimal ? 'decimal' : 'numeric')}
            value={displayValue(row)}
            onChange={(e) => handleTyped(row, e.target.value)}
            onFocus={() => handleFocus(row)}
            onBlur={() => handleTypedBlur(row)}
            aria-label={t(row.labelKey)}
            style={{
              ...styles.stepInput,
              borderColor: focusedField === row.field ? 'var(--green)' : 'transparent',
            }} />
          {info.unitKey ? <span style={styles.stepUnit}>{t(info.unitKey)}</span> : <span style={styles.stepUnit} aria-hidden="true" />}
        </span>
        <button type="button" onClick={() => handleStep(row, 1)}
          style={styles.stepButton} aria-label={`${t(row.labelKey)} +`}>
          <PlusIcon size={18} strokeWidth={2.4} />
        </button>
      </span>
    </div>
    )
  }

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('calculators.calories.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('calculators.calories.title')}</h1>
      </header>

      <div style={styles.fieldLabel}>{t('personalInfo.fields.sex')}</div>
      <div style={styles.pillRow}>
        {SEX_OPTIONS.map((option) => (
          <button key={option.id} type="button" onClick={() => update('sex', option.id)}
            style={{ ...styles.pill, ...(inputs.sex === option.id ? styles.pillActive : null) }}
            aria-pressed={inputs.sex === option.id}>
            {t(option.labelKey)}
          </button>
        ))}
      </div>

      <div style={{ ...styles.card, marginTop: 14 }}>
        {STEPPERS.map((row, index) => renderStepperRow(row, index))}

        <button type="button" onClick={() => setShowActivitySheet(true)}
          style={{ ...styles.row, ...styles.rowButton, ...styles.rowDivider }}>
          <span style={styles.rowMain}>
            <span style={styles.rowName}>{t('personalInfo.fields.activity')}</span>
          </span>
          <span style={styles.rowValue}>
            {t(`personalInfo.activity.levels.${inputs.activityLevel}`)}
          </span>
          <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        </button>

        <div style={{ ...styles.goalBlock, ...styles.rowDivider }}>
          <div style={styles.fieldLabel}>{t('personalInfo.goal.label')}</div>
          <div style={styles.pillRow}>
            {GOAL_OPTIONS.map((option) => (
              <button key={option.id} type="button" onClick={() => update('goal', option.id)}
                style={{ ...styles.pill, ...(inputs.goal === option.id ? styles.pillActive : null) }}
                aria-pressed={inputs.goal === option.id}>
                {t(option.labelKey)}
              </button>
            ))}
          </div>
        </div>

        {inputs.goal !== 'maintain' ? (
          <div style={{ ...styles.goalBlock, ...styles.rowDivider }}>
            <div style={styles.fieldLabel}>{t('personalInfo.goal.rate')}</div>
            <div style={styles.pillRow}>
              {RATE_OPTIONS.map((option) => (
                <button key={option.id} type="button" onClick={() => update('rateKgPerWeek', option.value)}
                  style={{ ...styles.pill, whiteSpace: 'nowrap', ...(inputs.rateKgPerWeek === option.value ? styles.pillActive : null) }}
                  aria-pressed={inputs.rateKgPerWeek === option.value}>
                  {t(option.labelKey)}
                </button>
              ))}
            </div>
            {!result.floored ? (
              <div style={styles.rateHint}>
                {t(
                  inputs.goal === 'gain'
                    ? 'personalInfo.goal.rateSurplus'
                    : 'personalInfo.goal.rateDeficit',
                  {
                    kcal: Math.round(inputs.rateKgPerWeek * 7700 / 7)
                      .toLocaleString('el-GR'),
                  },
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <section style={styles.resultCard}>
        <div style={styles.eyebrow}>{t('calculators.calories.targetEyebrow')}</div>
        <div style={styles.big}>
          {fmt(result.kcal)}
          <small style={styles.bigUnit}> {t('calculators.calories.targetUnit')}</small>
        </div>

        {result.floored ? (
          <div style={styles.amberCard}>
            <AlertTriangle size={18} strokeWidth={2} style={{ color: 'var(--warning-text)', flexShrink: 0, marginTop: 1 }} />
            <p style={styles.amberText}>{t('calculators.calories.flooredNote')}</p>
          </div>
        ) : null}

        <h2 style={styles.macrosTitle}>{t('calculators.calories.macrosTitle')}</h2>
        <div style={styles.macroList}>
          {MACRO_ROWS.map((row, index) => {
            const grams = result[row.id]
            const percent = percentFor(grams, row.kcalPerGram)
            return (
              <div key={row.id} style={{ ...styles.macroRow, ...(index > 0 ? styles.rowDivider : null) }}>
                <span style={{ ...styles.rowIcon, color: row.iconColor }}>
                  <row.Icon size={19} strokeWidth={2} />
                </span>
                <span style={styles.rowMain}>
                  <span style={styles.rowName}>{t(row.labelKey)}</span>
                </span>
                <span style={styles.rowValue}>
                  {fmt(grams)} g{percent !== null ? ` (${percent}%)` : ''}
                </span>
              </div>
            )
          })}
        </div>

        <div style={styles.breakdown}>
          <div style={styles.breakdownRow}>
            <span>{t('calculators.calories.bmr')}</span>
            <b>{fmt(result.bmr)} kcal</b>
          </div>
          <div style={styles.breakdownRow}>
            <span>{t('calculators.calories.tdee')}</span>
            <b>{fmt(result.tdee)} kcal</b>
          </div>
        </div>

        <p style={styles.method}>{t('calculators.calories.method')}</p>
      </section>

      <button type="button" style={styles.cta}
        onClick={() => navigate('/profile/goals-macros')}>
        {t('calculators.calories.useAsGoals')}
      </button>

      <InfoNote
        label={t('chef.disclaimerNote')}
        text={t('calculators.calories.disclaimer')}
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

      {showAgeGate ? (
        <div style={styles.overlay} role="presentation" onClick={() => setShowAgeGate(false)}>
          <div style={styles.modal} role="dialog" aria-modal="true"
            aria-label={t('personalInfo.ageGate.title')}
            onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>{t('personalInfo.ageGate.title')}</h2>
            <p style={styles.modalText}>{t('personalInfo.ageGate.message')}</p>
            <button type="button" style={styles.modalButton}
              onClick={() => setShowAgeGate(false)}>
              {t('personalInfo.ageGate.ok')}
            </button>
          </div>
        </div>
      ) : null}

      {showActivitySheet ? (
        <div style={styles.sheetOverlay} role="presentation" onClick={() => setShowActivitySheet(false)}>
          <div style={styles.sheet} role="dialog" aria-modal="true"
            aria-label={t('personalInfo.activity.pickerTitle')}
            onClick={(e) => e.stopPropagation()}>
            <div style={styles.sheetHeader}>
              <h2 style={styles.sheetTitle}>{t('personalInfo.activity.pickerTitle')}</h2>
              <button type="button" style={styles.sheetClose}
                onClick={() => setShowActivitySheet(false)}
                aria-label={t('personalInfo.activity.close')}>
                <X size={20} strokeWidth={2.2} />
              </button>
            </div>
            {ACTIVITY_LEVELS.map((level, index) => (
              <button key={level.id} type="button"
                onClick={() => { update('activityLevel', level.id); setShowActivitySheet(false) }}
                style={{ ...styles.row, ...styles.rowButton, ...(index > 0 ? styles.rowDivider : null) }}
                aria-pressed={inputs.activityLevel === level.id}>
                <span style={styles.rowMain}>
                  <span style={styles.rowName}>{t(level.labelKey)}</span>
                  <span style={styles.rowSub}>{t(level.descKey)}</span>
                </span>
                {inputs.activityLevel === level.id ? (
                  <Check size={20} strokeWidth={2.4} style={{ color: 'var(--green)', flexShrink: 0 }} />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}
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
  rowButton: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    textAlign: 'start', color: 'var(--text)', font: 'inherit',
  },
  rowDivider: { borderTop: '1px solid var(--border-soft)' },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowSub: { fontSize: 12, color: 'var(--muted)' },
  rowValue: {
    fontSize: 14, fontWeight: 600, color: 'var(--text)',
    whiteSpace: 'nowrap', flexShrink: 0,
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
  goalBlock: { paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14 },
  rateHint: {
    marginTop: 8, fontSize: 12, lineHeight: 1.4, color: 'var(--muted)',
  },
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
  bigUnit: { fontSize: 16, fontWeight: 500, color: 'var(--muted)', letterSpacing: 0 },
  amberCard: {
    display: 'flex', gap: 10, marginTop: 14, padding: 12,
    background: 'var(--tint-amber)', borderRadius: 12,
  },
  amberText: { margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--text)' },
  macrosTitle: { margin: '20px 0 6px', fontSize: 15, fontWeight: 800 },
  macroList: { },
  macroRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 10, minHeight: 48, boxSizing: 'border-box',
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  breakdown: {
    marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-soft)',
    fontSize: 14, color: 'var(--muted)',
  },
  breakdownRow: { display: 'flex', justifyContent: 'space-between', paddingBlock: 3 },
  method: { margin: '12px 0 0', fontSize: 12, color: 'var(--muted)', lineHeight: 1.45 },
  cta: {
    width: '100%', minHeight: 54, marginTop: 16, border: 'none', cursor: 'pointer',
    background: 'var(--green)', color: '#fff', borderRadius: 12,
    font: 'inherit', fontSize: 15, fontWeight: 700,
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
  overlay: {
    position: 'fixed', inset: 0, zIndex: 30,
    background: 'rgba(0,0,0,.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 20, boxSizing: 'border-box',
  },
  modal: {
    width: '100%', maxWidth: 360, boxSizing: 'border-box',
    background: 'var(--surface)', borderRadius: 12, padding: 20, textAlign: 'start',
  },
  modalTitle: { margin: '0 0 10px', fontSize: 18, fontWeight: 800 },
  modalText: { margin: '0 0 18px', fontSize: 14, lineHeight: 1.5, color: 'var(--text)' },
  modalButton: {
    width: '100%', minHeight: 48, border: 'none', cursor: 'pointer',
    background: 'var(--green)', color: '#fff', borderRadius: 12,
    font: 'inherit', fontSize: 15, fontWeight: 700,
  },
  sheetOverlay: {
    position: 'fixed', inset: 0, zIndex: 30,
    background: 'rgba(0,0,0,.45)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    padding: 0, boxSizing: 'border-box',
  },
  sheet: {
    width: '100%', maxWidth: 430, boxSizing: 'border-box',
    background: 'var(--surface)', borderTopLeftRadius: 16, borderTopRightRadius: 16,
    paddingBlockStart: 8, paddingBlockEnd: 24,
    paddingInlineStart: 0, paddingInlineEnd: 0,
    maxHeight: '85vh', overflowY: 'auto',
  },
  sheetHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingBlock: 8, paddingInlineStart: 14, paddingInlineEnd: 14,
  },
  sheetTitle: { margin: 0, fontSize: 18, fontWeight: 800 },
  sheetClose: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
}
