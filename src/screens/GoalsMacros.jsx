/**
 * GoalsMacros.jsx — goNutriTrack · Στόχοι & Macros (Profile sub-page)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns.
 * In 'auto' mode daily goals are read-only (Mifflin-St Jeor) and
 * tapping a row shows a toast; in 'manual' mode each row has an
 * inline numeric input and the save CTA appears fixed to bottom.
 *
 * Units: body weight and the water target follow the units prop
 * (metric kg/ml, imperial lb/fl oz) via ../lib/units — the stored
 * goals stay metric (kg, ml). Macro grams and kcal never convert.
 *
 * i18n path '../i18n' (flat preview layout; production becomes '../../i18n').
 */
import { useState, useEffect } from 'react'
import {
  ChevronLeft, ChevronRight,
  Scale, Flame, Beef, Wheat, Droplet, Droplets, Leaf, Info,
} from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'
import {
  WATER_MANUAL_STEP_ML, WATER_MANUAL_STEP_FL_OZ,
  formatWeight, formatVolumeMl, mlToFlOz, flOzToMl,
} from '../lib/units'

// Body values are DATA (from the profile), not UI copy — out of i18n.
// The target weight is a whole number in metric (90 kg → 198,4 lb);
// the current weight keeps 1 decimal (99,1 kg → 218,5 lb).
const WEIGHT_TARGET_KG = 90

// Water target — auto rule: body weight × 35 ml/kg, rounded to the
// nearest 100 ml (99,1 kg × 35 = 3468,5 → 3500 ml). Same rule as HomeScreen.
const PROFILE_WEIGHT_KG = 99.1
const WATER_ML_PER_KG = 35
const WATER_TARGET_AUTO_ML = Math.round((PROFILE_WEIGHT_KG * WATER_ML_PER_KG) / 100) * 100 // 3500

// Daily-goal rows. `field` keys into goals state; `kcalPerGram` drives
// live % (protein/carbs 4, fat 9); null = no % shown.
const MACROS = [
  { id: 'kcal', field: 'kcal', labelKey: 'goalsMacros.daily.kcal', Icon: Flame, iconColor: 'var(--green)', kcalPerGram: null },
  { id: 'protein', field: 'protein', labelKey: 'goalsMacros.daily.protein', Icon: Beef, iconColor: 'var(--macro-protein)', kcalPerGram: 4 },
  { id: 'carbs', field: 'carbs', labelKey: 'goalsMacros.daily.carbs', Icon: Wheat, iconColor: 'var(--macro-carbs)', kcalPerGram: 4 },
  { id: 'fat', field: 'fat', labelKey: 'goalsMacros.daily.fat', Icon: Droplets, iconColor: 'var(--macro-fat)', kcalPerGram: 9 },
  { id: 'fiber', field: 'fiber', labelKey: 'goalsMacros.daily.fiber', Icon: Leaf, iconColor: 'var(--macro-fiber)', kcalPerGram: null },
  { id: 'water', field: 'waterMl', labelKey: 'goalsMacros.daily.water', Icon: Droplet, iconColor: 'var(--macro-fat)', kcalPerGram: null },
]

