/**
 * progressExample.js — goNutriTrack · example data for the Progress block
 *
 * His real values from the live production screenshots (11 Dec 2026):
 * 99,1 kg, -17,9 kg since 24 May, target 90 kg, 134 sets in 7 days,
 * 1.569 kcal/day average, goals 1.899 kcal / 178g protein / 3,5 L water.
 * Preview state resets on reload like the rest of the preview: the
 * weight/measurement logs live in App state (add/delete works), the
 * daily stats and micronutrients are static example data.
 *
 * The daily-stats table ends on 2026-12-11 (today, a Friday) so the
 * last 7 entries match the Stats screenshot exactly: Σα 1,8k, Κυ 1,4k,
 * Δε 1,6k, Τρ 1,5k, Τε 1,6k, Πέ 1,8k, Πα 1,2k — sum 10.983 kcal,
 * average 1.569, protein average 150g, water average 3,0 L.
 * Screens slice the last N entries for the 7/14/30-day periods, so
 * the data never depends on the real calendar date.
 */

// Today's macro progress (hub strip): % of goal reached so far.
export const TODAY_MACROS = {
  kcalPct: 62,
  proteinPct: 66,
  carbsPct: 81,
  fatPct: 39,
  fiberPct: 63,
  remainingKcal: 718,
}

// His real goals, from the Stats screenshot (not the GoalsMacros
// example defaults of 2.370 kcal / 144g — those are placeholder
// defaults; these are the goals his account actually uses).
export const PROGRESS_GOALS = { kcal: 1899, protein: 178, carbs: 164, fat: 59, fiber: 30, waterMl: 3500 }

// 7-day muscle volume, from the muscle-map screenshot (134 sets).
export const MUSCLE_VOLUME = {
  chest: 13,
  back: 18,
  shoulders: 27,
  arms: 14,
  core: 35,
  legs: 27,
}

export const TARGET_WEIGHT_KG = 90
export const KG_PER_WEEK = -0.5

// The goal was set when the example journey started (24 May 2026,
// first weighing) — production's goal_start_date, against which
// the expected ("Πρόγραμμα") weight is computed. The example's
// frozen "today" is 12 Dec 2026 (the daily-stats table ends
// 11 Dec): the expected weight and the weekly section are
// computed against it so the example never depends on the real
// calendar date. The real values (height, rate, goal start) arrive
// when the preview connects to Supabase — until then the example
// rate (−0,5 kg/week, from PersonalInfo) and height (175 cm)
// stay the preview's example data.
export const GOAL_START_DATE = '2026-05-24'
export const EXAMPLE_TODAY = '2026-12-12'

// Weight logs, oldest first (the chart reads them in this order;
// the history list reverses them). 117,0 on 24 May → 99,1 on 5 Dec
// is -17,9 kg, matching the hub card.
export const INITIAL_WEIGHT_LOGS = [
  { id: 'w1', date: '2026-05-24', weight: 117.0 },
  { id: 'w2', date: '2026-06-07', weight: 116.2 },
  { id: 'w3', date: '2026-06-28', weight: 114.8 },
  { id: 'w4', date: '2026-07-12', weight: 112.5 },
  { id: 'w5', date: '2026-08-01', weight: 110.3 },
  { id: 'w6', date: '2026-08-16', weight: 108.9 },
  { id: 'w7', date: '2026-09-01', weight: 106.4 },
  { id: 'w8', date: '2026-09-15', weight: 105.2 },
  { id: 'w9', date: '2026-10-01', weight: 103.8 },
  { id: 'w10', date: '2026-10-15', weight: 102.1 },
  { id: 'w11', date: '2026-10-24', weight: 101.3 },
  { id: 'w12', date: '2026-11-08', weight: 100.6 },
  { id: 'w13', date: '2026-11-22', weight: 100.2 },
  { id: 'w14', date: '2026-12-05', weight: 99.1 },
]

// Measurement logs, oldest first. Latest: waist 88, hips 102
// (the production example) → WHR 0,86.
export const INITIAL_MEASUREMENT_LOGS = [
  { id: 'm1', date: '2026-09-01', waist: 94, hips: 106, chest: 112, arm: 38, thigh: 62 },
  { id: 'm2', date: '2026-10-01', waist: 91, hips: 104, chest: 110, arm: 37, thigh: 60 },
  { id: 'm3', date: '2026-11-01', waist: 89, hips: 103, chest: 109, arm: 37, thigh: 59 },
  { id: 'm4', date: '2026-12-01', waist: 88, hips: 102, chest: 108, arm: 36, thigh: 58 },
]

