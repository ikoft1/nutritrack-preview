/**
 * progressFormat.js — goNutriTrack · shared formatting for Progress
 *
 * The small locale/number helpers every Progress screen used to
 * copy-paste (lang from ?lang=, Greek-first locales, 1-decimal
 * amounts, k-abbreviations, short dates). One home so the five
 * screens — and the shared components below them — format the
 * same number the same way. Pure functions, no React.
 */

export function langTag() {
  if (typeof window === 'undefined') return 'el'
  return new URLSearchParams(window.location.search).get('lang') || 'el'
}

export function localeFor(lang) {
  return lang === 'el' ? 'el-GR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'
}

// Amount with at most 1 decimal (99.1 -> "99,1", 117 -> "117").
export function fmtAmount(v, lang) {
  if (v == null) return '—'
  return Number(v).toLocaleString(localeFor(lang), { maximumFractionDigits: 1 })
}

// Amount with exactly `digits` decimals (99.1 -> "99,1" at 1 digit).
export function fmtNum(v, lang, digits = 1) {
  return Number(v).toLocaleString(localeFor(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits })
}

// Rounded integer with the locale's thousands separator.
export function fmtInt(v, lang) {
  return Math.round(v).toLocaleString(localeFor(lang))
}

// Thousands abbreviated: 10983 -> "11,0k" (el) / "11.0k" (en).
export function fmtK(v, lang) {
  return `${(v / 1000).toFixed(1).replace('.', lang === 'en' ? '.' : ',')}k`
}

// "5 Δεκ" — day + short month, no year.
export function fmtDateShort(dateStr, lang) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString(localeFor(lang), { day: 'numeric', month: 'short' })
}

// "5 Δεκ 2026" — day + short month + year.
export function fmtDate(dateStr, lang) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString(localeFor(lang), { day: 'numeric', month: 'short', year: 'numeric' })
}

// Narrow weekday ("Σ", "S", "S"...) for the 7-day chart labels.
export function weekdayNarrow(dateStr, lang) {
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString(localeFor(lang), { weekday: 'narrow' })
}
