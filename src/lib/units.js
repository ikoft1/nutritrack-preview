/**
 * units.js — goNutriTrack · shared units conversion (v1)
 *
 * ONE module for every metric/imperial conversion in the preview.
 * All values are stored canonically in METRIC (kg, cm, ml) — this
 * module converts ONLY for display and for stepper steps; imperial
 * values are never stored. Food quantities and macros stay in grams
 * in both systems (grams are universal in nutrition tracking, even
 * in US apps); kcal, hours, meal times and percentages are
 * unit-free and never convert.
 *
 * Factors: 1 kg = 2.20462 lb · 1 inch = 2.54 cm · 1 fl oz = 29.5735 ml.
 * Steps: weight 0.1 kg / 0.5 lb · height 1 cm / 1 inch ·
 * water manual input 100 ml / 4 fl oz · water quick step 200 ml / 7 fl oz.
 *
 * Repo import path (from src/screens/): '../lib/units'.
 * Standalone import path (from a screen in your_files/<slug>/):
 *   import { ... } from '../units-jsx/units';
 */
export const KG_TO_LB = 2.20462
export const CM_PER_INCH = 2.54
export const ML_PER_FL_OZ = 29.5735

export const WEIGHT_STEP_KG = 0.1
export const WEIGHT_STEP_LB = 0.5
export const HEIGHT_STEP_CM = 1
export const HEIGHT_STEP_INCH = 1
export const WATER_MANUAL_STEP_ML = 100
export const WATER_MANUAL_STEP_FL_OZ = 4
export const WATER_STEP_ML = 200
export const WATER_STEP_FL_OZ = 7
// 7 fl oz in ml, rounded — the Home quick-step in imperial.
export const WATER_STEP_IMPERIAL_ML = Math.round(WATER_STEP_FL_OZ * ML_PER_FL_OZ) // 207

const fmt1 = (n) => Number(n).toLocaleString('el-GR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const fmtInt = (n) => Math.round(n).toLocaleString('el-GR')

export const kgToLb = (kg) => kg * KG_TO_LB
export const lbToKg = (lb) => lb / KG_TO_LB
export const cmToInches = (cm) => cm / CM_PER_INCH
export const inchesToCm = (inches) => inches * CM_PER_INCH
export const mlToFlOz = (ml) => ml / ML_PER_FL_OZ
export const flOzToMl = (flOz) => flOz * ML_PER_FL_OZ

export const round1 = (n) => Math.round(n * 10) / 10
export const round2 = (n) => Math.round(n * 100) / 100

// Weight display: metric "99,1 kg" · imperial "218,5 lb" (1 decimal).
// `decimals` sets the metric decimals only (the target weight is
// a whole number in metric: formatWeight(90, 'metric', 0) = "90 kg").
export function formatWeight(kg, units, decimals = 1) {
  if (units === 'imperial') return `${fmt1(kgToLb(kg))} lb`
  const s = Number(kg).toLocaleString('el-GR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return `${s} kg`
}

// Height display: metric "175 cm" · imperial "5'9\"" (whole inches).
export function formatHeight(cm, units) {
  if (units !== 'imperial') return `${fmtInt(cm)} cm`
  const totalInches = Math.round(cmToInches(cm))
  return `${Math.floor(totalInches / 12)}'${totalInches % 12}"`
}

// Water volume display: metric "3.500 ml" · imperial "118 fl oz" (whole).
export function formatVolumeMl(ml, units) {
  return units === 'imperial' ? `${fmtInt(mlToFlOz(ml))} fl oz` : `${fmtInt(ml)} ml`
}

// Home water row value (unit separate): metric "1,2" (litres, 1 decimal)
// · imperial "41" (whole fl oz). Pair with formatWaterUnit.
export function formatWaterValue(ml, units) {
  if (units === 'imperial') return fmtInt(mlToFlOz(ml))
  return (Math.round(ml / 100) / 10).toLocaleString('el-GR', { maximumFractionDigits: 1 })
}

export function formatWaterUnit(units) {
  return units === 'imperial' ? 'fl oz' : 'L'
}

// Parse a typed imperial height: "5'9\"", "5'9", "69" (total inches).
// Returns total inches, or null when nothing parses.
export function parseHeightInches(text) {
  const raw = String(text).trim()
  if (!raw) return null
  const feetMatch = raw.match(/^(\d+)\s*['′]\s*(\d*)/)
  if (feetMatch) {
    const feet = parseInt(feetMatch[1], 10)
    const inches = feetMatch[2] === '' ? 0 : parseInt(feetMatch[2], 10)
    return feet * 12 + (Number.isNaN(inches) ? 0 : inches)
  }
  const plain = parseFloat(raw.replace(',', '.'))
  return Number.isNaN(plain) ? null : plain
}