// Daily nutrition, oldest first, ending 2026-12-11. The last 7
// rows are the Stats screenshot values; the earlier rows follow
// the same weekly rhythm (weekends a little higher) so the
// 14/30-day aggregates and the weekend insight have real shape.
export const DAILY_STATS = [
  { date: '2026-11-12', kcal: 1710, protein: 150, carbs: 126, fat: 40, fiber: 24, waterMl: 3000 },
  { date: '2026-11-13', kcal: 1230, protein: 142, carbs: 108, fat: 34, fiber: 20, waterMl: 2800 },
  { date: '2026-11-14', kcal: 1960, protein: 156, carbs: 140, fat: 47, fiber: 26, waterMl: 3200 },
  { date: '2026-11-15', kcal: 1560, protein: 140, carbs: 122, fat: 40, fiber: 22, waterMl: 2900 },
  { date: '2026-11-16', kcal: 1590, protein: 149, carbs: 122, fat: 39, fiber: 25, waterMl: 3100 },
  { date: '2026-11-17', kcal: 1470, protein: 146, carbs: 119, fat: 37, fiber: 23, waterMl: 2900 },
  { date: '2026-11-18', kcal: 1650, protein: 153, carbs: 127, fat: 41, fiber: 26, waterMl: 3300 },
  { date: '2026-11-19', kcal: 1740, protein: 155, carbs: 129, fat: 42, fiber: 25, waterMl: 3000 },
  { date: '2026-11-20', kcal: 1290, protein: 143, carbs: 110, fat: 35, fiber: 21, waterMl: 2900 },
  { date: '2026-11-21', kcal: 1980, protein: 158, carbs: 142, fat: 48, fiber: 27, waterMl: 3200 },
  { date: '2026-11-22', kcal: 1470, protein: 141, carbs: 117, fat: 38, fiber: 22, waterMl: 2900 },
  { date: '2026-11-23', kcal: 1610, protein: 151, carbs: 124, fat: 40, fiber: 25, waterMl: 3100 },
  { date: '2026-11-24', kcal: 1530, protein: 147, carbs: 121, fat: 38, fiber: 24, waterMl: 3000 },
  { date: '2026-11-25', kcal: 1670, protein: 154, carbs: 128, fat: 41, fiber: 26, waterMl: 3300 },
  { date: '2026-11-26', kcal: 1790, protein: 157, carbs: 131, fat: 43, fiber: 27, waterMl: 3100 },
  { date: '2026-11-27', kcal: 1210, protein: 144, carbs: 109, fat: 34, fiber: 20, waterMl: 2800 },
  { date: '2026-11-28', kcal: 1890, protein: 160, carbs: 135, fat: 45, fiber: 28, waterMl: 3300 },
  { date: '2026-11-29', kcal: 1490, protein: 142, carbs: 118, fat: 38, fiber: 23, waterMl: 3000 },
  { date: '2026-11-30', kcal: 1630, protein: 152, carbs: 125, fat: 40, fiber: 25, waterMl: 3100 },
  { date: '2026-12-01', kcal: 1550, protein: 148, carbs: 122, fat: 39, fiber: 24, waterMl: 3000 },
  { date: '2026-12-02', kcal: 1680, protein: 154, carbs: 129, fat: 42, fiber: 26, waterMl: 3200 },
  { date: '2026-12-03', kcal: 1760, protein: 156, carbs: 130, fat: 43, fiber: 26, waterMl: 3100 },
  { date: '2026-12-04', kcal: 1250, protein: 143, carbs: 111, fat: 35, fiber: 21, waterMl: 2900 },
  { date: '2026-12-05', kcal: 1840, protein: 155, carbs: 130, fat: 42, fiber: 24, waterMl: 3100 },
  { date: '2026-12-06', kcal: 1420, protein: 138, carbs: 118, fat: 36, fiber: 21, waterMl: 2800 },
  { date: '2026-12-07', kcal: 1640, protein: 152, carbs: 125, fat: 40, fiber: 26, waterMl: 3200 },
  { date: '2026-12-08', kcal: 1510, protein: 148, carbs: 120, fat: 38, fiber: 23, waterMl: 2900 },
  { date: '2026-12-09', kcal: 1620, protein: 154, carbs: 128, fat: 41, fiber: 25, waterMl: 3300 },
  { date: '2026-12-10', kcal: 1780, protein: 158, carbs: 132, fat: 44, fiber: 27, waterMl: 3000 },
  { date: '2026-12-11', kcal: 1173, protein: 145, carbs: 105, fat: 33, fiber: 19, waterMl: 2900 },
]

// Micronutrients for today, from the hub screenshots. pct is the
// share of the daily target (null = no value yet, shown as —);
// amount rows show a quantity instead of a percentage.
export const MICRO_VITAMINS = [
  { code: 'vitA', pct: 81 },
  { code: 'vitC', pct: 164 },
  { code: 'vitD', pct: 1 },
  { code: 'vitE', pct: 6 },
  { code: 'vitK', pct: 1 },
  { code: 'b1', pct: 76 },
  { code: 'b2', pct: 126 },
  { code: 'b3', pct: 76 },
  { code: 'b5', pct: 16 },
  { code: 'b6', pct: 73 },
  { code: 'b12', pct: 253 },
  { code: 'folateTotal', pct: 72 },
  { code: 'folateNatural', amount: 168, unit: 'µg' },
  { code: 'folateSynthetic', amount: 29.4, unit: 'µg' },
  { code: 'choline', pct: 16 },
  { code: 'betaCarotene', amount: 3387, unit: 'µg' },
  { code: 'retinol', pct: null },
  { code: 'folateDfe', amount: 42, unit: 'µg' },
]

