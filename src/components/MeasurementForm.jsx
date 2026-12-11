/**
 * MeasurementForm.jsx — goNutriTrack · entry form for Μετρήσεις
 *
 * The measurement entry form, reusing the WHR calculator's form
 * pattern (src/screens/WhrCalculator.jsx — Giannis: "έχουμε ήδη
 * ωραία φόρμα στους υπολογιστές"): waist and hips are stepper
 * rows (− input + in 0.5 cm steps), chest/arm/thigh are plain
 * typed rows with their how-to hint under the label, all five
 * fields always visible in one card. Draft-string typing: the
 * draft is the literal keystrokes; rounding and clamping happen
 * on blur. The save button stays disabled until waist and hips
 * parse. Takes the drafts + handlers as props; the screen owns
 * the state and the submit.
 */
import { Minus, Plus } from 'lucide-react'
import { t } from '../i18n'

export default function MeasurementForm({ drafts, focusedField, formValid, onFocus, onStep, onTyped, onBlur, onSubmit }) {
  // Waist / hips stepper row — the WHR calculator's renderStepperRow.
  const renderStepperRow = (field, index) => (
    <div key={field}
      style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
      <span style={styles.rowMain}>
        <span style={styles.rowName}>{t(`progress.measurements.field.${field}`)}</span>
      </span>
      <span style={styles.stepper}>
        <button type="button" onClick={() => onStep(field, -1)}
          style={styles.stepButton} aria-label={`${t(`progress.measurements.field.${field}`)} −`}>
          <Minus size={18} strokeWidth={2.4} />
        </button>
        <span style={styles.stepValueWrap}>
          <input type="text" inputMode="decimal"
            value={drafts[field]}
            onChange={(e) => onTyped(field, e.target.value)}
            onFocus={() => onFocus(field)}
            onBlur={() => onBlur(field)}
            onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }}
            aria-label={t(`progress.measurements.field.${field}`)}
            style={{
              ...styles.stepInput,
              borderColor: focusedField === field ? 'var(--green)' : 'transparent',
            }} />
          <span style={styles.stepUnit}>cm</span>
        </span>
        <button type="button" onClick={() => onStep(field, 1)}
          style={styles.stepButton} aria-label={`${t(`progress.measurements.field.${field}`)} +`}>
          <Plus size={18} strokeWidth={2.4} />
        </button>
      </span>
    </div>
  )

  // Chest / arm / thigh plain typed row — the WHR calculator's
  // renderOptRow: label + how-to hint on the left, a plain typed
  // input on the right (no steppers — the value is recorded).
  const renderOptRow = (field, index) => (
    <div key={field}
      style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null), alignItems: 'flex-start' }}>
      <span style={styles.rowMain}>
        <span style={styles.rowName}>{t(`progress.measurements.field.${field}`)}</span>
        <span style={styles.rowHint}>{t(`progress.measurements.how.${field}`)}</span>
      </span>
      <span style={styles.optInputWrap}>
        <input type="text" inputMode="decimal"
          value={drafts[field]}
          onChange={(e) => onTyped(field, e.target.value)}
          onFocus={() => onFocus(field)}
          onBlur={() => onBlur(field)}
          onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }}
          placeholder="—"
          aria-label={t(`progress.measurements.field.${field}`)}
          style={{
            ...styles.optInput,
            borderColor: focusedField === field ? 'var(--green)' : 'transparent',
          }} />
        <span style={styles.stepUnit}>cm</span>
      </span>
    </div>
  )

  return (
    <section style={styles.formCard}>
      <div style={styles.formHead}>{t('progress.measurements.formTitle')}</div>
      {renderStepperRow('waist', 0)}
      {renderStepperRow('hips', 1)}
      {['chest', 'arm', 'thigh'].map((f, i) => renderOptRow(f, i + 2))}
      <div style={styles.formSaveWrap}>
        <button type="button" onClick={onSubmit} disabled={!formValid}
          style={{ ...styles.saveBtn, ...(formValid ? null : styles.saveBtnDisabled) }}>
          {t('progress.measurements.saveEntry')}
        </button>
      </div>
    </section>
  )
}

const styles = {
  // Entry form — the WHR calculator's card/row/stepper styles.
  formCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden',
  },
  formHead: {
    padding: '14px 14px 0', fontSize: 12, fontWeight: 700, letterSpacing: '.8px',
    textTransform: 'uppercase', color: 'var(--muted)',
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
  optInputWrap: { display: 'flex', alignItems: 'baseline', gap: 4, flexShrink: 0, width: 96 },
  optInput: {
    width: 56, boxSizing: 'border-box', padding: '6px 4px', flexShrink: 0,
    borderRadius: 8, background: 'transparent', color: 'var(--text)',
    border: '1px solid transparent',
    font: 'inherit', fontSize: 16, fontWeight: 700, textAlign: 'end',
    outline: 'none',
  },
  formSaveWrap: { padding: '12px 14px 14px' },
  saveBtn: {
    width: '100%', minHeight: 44, borderRadius: 10, border: 'none',
    background: 'var(--green)', color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer',
  },
  saveBtnDisabled: { opacity: 0.45, cursor: 'default' },
}
