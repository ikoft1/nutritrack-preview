/**
 * ManualFoodForm.jsx — goNutriTrack · manual food entry (barcode not found)
 *
 * Form shown in place in the add-meal sheet when a scanned or typed
 * barcode matches no food: name, barcode (prefilled from the code,
 * editable), kcal / protein / carbs / fat / fiber per 100g, portion
 * in grams. Fiber is optional (blank means 0).
 * The form saves nothing itself — its «Συνέχεια» button hands the
 * values to the parent, which asks (dialog) whether to record the
 * food in the database or only in the diary.
 *
 * Numeric inputs use the established draft-string pattern (WHR /
 * calorie inputs): typing stays literal while focused, round +
 * clamp only on blur. Greek comma decimals are accepted.
 *
 * Props: barcode (prefilled code), onContinue(values), onCancel.
 * values: { name, barcode, kcal, protein, carbs, fat, fiber, grams }.
 */
import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { t } from '../i18n'

const MAX_KCAL = 900
const MAX_MACRO = 100
const MAX_GRAMS = 1000

function parseTypedNumber(text) {
  const cleaned = String(text).trim().replace(',', '.')
  if (cleaned === '' || cleaned === '.') return null
  if (!/^\d*\.?\d*$/.test(cleaned)) return null
  const n = parseFloat(cleaned)
  return Number.isNaN(n) ? null : n
}

const round1 = (n) => Math.round(n * 10) / 10
const fmt1 = (n) => n.toLocaleString('el-GR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default function ManualFoodForm({ barcode, onContinue, onCancel }) {
  const [name, setName] = useState('')
  const [code, setCode] = useState(barcode || '')
  const [values, setValues] = useState({ kcal: null, protein: null, carbs: null, fat: null, fiber: null, grams: 100 })
  const [drafts, setDrafts] = useState({})
  const [errors, setErrors] = useState({})
  const [focusedField, setFocusedField] = useState(null)

  const draftFor = (field) => drafts[field]
  const setDraft = (field, value) => setDrafts((prev) => ({ ...prev, [field]: value }))
  const clearDraft = (field) => setDrafts((prev) => {
    const next = { ...prev }
    delete next[field]
    return next
  })

  const displayValue = (field) => {
    const draft = draftFor(field)
    if (draft !== undefined) return draft
    const v = values[field]
    if (v === null || v === undefined) return ''
    return field === 'kcal' || field === 'grams' ? String(v) : fmt1(v)
  }

  const handleFocus = (field) => {
    setFocusedField(field)
    setDraft(field, displayValue(field))
  }

  const handleTyped = (field, rawText) => {
    if (draftFor(field) !== undefined) setDraft(field, rawText)
    const parsed = parseTypedNumber(rawText)
    setValues((prev) => ({ ...prev, [field]: parsed }))
  }

  const handleBlur = (field) => {
    setFocusedField(null)
    clearDraft(field)
    setValues((prev) => {
      const v = prev[field]
      if (v === null || v === undefined) return prev
      if (field === 'kcal') return { ...prev, kcal: Math.min(MAX_KCAL, Math.max(0, Math.round(v))) }
      if (field === 'grams') return { ...prev, grams: Math.min(MAX_GRAMS, Math.max(1, Math.round(v))) }
      return { ...prev, [field]: Math.min(MAX_MACRO, Math.max(0, round1(v))) }
    })
  }

  const handleContinue = () => {
    const errs = {}
    if (!name.trim()) errs.name = t('addFood.manual.nameRequired')
    if (values.kcal === null || values.kcal <= 0) errs.kcal = t('addFood.manual.kcalRequired')
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    onContinue({
      name: name.trim(),
      barcode: code.trim(),
      kcal: values.kcal,
      protein: values.protein ?? 0,
      carbs: values.carbs ?? 0,
      fat: values.fat ?? 0,
      fiber: values.fiber ?? 0,
      grams: values.grams ?? 100,
    })
  }

  const numInput = (field, label) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{label}</span>
      <input
        type="text" inputMode="decimal"
        value={displayValue(field)}
        onChange={(e) => handleTyped(field, e.target.value)}
        onFocus={() => handleFocus(field)}
        onBlur={() => handleBlur(field)}
        aria-label={label}
        style={{
          width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12, fontSize: 16,
          border: focusedField === field ? '1.5px solid var(--green)' : '1.5px solid var(--border-soft)',
          background: 'var(--surface)', color: 'var(--text)', outline: 'none',
        }}
      />
    </label>
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <button
          type="button" onClick={onCancel} aria-label={t('addFood.sheet.back')}
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text)', display: 'flex', padding: 4 }}
        ><ChevronLeft size={22} /></button>
        <div style={{ fontSize: 17, fontWeight: 700 }}>{t('addFood.manual.title')}</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t('addFood.manual.name')}</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('addFood.manual.namePlaceholder')}
            style={{
              width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12, fontSize: 16,
              border: errors.name ? '1.5px solid var(--danger-text)' : '1.5px solid var(--border-soft)',
              background: 'var(--surface)', color: 'var(--text)', outline: 'none',
            }}
          />
          {errors.name && <span style={{ fontSize: 13, color: 'var(--danger-text)' }}>{errors.name}</span>}
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{t('addFood.manual.barcode')}</span>
          <input
            type="text" inputMode="numeric"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{
              width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12, fontSize: 16,
              border: '1.5px solid var(--border-soft)',
              background: 'var(--surface)', color: 'var(--text)', outline: 'none',
            }}
          />
        </label>

        <div>
          {numInput('kcal', t('addFood.manual.kcal'))}
          {errors.kcal && <span style={{ display: 'block', marginTop: 6, fontSize: 13, color: 'var(--danger-text)' }}>{errors.kcal}</span>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {numInput('protein', t('addFood.manual.protein'))}
          {numInput('carbs', t('addFood.manual.carbs'))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {numInput('fat', t('addFood.manual.fat'))}
          {numInput('fiber', t('addFood.manual.fiber'))}
        </div>
        <div>
          {numInput('grams', t('addFood.manual.grams'))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
        <button
          type="button" onClick={handleContinue}
          style={{
            flex: 1, padding: '13px 16px', borderRadius: 12, border: 'none', background: 'var(--green)',
            color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer',
          }}
        >{t('addFood.manual.continue')}</button>
        <button
          type="button" onClick={onCancel}
          style={{
            padding: '13px 16px', borderRadius: 12, border: '1.5px solid var(--border-soft)', background: 'var(--surface)',
            color: 'var(--text)', fontSize: 15, fontWeight: 600, cursor: 'pointer',
          }}
        >{t('addFood.manual.cancel')}</button>
      </div>
    </div>
  )
}
