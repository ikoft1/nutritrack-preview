/**
 * PersonalInfo.jsx — goNutriTrack · Προσωπικά στοιχεία (Profile sub-page, v2)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns.
 *
 * v2: activity picker bottom sheet (5 levels + TDEE factors) and
 * weight goal pills + target-weight stepper (target starts empty).
 *
 * Safety gates:
 *  - Age: min 18. − at 18 clamps AND opens adults-only modal.
 *    Also catches blur if a typed value < 18.
 *  - BMI: computed live from weight/height; amber banner above CTA
 *    when BMI < 16 or BMI > 40.
 *  - Pregnancy: toggle row shown only for female profiles; when ON,
 *    amber disclaimer card (no weight-loss goals, Mifflin-St Jeor n/a).
 *  - Silent clamps: height min 100 cm, weight min 30 kg.
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 */
import { useState } from 'react'
import {
  ChevronLeft, ChevronRight,
  Minus, Plus, Info, AlertTriangle,
  Check, X,
} from 'lucide-react'
import { t } from '../i18n'

const DEFAULT_PROFILE = {
  name: 'Γιάννης',
  email: 'ikoft4@gmail.com',
  sex: 'male',
  age: 65,
  height: 175,
  weight: 99.1,
  activityLevel: 'moderate',
  goal: 'loss',
  targetWeight: null,
  isPregnantOrBreastfeeding: false,
}

const SEX_OPTIONS = [
  { id: 'male', labelKey: 'personalInfo.fields.sexMale' },
  { id: 'female', labelKey: 'personalInfo.fields.sexFemale' },
]

// Activity levels for the bottom sheet. `factor` is the Mifflin-St Jeor
// TDEE multiplier for the level.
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

const STEPPERS = [
  { field: 'age', labelKey: 'personalInfo.fields.age', unitKey: 'personalInfo.units.years', step: 1, min: 18, decimal: false },
  { field: 'height', labelKey: 'personalInfo.fields.height', unitKey: 'personalInfo.units.cm', step: 1, min: 100, decimal: false },
  { field: 'weight', labelKey: 'personalInfo.fields.weight', unitKey: 'personalInfo.units.kg', step: 0.1, min: 30, decimal: true },
]

function ToggleSwitch({ on, onToggle, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onToggle}
      style={{ ...styles.switch, background: on ? 'var(--green)' : '#d2d2cb' }}>
      <span style={{
        ...styles.switchKnob,
        ...(on ? { insetInlineEnd: 3 } : { insetInlineStart: 3 }),
      }} />
    </button>
  )
}

