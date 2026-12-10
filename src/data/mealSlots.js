/**
 * mealSlots.js — goNutriTrack · shared day structure (v1)
 *
 * ONE definition of the day's meal slots, used by HomeScreen and
 * Glp1Mode (and the meal-detail route). How many slots are visible
 * comes from the "Γεύματα ανά ημέρα" setting (4/5/6, default 4):
 *   4 meals: breakfast, snack, lunch, dinner
 *   5 meals: + snack2 (16:30)
 *   6 meals: + snack3 (21:00)
 *
 * Per slot: id, label (Greek display name — Home has no i18n yet,
 * so it uses label; when Home gets its i18n migration, label can
 * be dropped), labelKey (glp1Mode.meals.* — the i18n-aware screens
 * use t(labelKey); snack2/snack3 reuse the snack label), time
 * (planned time), kcal (Home example value), protein (GLP-1
 * example grams eaten; null = planned, not yet eaten — the row
 * renders muted with "Προγραμματισμένο · {time}" on GLP-1 and
 * kcal + "—" for time on Home).
 *
 * Example values: snack2 reuses the Home screen's original 180 kcal;
 * snack3's 150 kcal is preview example data (production loads the
 * real diary entry). Tile colours and icons stay per-screen — Home
 * and GLP-1 use different icons for the same slot.
 */
export const MEAL_SLOTS = [
  { id: 'breakfast', label: 'Πρωινό', labelKey: 'glp1Mode.meals.breakfast', time: '08:30', kcal: 620, protein: 22 },
  { id: 'snack', label: 'Σνακ', labelKey: 'glp1Mode.meals.snack', time: '11:00', kcal: 180, protein: 18 },
  { id: 'lunch', label: 'Μεσημεριανό', labelKey: 'glp1Mode.meals.lunch', time: '13:15', kcal: 890, protein: 35 },
  { id: 'dinner', label: 'Βραδινό', labelKey: 'glp1Mode.meals.dinner', time: '19:30', kcal: 340, protein: null },
  { id: 'snack2', label: 'Σνακ', labelKey: 'glp1Mode.meals.snack', time: '16:30', kcal: 180, protein: null },
  { id: 'snack3', label: 'Σνακ', labelKey: 'glp1Mode.meals.snack', time: '21:00', kcal: 150, protein: null },
]

export const MEALS_PER_DAY_DEFAULT = 4
export const MEALS_PER_DAY_OPTIONS = [4, 5, 6]

export function slotsFor(mealsPerDay) {
  return MEAL_SLOTS.slice(0, mealsPerDay)
}
