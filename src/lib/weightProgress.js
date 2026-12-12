/**
 * weightProgress.js — goNutriTrack · Weight page computations
 *
 * Pure helpers ported from production (src/pages/WeightPage.jsx
 * and src/lib/mifflin.js weeksToGoal): the expected weight from
 * the weekly rate since the goal was set, the schedule status,
 * the weeks-to-goal estimate, and the current week's progress.
 * Production uses the real today for these; the preview example
 * is frozen in December 2026, so the "today" is an explicit date
 * string (EXAMPLE_TODAY) — the real values arrive when the
 * preview connects to Supabase.
 */

const DAY_MS = 86400000

export function toLocalDateStr(d) {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseDay(dateStr) {
  return new Date(`${dateStr}T00:00:00`)
}

// Full weeks from the current weight to the goal at the weekly
// rate (production lib/mifflin.js weeksToGoal: ceil of the
// remaining kilos over the weekly rate).
export function weeksToGoal(current, target, kgPerWeek) {
  if (!current || !target || !kgPerWeek) return null
  const diff = Math.abs(target - current)
  if (diff < 0.1) return 0
  return Math.ceil(diff / Math.abs(kgPerWeek))
}

// Expected weight today: start + rate * weeks since the goal was
// set. The program never passes the target (production clamps
// it to the target in both directions).
export function expectedWeight(start, kgPerWeek, goalStartDate, todayStr) {
  if (start == null || !kgPerWeek || !goalStartDate || !todayStr) return null
  const weeks = Math.max(0, (parseDay(todayStr) - parseDay(goalStartDate)) / (7 * DAY_MS))
  const raw = start + kgPerWeek * weeks
  return parseFloat(raw.toFixed(1))
}

export function clampExpected(expected, target, kgPerWeek) {
  if (expected == null || target == null) return expected
  return kgPerWeek < 0 ? Math.max(expected, target) : Math.min(expected, target)
}

// Schedule status vs the expected weight (production's
// progressStatus): on track within 0,3 kg, ahead when losing
// faster than the program, otherwise behind by the gap.
export function progressStatus(current, expected, start, kgPerWeek) {
  if (expected == null || current == null || start == null) return null
  if (Math.abs(expected - start) <= 0.1) return null
  const diff = Math.abs(current - expected)
  if (diff <= 0.3) return { key: 'onTrack', diff: 0 }
  if ((kgPerWeek < 0 && current < expected) || (kgPerWeek > 0 && current > expected))
    return { key: 'ahead', diff }
  return { key: 'behind', diff }
}

// Current week's progress (production's weeklyData, current week
// only): the Monday–Sunday label, the change inside the week
// (null when the week has no weighing yet) and the target change
// for the days elapsed so far.
export function weeklyProgress(logs, kgPerWeek, todayStr, lang) {
  if (kgPerWeek === 0 || !todayStr) return null
  const today = parseDay(todayStr)
  const dayOfWeek = today.getDay() || 7
  const monday = new Date(today)
  monday.setDate(today.getDate() - (dayOfWeek - 1))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  const mondayStr = toLocalDateStr(monday)
  const sundayStr = toLocalDateStr(sunday)
  const todayNorm = toLocalDateStr(today)
  const sorted = [...logs].sort((a, b) => (a.date < b.date ? -1 : 1))
  const weekLogs = sorted.filter((l) => l.date >= mondayStr && l.date <= sundayStr)
  const prevLog = sorted.filter((l) => l.date < mondayStr).slice(-1)[0]
  if (!weekLogs.length && !prevLog) return null
  const endDate = sundayStr < todayNorm ? sunday : today
  const daysElapsed = Math.max(1, Math.round((endDate - monday) / DAY_MS) + 1)
  const daysInWeek = Math.min(daysElapsed, 7)
  const target = parseFloat(((kgPerWeek / 7) * daysInWeek).toFixed(2))
  let actual = null
  if (weekLogs.length > 0) {
    if (prevLog) actual = parseFloat((weekLogs[weekLogs.length - 1].weight - prevLog.weight).toFixed(1))
    else if (weekLogs.length >= 2) actual = parseFloat((weekLogs[weekLogs.length - 1].weight - weekLogs[0].weight).toFixed(1))
  }
  const locale = lang === 'el' ? 'el-GR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'
  const label = `${monday.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} – ${sunday.toLocaleDateString(locale, { day: 'numeric', month: 'short' })}`
  return { label, actual, target }
}