export default function PersonalInfo() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [showAgeGate, setShowAgeGate] = useState(false)
  const [showActivitySheet, setShowActivitySheet] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  const hasChanges = Object.keys(DEFAULT_PROFILE).some(
    (key) => profile[key] !== DEFAULT_PROFILE[key],
  )

  const bmi = profile.weight > 0 && profile.height > 0
    ? profile.weight / ((profile.height / 100) ** 2)
    : null
  const bmiWarningKey = bmi === null
    ? null
    : bmi < 16 ? 'personalInfo.bmi.lowWarning'
    : bmi > 40 ? 'personalInfo.bmi.highWarning'
    : null

  const update = (field, value) =>
    setProfile((prev) => ({ ...prev, [field]: value }))

  const round1 = (n) => Math.round(n * 10) / 10

  const handleStep = (row, direction) => {
    const current = Number(profile[row.field]) || 0
    const raw = row.decimal ? round1(current + direction * row.step) : current + direction * row.step
    if (raw < row.min) {
      update(row.field, row.min)
      if (row.field === 'age') setShowAgeGate(true)
      return
    }
    update(row.field, raw)
  }

  const handleTyped = (row, rawText) => {
    const parsed = parseFloat(String(rawText).replace(',', '.'))
    if (Number.isNaN(parsed)) {
      update(row.field, 0)
      return
    }
    update(row.field, row.decimal ? round1(parsed) : Math.round(parsed))
  }

  const handleTypedBlur = (row) => {
    setFocusedField(null)
    const current = Number(profile[row.field]) || 0
    if (current < row.min) {
      update(row.field, row.min)
      if (row.field === 'age') setShowAgeGate(true)
    }
  }

  // Target weight starts EMPTY (null) by design — a new user has not
  // set a goal yet. The first +/− press seeds it from the current
  // weight (rounded); later presses step by 1 kg. Min 30 kg.
  const handleTargetStep = (direction) => {
    if (profile.targetWeight === null) {
      update('targetWeight', Math.round(Number(profile.weight) || 0))
      return
    }
    const next = profile.targetWeight + direction * 1
    update('targetWeight', next < 30 ? 30 : next)
  }

  const handleTargetTyped = (rawText) => {
    const parsed = parseInt(String(rawText).replace(',', '.'), 10)
    if (Number.isNaN(parsed)) {
      update('targetWeight', null)
      return
    }
    update('targetWeight', Math.round(parsed))
  }

  const handleTargetBlur = () => {
    setFocusedField(null)
    if (profile.targetWeight !== null && profile.targetWeight < 30) {
      update('targetWeight', 30)
    }
  }

  const displayValue = (row) => {
    const value = Number(profile[row.field]) || 0
    return row.decimal
      ? value.toLocaleString('el-GR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
      : value.toLocaleString('el-GR')
  }

  const renderStepperRow = (row, index) => (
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
          <input type="text" inputMode={row.decimal ? 'decimal' : 'numeric'}
            value={displayValue(row)}
            onChange={(e) => handleTyped(row, e.target.value)}
            onFocus={() => setFocusedField(row.field)}
            onBlur={() => handleTypedBlur(row)}
            aria-label={t(row.labelKey)}
            style={{
              ...styles.stepInput,
              borderColor: focusedField === row.field ? 'var(--green)' : 'transparent',
            }} />
          <span style={styles.stepUnit}>{t(row.unitKey)}</span>
        </span>
        <button type="button" onClick={() => handleStep(row, 1)}
          style={styles.stepButton} aria-label={`${t(row.labelKey)} +`}>
          <Plus size={18} strokeWidth={2.4} />
        </button>
      </span>
    </div>
  )

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} aria-label={t('personalInfo.back')}
          onClick={() => window.history.back()}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('personalInfo.title')}</h1>
      </header>

      <section>
        <h2 style={styles.sectionTitleFirst}>{t('personalInfo.accountTitle')}</h2>
        <div style={styles.card}>
          {editingName ? (
            <div style={styles.row}>
              <span style={styles.rowMain}>
                <span style={styles.rowName}>{t('personalInfo.account.name')}</span>
              </span>
              <input type="text" value={profile.name} autoFocus
                onChange={(e) => update('name', e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={(e) => { if (e.key === 'Enter') setEditingName(false) }}
                aria-label={t('personalInfo.account.name')}
                style={styles.nameInput} />
            </div>
          ) : (
            <button type="button" onClick={() => setEditingName(true)}
              style={{ ...styles.row, ...styles.rowButton }}>
              <span style={styles.rowMain}>
                <span style={styles.rowName}>{t('personalInfo.account.name')}</span>
              </span>
              <span style={styles.rowValue}>{profile.name}</span>
              <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
            </button>
          )}
          <div style={{ ...styles.row, ...styles.rowDivider }}>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('personalInfo.account.email')}</span>
              <span style={styles.rowSub}>{t('personalInfo.account.emailGoogle')}</span>
            </span>
            <span style={{ ...styles.rowValue, color: 'var(--muted)' }}>{profile.email}</span>
          </div>
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('personalInfo.calcTitle')}</h2>

        <div style={styles.fieldLabel}>{t('personalInfo.fields.sex')}</div>
        <div style={styles.pillRow}>
          {SEX_OPTIONS.map((option) => (
            <button key={option.id} type="button" onClick={() => update('sex', option.id)}
              style={{ ...styles.pill, ...(profile.sex === option.id ? styles.pillActive : null) }}
              aria-pressed={profile.sex === option.id}>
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
              {t(`personalInfo.activity.levels.${profile.activityLevel}`)}
            </span>
            <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>

          <div style={{ ...styles.goalBlock, ...styles.rowDivider }}>
            <div style={styles.fieldLabel}>{t('personalInfo.goal.label')}</div>
            <div style={styles.pillRow}>
              {GOAL_OPTIONS.map((option) => (
                <button key={option.id} type="button" onClick={() => update('goal', option.id)}
                  style={{ ...styles.pill, ...(profile.goal === option.id ? styles.pillActive : null) }}
                  aria-pressed={profile.goal === option.id}>
                  {t(option.labelKey)}
                </button>
              ))}
            </div>
          </div>

          {profile.goal !== 'maintain' ? (
            <div style={{ ...styles.row, ...styles.rowDivider }}>
              <span style={styles.rowMain}>
                <span style={styles.rowName}>{t('personalInfo.goal.targetWeight')}</span>
              </span>
              <span style={styles.stepper}>
                <button type="button" onClick={() => handleTargetStep(-1)}
                  style={styles.stepButton} aria-label={`${t('personalInfo.goal.targetWeight')} −`}>
                  <Minus size={18} strokeWidth={2.4} />
                </button>
                <span style={styles.stepValueWrap}>
                  <input type="text" inputMode="numeric"
                    value={profile.targetWeight === null ? '' : profile.targetWeight.toLocaleString('el-GR')}
                    placeholder={`— ${t('personalInfo.goal.targetPlaceholder')}`}
                    onChange={(e) => handleTargetTyped(e.target.value)}
                    onFocus={() => setFocusedField('targetWeight')}
                    onBlur={handleTargetBlur}
                    aria-label={t('personalInfo.goal.targetWeight')}
                    style={{
                      ...styles.stepInput, ...styles.targetInput,
                      textAlign: profile.targetWeight === null ? 'start' : 'end',
                      borderColor: focusedField === 'targetWeight' ? 'var(--green)' : 'transparent',
                    }} />
                  {profile.targetWeight !== null ? (
                    <span style={styles.stepUnit}>{t('personalInfo.units.kg')}</span>
                  ) : null}
                </span>
                <button type="button" onClick={() => handleTargetStep(1)}
                  style={styles.stepButton} aria-label={`${t('personalInfo.goal.targetWeight')} +`}>
                  <Plus size={18} strokeWidth={2.4} />
                </button>
              </span>
            </div>
          ) : null}

          {profile.goal !== 'maintain' && profile.targetWeight === null ? (
            <div style={styles.targetHint}>{t('personalInfo.goal.targetHint')}</div>
          ) : null}

          {profile.sex === 'female' ? (
            <div style={{ ...styles.row, ...styles.rowDivider }}>
              <span style={styles.rowMain}>
                <span style={styles.rowName}>{t('personalInfo.pregnancy.label')}</span>
              </span>
              <ToggleSwitch
                on={profile.isPregnantOrBreastfeeding}
                onToggle={() => update('isPregnantOrBreastfeeding', !profile.isPregnantOrBreastfeeding)}
                label={t('personalInfo.pregnancy.label')} />
            </div>
          ) : null}
        </div>

        {profile.sex === 'female' && profile.isPregnantOrBreastfeeding ? (
          <div style={styles.amberCard}>
            <AlertTriangle size={18} strokeWidth={2} style={{ color: '#b45309', flexShrink: 0, marginTop: 1 }} />
            <p style={styles.amberText}>{t('personalInfo.pregnancy.disclaimer')}</p>
          </div>
        ) : null}

        <div style={styles.infoCard}>
          <Info size={18} strokeWidth={2} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 1 }} />
          <p style={styles.infoText}>{t('personalInfo.info.goalsUpdate')}</p>
        </div>
      </section>

      {bmiWarningKey ? (
        <div style={styles.amberCard} role="alert">
          <AlertTriangle size={18} strokeWidth={2} style={{ color: '#b45309', flexShrink: 0, marginTop: 1 }} />
          <p style={styles.amberText}>{t(bmiWarningKey)}</p>
        </div>
      ) : null}

      <div style={styles.ctaWrap}>
        <button type="button" disabled={!hasChanges}
          style={{ ...styles.cta, ...(hasChanges ? null : styles.ctaDisabled) }}>
          {t('personalInfo.save')}
        </button>
      </div>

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
                aria-pressed={profile.activityLevel === level.id}>
                <span style={styles.rowMain}>
                  <span style={styles.rowName}>{t(level.labelKey)}</span>
                  <span style={styles.rowSub}>{t(level.descKey)}</span>
                </span>
                {profile.activityLevel === level.id ? (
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
  sectionTitleFirst: { margin: '8px 0 10px', fontSize: 17, fontWeight: 800 },
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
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
  nameInput: {
    width: 150, boxSizing: 'border-box', padding: '6px 8px',
    borderRadius: 8, background: '#fff', color: 'var(--text)',
    border: '1px solid var(--green)',
    font: 'inherit', fontSize: 15, fontWeight: 700, textAlign: 'end',
    outline: 'none',
  },
  fieldLabel: { fontSize: 13, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 },
  pillRow: { display: 'flex', gap: 8 },
  pill: {
    flex: 1, minHeight: 40, borderRadius: 999, cursor: 'pointer',
    border: '1px solid var(--border-soft)', background: '#fff',
    color: 'var(--text)', font: 'inherit', fontSize: 14, fontWeight: 700,
  },
  pillActive: { background: 'var(--green)', border: '1px solid var(--green)', color: '#fff' },
  stepper: { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 },
  stepButton: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '2px solid var(--green)', background: 'transparent',
    color: 'var(--green)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  stepValueWrap: { display: 'flex', alignItems: 'baseline', gap: 4 },
  stepInput: {
    width: 56, boxSizing: 'border-box', padding: '6px 4px',
    borderRadius: 8, background: 'transparent', color: 'var(--text)',
    border: '1px solid transparent',
    font: 'inherit', fontSize: 15, fontWeight: 700, textAlign: 'end',
    outline: 'none',
  },
  stepUnit: { fontSize: 13, color: 'var(--muted)', whiteSpace: 'nowrap' },
  goalBlock: { paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14 },
  targetInput: { width: 140, fontSize: 13 },
  targetHint: {
    paddingBlockStart: 0, paddingBlockEnd: 12,
    paddingInlineStart: 14, paddingInlineEnd: 14,
    fontSize: 12, lineHeight: 1.4, color: 'var(--muted)',
  },
  switch: {
    position: 'relative', width: 50, height: 30, borderRadius: 999,
    border: 'none', cursor: 'pointer', flexShrink: 0, padding: 0, font: 'inherit',
  },
  switchKnob: {
    position: 'absolute', top: 3, width: 24, height: 24,
    borderRadius: '50%', background: '#fff',
  },
  infoCard: {
    display: 'flex', gap: 10, marginTop: 14, padding: 12,
    background: '#dff2e6', borderRadius: 12,
  },
  infoText: { margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--text)' },
  amberCard: {
    display: 'flex', gap: 10, marginTop: 14, padding: 12,
    background: '#fde9c2', borderRadius: 12,
  },
  amberText: { margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--text)' },
  ctaWrap: {
    position: 'fixed', bottom: 0, insetInlineStart: 0, insetInlineEnd: 0,
    width: '100%', maxWidth: 430, marginInlineStart: 'auto', marginInlineEnd: 'auto',
    boxSizing: 'border-box', padding: '12px 20px 16px',
    background: '#fff', borderTop: '1px solid var(--border-soft)',
  },
  cta: {
    width: '100%', minHeight: 54, border: 'none', cursor: 'pointer',
    background: 'var(--green)', color: '#fff', borderRadius: 12,
    font: 'inherit', fontSize: 15, fontWeight: 700,
  },
  ctaDisabled: { background: '#d2d2cb', cursor: 'default' },
  overlay: {
    position: 'fixed', inset: 0, zIndex: 30,
    background: 'rgba(0,0,0,.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 20, boxSizing: 'border-box',
  },
  modal: {
    width: '100%', maxWidth: 360, boxSizing: 'border-box',
    background: '#fff', borderRadius: 12, padding: 20, textAlign: 'start',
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
    background: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16,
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
    border: '1px solid var(--border-soft)', background: '#fff',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
}
