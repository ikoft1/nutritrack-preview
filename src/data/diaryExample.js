/**
 * diaryExample.js — goNutriTrack · today's diary (preview, App state)
 *
 * The diary is the day's logged foods per meal slot. It lives in
 * App state (like gymWorkouts / weightLogs) and resets on reload;
 * in production it comes from Supabase meal_logs. All values are
 * EXAMPLES.
 *
 * Shape: { [slotId]: { foods: [{ id, name, grams, kcal, protein,
 * carbs, fat, fiber }] } } — dinner starts empty (planned, not
 * yet eaten); the slot table's planned kcal is shown until the
 * first food is logged there.
 *
 * Seed totals (close to the slot table's example kcal, so the
 * Home rows barely move): breakfast 603, snack 180, lunch 888,
 * dinner planned 340. The Home ring / macro cards keep their own
 * established example constants (2.030 kcal, 96g protein) — those
 * are screen-level example data, not diary sums.
 */
export const INITIAL_DIARY = {
  breakfast: {
    foods: [
      { id: 'd-b1', name: 'Βρώμη', grams: 100, kcal: 389, protein: 17, carbs: 66, fat: 7, fiber: 10 },
      { id: 'd-b2', name: 'Αυγό βραστό', grams: 100, kcal: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0 },
      { id: 'd-b3', name: 'Γιαούρτι στραγγιστό 2%', grams: 100, kcal: 59, protein: 10, carbs: 3.6, fat: 2, fiber: 0 },
    ],
  },
  snack: {
    foods: [
      { id: 'd-s1', name: 'Μήλο', grams: 150, kcal: 78, protein: 0.5, carbs: 21, fat: 0.3, fiber: 3.6 },
      { id: 'd-s2', name: 'Αμύγδαλα', grams: 15, kcal: 87, protein: 3.2, carbs: 3.3, fat: 7.5, fiber: 1.8 },
      { id: 'd-s3', name: 'Γιαούρτι στραγγιστό 2%', grams: 25, kcal: 15, protein: 2.5, carbs: 0.9, fat: 0.5, fiber: 0 },
    ],
  },
  lunch: {
    foods: [
      { id: 'd-l1', name: 'Κοτόπουλο ψητό (στήθος)', grams: 150, kcal: 248, protein: 46.5, carbs: 0, fat: 5.4, fiber: 0 },
      { id: 'd-l2', name: 'Ρύζι βραστό', grams: 200, kcal: 260, protein: 5.4, carbs: 56, fat: 0.6, fiber: 0.8 },
      { id: 'd-l3', name: 'Σαλάτα πράσινη', grams: 100, kcal: 56, protein: 2, carbs: 6, fat: 3, fiber: 2.5 },
      { id: 'd-l4', name: 'Ελαιόλαδο', grams: 10, kcal: 88, protein: 0, carbs: 0, fat: 10, fiber: 0 },
      { id: 'd-l5', name: 'Ψωμί ολικής', grams: 60, kcal: 148, protein: 7.8, carbs: 24.6, fat: 2, fiber: 4.2 },
      { id: 'd-l6', name: 'Φέτα', grams: 30, kcal: 79, protein: 4.2, carbs: 1.2, fat: 6.3, fiber: 0 },
      { id: 'd-l7', name: 'Αγγούρι', grams: 60, kcal: 9, protein: 0.4, carbs: 2.2, fat: 0.1, fiber: 0.3 },
    ],
  },
  dinner: { foods: [] },
  snack2: { foods: [] },
  snack3: { foods: [] },
}

export function sumFoods(foods) {
  const out = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  for (const f of foods || []) {
    out.kcal += f.kcal || 0
    out.protein += f.protein || 0
    out.carbs += f.carbs || 0
    out.fat += f.fat || 0
    out.fiber += f.fiber || 0
  }
  out.protein = Math.round(out.protein * 10) / 10
  out.carbs = Math.round(out.carbs * 10) / 10
  out.fat = Math.round(out.fat * 10) / 10
  out.fiber = Math.round(out.fiber * 10) / 10
  return out
}

// A slot's display totals: the logged foods when there are any,
// otherwise the slot table's planned values (planned meals keep
// showing their planned kcal, like Home does today).
export function slotTotals(diary, slot) {
  const foods = (diary && diary[slot.id] && diary[slot.id].foods) || []
  if (foods.length > 0) return { ...sumFoods(foods), eaten: true }
  return {
    kcal: slot.kcal, protein: slot.protein, carbs: null, fat: null, fiber: null, eaten: false,
  }
}