export default function GoalsMacros({ units = 'metric' }) {
  const navigate = useNavTransition()
  const [mode, setMode] = useState('auto')
  const [goals, setGoals] = useState({ kcal: 2370, protein: 144, carbs: 260, fat: 80, fiber: 30, waterMl: 3500 })
  const [showToast, setShowToast] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  // Body-weight rows follow the units setting (stored metric).
  const weightTargetText = `Απώλεια · ${formatWeight(WEIGHT_TARGET_KG, units, 0)}`
  const weightNowText = formatWeight(PROFILE_WEIGHT_KG, units)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  useEffect(() => {
    if (!showToast) return undefined
    const id = setTimeout(() => setShowToast(false), 3000)
    return () => clearTimeout(id)
  }, [showToast])

  const fmt = (n) => Number(n || 0).toLocaleString('el-GR')

  const percentFor = (field, kcalPerGram) => {
    if (!kcalPerGram || !goals.kcal) return null
    return Math.round(((goals[field] * kcalPerGram) / goals.kcal) * 100)
  }
  const percents = {
    protein: percentFor('protein', 4),
    carbs: percentFor('carbs', 4),
    fat: percentFor('fat', 9),
  }
  const roundedSum = percents.protein + percents.carbs + percents.fat
  const showWarning = mode === 'manual' && Math.abs(roundedSum - 100) > 2

  const handleGoalChange = (field, raw) => {
    const value = raw === '' ? 0 : parseInt(raw, 10)
    setGoals((prev) => ({ ...prev, [field]: Number.isNaN(value) ? 0 : value }))
  }

  // Water is stored in ml. In imperial the manual input shows whole
  // fl oz and converts back (step 4 fl oz vs 100 ml in metric).
  const handleWaterChange = (raw) => {
    const parsed = raw === '' ? 0 : parseInt(raw, 10)
    if (Number.isNaN(parsed)) {
      setGoals((prev) => ({ ...prev, waterMl: 0 }))
      return
    }
    setGoals((prev) => ({
      ...prev,
      waterMl: units === 'imperial' ? Math.round(flOzToMl(parsed)) : parsed,
    }))
  }
  const waterInputValue = units === 'imperial' ? Math.round(mlToFlOz(goals.waterMl)) : goals.waterMl
  const waterInputStep = units === 'imperial' ? WATER_MANUAL_STEP_FL_OZ : WATER_MANUAL_STEP_ML

  const autoValueText = (row) => {
    if (row.id === 'kcal') return `${fmt(goals.kcal)} kcal`
    if (row.id === 'water') return formatVolumeMl(WATER_TARGET_AUTO_ML, units)
    if (row.kcalPerGram) return `${fmt(goals[row.field])} g (${percentFor(row.field, row.kcalPerGram)}%)`
    return `${fmt(goals[row.field])} g`
  }

  const renderDailyRow = (row, index) => {
    const { labelKey, Icon, iconColor } = row
    const head = (
      <>
        <span style={{ ...styles.rowIcon, color: iconColor }}>
          <Icon size={19} strokeWidth={2} />
        </span>
        <span style={styles.rowMain}>
          <span style={styles.rowName}>{t(labelKey)}</span>
        </span>
      </>
    )
    if (mode === 'manual') {
      const percent = row.kcalPerGram ? percentFor(row.field, row.kcalPerGram) : null
      const isWater = row.id === 'water'
      return (
        <div key={row.id} style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
          {head}
          <span style={styles.inputCol}>
            <input
              type="number"
              inputMode="numeric"
              value={isWater ? waterInputValue : goals[row.field]}
              onChange={(e) => (isWater ? handleWaterChange(e.target.value) : handleGoalChange(row.field, e.target.value))}
              onFocus={() => setFocusedField(row.field)}
              onBlur={() => setFocusedField(null)}
              aria-label={t(labelKey)}
              step={isWater ? waterInputStep : undefined}
              min={isWater ? 0 : undefined}
              style={{
                ...styles.input,
                width: row.id === 'water' ? 76 : 60,
                border: `1px solid ${focusedField === row.field ? 'var(--green)' : 'var(--border-soft)'}`,
              }}
            />
            {percent !== null ? <span style={styles.percentText}>{percent}%</span> : null}
          </span>
        </div>
      )
    }
    return (
      <button key={row.id} type="button" onClick={() => setShowToast(true)}
        style={{ ...styles.row, ...styles.rowButton, ...(index > 0 ? styles.rowDivider : null) }}>
        {head}
        <span style={styles.rowValue}>{autoValueText(row)}</span>
      </button>
    )
  }

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('goalsMacros.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('goalsMacros.title')}</h1>
      </header>

      <div style={styles.pillRow}>
        {['auto', 'manual'].map((m) => (
          <button key={m} type="button" onClick={() => setMode(m)}
            style={{ ...styles.pill, ...(mode === m ? styles.pillActive : null) }}
            aria-pressed={mode === m}>
            {t(m === 'auto' ? 'goalsMacros.modeAuto' : 'goalsMacros.modeManual')}
          </button>
        ))}
      </div>

      {mode === 'auto' ? (
        <div style={styles.infoCard}>
          <Info size={18} strokeWidth={2} style={{ color: 'var(--green)', flexShrink: 0, marginTop: 1 }} />
          <p style={styles.infoText}>{t('goalsMacros.autoInfo', { tdee: fmt(goals.kcal) })}</p>
        </div>
      ) : null}

      <section>
        <h2 style={styles.sectionTitle}>{t('goalsMacros.bodyTitle')}</h2>
        <div style={styles.card}>
          <div style={styles.row}>
            <span style={styles.rowIcon}>
              <Scale size={19} strokeWidth={2} />
            </span>
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('goalsMacros.body.weightTarget')}</span>
            </span>
            <span style={styles.rowValue}>{weightTargetText}</span>
          </div>
          <div style={{ ...styles.row, ...styles.rowDivider }}>
            <span style={styles.rowSpacer} aria-hidden="true" />
            <span style={styles.rowMain}>
              <span style={styles.rowName}>{t('goalsMacros.body.weightNow')}</span>
            </span>
            <span style={styles.rowValue}>{weightNowText}</span>
          </div>
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('goalsMacros.dailyTitle')}</h2>
        <div style={styles.card}>
          {MACROS.map((row, index) => renderDailyRow(row, index))}
        </div>
        {showWarning ? (
          <p style={styles.warning}>{t('goalsMacros.percentWarning')}</p>
        ) : null}
      </section>

      {showToast ? (
        <div style={styles.toast} role="status">
          {t('goalsMacros.autoToast')}
        </div>
      ) : null}

      {mode === 'manual' ? (
        <div style={styles.ctaWrap}>
          <button type="button" style={styles.cta}>
            {t('goalsMacros.save')}
          </button>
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
  pillRow: { display: 'flex', gap: 8 },
  pill: {
    flex: 1, minHeight: 40, borderRadius: 999, cursor: 'pointer',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', font: 'inherit', fontSize: 14, fontWeight: 700,
  },
  pillActive: { background: 'var(--green)', border: '1px solid var(--green)', color: '#fff' },
  infoCard: {
    display: 'flex', gap: 10, marginTop: 14, padding: 12,
    background: 'var(--tint-green)', borderRadius: 12,
  },
  infoText: { margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--text)' },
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
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  rowSpacer: { width: 36, flexShrink: 0 },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowValue: {
    fontSize: 14, fontWeight: 600, color: 'var(--muted)',
    whiteSpace: 'nowrap', flexShrink: 0,
  },
  inputCol: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 },
  input: {
    width: 60, boxSizing: 'border-box', padding: '6px 8px',
    borderRadius: 8, background: 'var(--surface)', color: 'var(--text)',
    font: 'inherit', fontSize: 16, fontWeight: 700, textAlign: 'end',
    outline: 'none',
  },
  percentText: { fontSize: 12, color: 'var(--muted)' },
  warning: { margin: '10px 0 0', fontSize: 13, fontWeight: 600, color: 'var(--warning-text)' },
  toast: {
    position: 'fixed', bottom: 24, insetInlineStart: '50%',
    transform: 'translateX(-50%)',
    maxWidth: 'calc(100% - 40px)', boxSizing: 'border-box',
    background: 'var(--text)', color: 'var(--surface)', borderRadius: 999,
    padding: '10px 18px', fontSize: 13, fontWeight: 600,
    whiteSpace: 'nowrap', zIndex: 20,
    boxShadow: '0 8px 20px rgba(0,0,0,.25)',
  },
  ctaWrap: {
    position: 'fixed', bottom: 0, insetInlineStart: 0, insetInlineEnd: 0,
    width: '100%', maxWidth: 430, marginInlineStart: 'auto', marginInlineEnd: 'auto',
    boxSizing: 'border-box', padding: '12px 20px 16px',
    background: 'var(--surface)', borderTop: '1px solid var(--border-soft)',
  },
  cta: {
    width: '100%', minHeight: 54, border: 'none', cursor: 'pointer',
    background: 'var(--green)', color: '#fff', borderRadius: 12,
    font: 'inherit', fontSize: 15, fontWeight: 700,
  },
}