export const MICRO_MINERALS = [
  { code: 'calcium', pct: 95 },
  { code: 'iron', pct: 93 },
  { code: 'magnesium', pct: 70 },
  { code: 'phosphorus', pct: 216 },
  { code: 'potassium', pct: 82 },
  { code: 'zinc', pct: 120 },
  { code: 'copper', pct: 0 },
  { code: 'manganese', pct: 56 },
  { code: 'selenium', pct: 193 },
  { code: 'chromium', pct: null },
]

// Daily limits (not targets to hit): sodium, saturated fat,
// trans fat, cholesterol, sugars.
export const MICRO_LIMITS = [
  { code: 'sodium', pct: 67 },
  { code: 'satFat', pct: 47 },
  { code: 'transFat', pct: 3 },
  { code: 'cholesterol', pct: 50 },
  { code: 'sugars', amount: 40.5, unit: 'g' },
  { code: 'addedSugars', pct: null },
  { code: 'freeSugars', pct: null },
]

// Collapsed groups (their values are example data — the
// screenshots show them closed, with only the counts visible).
export const MICRO_FATS = [
  { code: 'omega3', amount: 1.8, unit: 'g' },
  { code: 'omega6', amount: 9.2, unit: 'g' },
  { code: 'epa', amount: 0.2, unit: 'g' },
  { code: 'dha', amount: 0.3, unit: 'g' },
  { code: 'ala', amount: 1.1, unit: 'g' },
  { code: 'mufa', amount: 24.6, unit: 'g' },
  { code: 'pufa', amount: 12.4, unit: 'g' },
]

// The 18 individual amino acids (production lib/micros/targets.js
// order and codes). Production defines no DRI targets for them
// (DRI is g/kg body weight — see the note under the group), so
// they render as amounts only, no %. Example amounts: standard
// amino-acid composition of mixed dietary protein, scaled to sum
// to the example day's 112 g amino-acid total (6.0 + 6.0 + 10.8 +
// 1.8 + 19.2 + 5.4 + 3.0 + 5.4 + 9.6 + 7.8 + 3.0 + 5.4 + 6.0 +
// 5.4 + 4.8 + 1.5 + 4.2 + 6.6 = 111.9 g).
export const MICRO_PROTEIN = [
  { code: 'aa_alanine', amount: 6.0, unit: 'g' },
  { code: 'aa_arginine', amount: 6.0, unit: 'g' },
  { code: 'aa_aspartic', amount: 10.8, unit: 'g' },
  { code: 'aa_cystine', amount: 1.8, unit: 'g' },
  { code: 'aa_glutamic', amount: 19.2, unit: 'g' },
  { code: 'aa_glycine', amount: 5.4, unit: 'g' },
  { code: 'aa_histidine', amount: 3.0, unit: 'g' },
  { code: 'aa_isoleucine', amount: 5.4, unit: 'g' },
  { code: 'aa_leucine', amount: 9.6, unit: 'g' },
  { code: 'aa_lysine', amount: 7.8, unit: 'g' },
  { code: 'aa_methionine', amount: 3.0, unit: 'g' },
  { code: 'aa_phenylalanine', amount: 5.4, unit: 'g' },
  { code: 'aa_proline', amount: 6.0, unit: 'g' },
  { code: 'aa_serine', amount: 5.4, unit: 'g' },
  { code: 'aa_threonine', amount: 4.8, unit: 'g' },
  { code: 'aa_tryptophan', amount: 1.5, unit: 'g' },
  { code: 'aa_tyrosine', amount: 4.2, unit: 'g' },
  { code: 'aa_valine', amount: 6.6, unit: 'g' },
]

export const MICRO_CARBS = [
  { code: 'sugars', amount: 40.5, unit: 'g' },
  { code: 'fiber', amount: 19, unit: 'g' },
  { code: 'starch', amount: 68, unit: 'g' },
  { code: 'insolubleFiber', amount: 13, unit: 'g' },
  { code: 'solubleFiber', amount: 6, unit: 'g' },
]

export const MICRO_OTHER = [
  { code: 'water', amount: 2400, unit: 'ml' },
  { code: 'ash', amount: 8.1, unit: 'g' },
  { code: 'alcohol', amount: 0, unit: 'g' },
  { code: 'caffeine', amount: 85, unit: 'mg' },
  { code: 'polyphenols', amount: 210, unit: 'mg' },
  { code: 'energyKj', amount: 6570, unit: 'kJ' },
]

export const MICRO_COVERAGE = { covered: 10, total: 10, foods: 10 }
