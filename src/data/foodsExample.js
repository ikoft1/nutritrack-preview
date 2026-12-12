/**
 * foodsExample.js — goNutriTrack · example food database (preview)
 *
 * Small example subset of the canonical Greek food database, for the
 * Food Search, Barcode and Voice flows. All values are EXAMPLES
 * (per 100g); in production they come from canonical_el (+ USDA /
 * Open Food Facts) with smart_default_portion_g per food.
 *
 * Food names are DATA (Greek display names) — never i18n keys.
 * prep drives the tile colour (the legend from the Food Search
 * mockup): grilled = green, boiled = blue, fried = red/orange
 * (fat warning), spit-roasted = orange, other = neutral.
 * barcode is an example EAN for the few packaged foods that have
 * one in this subset; most fresh foods have none.
 */
export const FOODS = [
  { id: 'chicken_grilled', name: 'Κοτόπουλο ψητό (στήθος)', kcal: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, prep: 'grilled', group: 'meat' },
  { id: 'chicken_boiled', name: 'Κοτόπουλο βραστό', kcal: 151, protein: 29, carbs: 0, fat: 3.5, fiber: 0, prep: 'boiled', group: 'meat' },
  { id: 'chicken_fried', name: 'Κοτόπουλο τηγανητό', kcal: 290, protein: 27, carbs: 8, fat: 18, fiber: 0, prep: 'fried', group: 'meat' },
  { id: 'chicken_spit', name: 'Κοτόπουλο σούβλας', kcal: 210, protein: 28, carbs: 0, fat: 10, fiber: 0, prep: 'spit', group: 'meat' },
  { id: 'chicken_burger', name: 'Μπιφτέκι κοτόπουλου', kcal: 220, protein: 20, carbs: 9, fat: 12, fiber: 1, prep: 'fried', group: 'meat' },
  { id: 'chicken_nuggets', name: 'Κοτομπουκιές', kcal: 296, protein: 16, carbs: 15, fat: 20, fiber: 1, prep: 'fried', group: 'meat' },
  { id: 'yogurt', name: 'Γιαούρτι στραγγιστό 2%', kcal: 59, protein: 10, carbs: 3.6, fat: 2, fiber: 0, prep: 'other', group: 'dairy', barcode: '5201001001234' },
  { id: 'oats', name: 'Βρώμη', kcal: 389, protein: 17, carbs: 66, fat: 7, fiber: 10, prep: 'other', group: 'grain', barcode: '5201001001235' },
  { id: 'egg', name: 'Αυγό βραστό', kcal: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, prep: 'boiled', group: 'egg' },
  { id: 'rice', name: 'Ρύζι βραστό', kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, prep: 'boiled', group: 'grain' },
  { id: 'salad', name: 'Σαλάτα πράσινη', kcal: 56, protein: 2, carbs: 6, fat: 3, fiber: 2.5, prep: 'other', group: 'veg' },
  { id: 'apple', name: 'Μήλο', kcal: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, prep: 'other', group: 'fruit' },
  { id: 'banana', name: 'Μπανάνα', kcal: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, prep: 'other', group: 'fruit' },
  { id: 'bread_whole', name: 'Ψωμί ολικής', kcal: 247, protein: 13, carbs: 41, fat: 3.4, fiber: 7, prep: 'other', group: 'grain' },
  { id: 'feta', name: 'Φέτα', kcal: 264, protein: 14, carbs: 4, fat: 21, fiber: 0, prep: 'other', group: 'cheese' },
  { id: 'salmon', name: 'Σολομός ψητός', kcal: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, prep: 'grilled', group: 'fish' },
  { id: 'beef', name: 'Μοσχάρι ψητό', kcal: 250, protein: 26, carbs: 0, fat: 15, fiber: 0, prep: 'grilled', group: 'meat' },
  { id: 'potato_boiled', name: 'Πατάτες βραστές', kcal: 87, protein: 2, carbs: 20, fat: 0.1, fiber: 1.8, prep: 'boiled', group: 'veg' },
  { id: 'potato_fried', name: 'Πατάτες τηγανητές', kcal: 312, protein: 3.4, carbs: 41, fat: 15, fiber: 3.8, prep: 'fried', group: 'veg' },
  { id: 'pasta', name: 'Μακαρόνια βραστά', kcal: 158, protein: 5.8, carbs: 31, fat: 0.9, fiber: 1.8, prep: 'boiled', group: 'grain' },
  { id: 'lentils', name: 'Φακές βραστές', kcal: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 8, prep: 'boiled', group: 'legume' },
  { id: 'almonds', name: 'Αμύγδαλα', kcal: 579, protein: 21, carbs: 22, fat: 50, fiber: 12, prep: 'other', group: 'nut', barcode: '5201001001236' },
  { id: 'olive_oil', name: 'Ελαιόλαδο', kcal: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, prep: 'other', group: 'oil' },
  { id: 'honey', name: 'Μέλι', kcal: 304, protein: 0.3, carbs: 82, fat: 0, fiber: 0.2, prep: 'other', group: 'other' },
  { id: 'milk', name: 'Γάλα 2%', kcal: 50, protein: 3.4, carbs: 4.8, fat: 2, fiber: 0, prep: 'other', group: 'dairy', barcode: '5201001001237' },
  { id: 'cottage', name: 'Τυρί cottage', kcal: 98, protein: 11, carbs: 3.4, fat: 4.3, fiber: 0, prep: 'other', group: 'cheese' },
  { id: 'tuna', name: 'Τόνος σε νερό', kcal: 116, protein: 26, carbs: 0, fat: 1, fiber: 0, prep: 'other', group: 'fish' },
]

// Recent searches (example data, session only in the screen).
export const RECENT_SEARCHES = ['γιαούρτι', 'βρώμη', 'αυγό']

// Recent foods for the add-meal sheet (the FoodDetail recents).
export const RECENT_FOODS = ['yogurt', 'oats', 'egg', 'chicken_grilled'].map(
  (id) => FOODS.find((f) => f.id === id)
)

// Greek-aware search: strip accents + lowercase, so "κοτοπουλο"
// matches "Κοτόπουλο" and "βρωμη" matches "Βρώμη".
export function normalizeGreek(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export function searchFoods(query, extraFoods = []) {
  const q = normalizeGreek(query)
  if (!q) return []
  return [...FOODS, ...extraFoods].filter((f) => normalizeGreek(f.name).includes(q))
}

export function findByBarcode(code, extraFoods = []) {
  const c = (code || '').trim()
  if (!c) return null
  return FOODS.find((f) => f.barcode === c) || extraFoods.find((f) => f.barcode === c) || null
}

// A user-added food (manual barcode add): the same per-100g shape
// as the example foods, plus custom: true and pendingDb — true when
// the user chose «Στη βάση» (queued for the future database), false
// for diary-only. The id is session-scoped; fiber defaults to 0
// (the manual form has no fiber field).
export function createCustomFood({ name, barcode, kcal, protein, carbs, fat, fiber = 0, pendingDb = false }) {
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: (name || '').trim(),
    barcode: (barcode || '').trim() || undefined,
    kcal, protein, carbs, fat, fiber,
    prep: 'other', group: 'other', custom: true, pendingDb,
  }
}

// Macros for a portion: per-100g values scaled to grams.
export function macrosFor(food, grams) {
  const scale = grams / 100
  const round1 = (n) => Math.round(n * 10) / 10
  return {
    kcal: Math.round(food.kcal * scale),
    protein: round1(food.protein * scale),
    carbs: round1(food.carbs * scale),
    fat: round1(food.fat * scale),
    fiber: round1(food.fiber * scale),
  }
}
