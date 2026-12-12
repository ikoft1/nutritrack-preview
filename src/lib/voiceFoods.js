/**
 * voiceFoods.js — goNutriTrack · match spoken words to foods (preview)
 *
 * Pure matcher, no browser API here: parseVoiceFoods(transcript,
 * foods) returns the foods whose name contains a spoken word
 * (Greek-accent-insensitive). The component owns the
 * SpeechRecognition wiring; where the API is missing it shows the
 * unsupported state instead of pretending to listen.
 */
import { normalizeGreek } from '../data/foodsExample'

// Words too short or generic to match on (they would match
// everything: "και", "με", "το", "μου", "λίγο", "θέλω").
const STOP_WORDS = new Set([
  'και', 'με', 'το', 'τη', 'τα', 'του', 'της', 'των', 'μου', 'μας',
  'λίγο', 'λίγη', 'θέλω', 'βάλε', 'γράψε', 'φαγα', 'έφαγα', 'για',
  'στο', 'στη', 'στον', 'από', 'ένα', 'μια', 'μία', 'δύο', 'τρία',
])

function foodWords(food) {
  return normalizeGreek(food.name).split(/[^a-zα-ω]+/i).filter((w) => w.length > 2)
}

export function parseVoiceFoods(transcript, foods) {
  const spoken = normalizeGreek(transcript).split(/[^a-zα-ω]+/i).filter((w) => w.length > 2 && !STOP_WORDS.has(w))
  if (spoken.length === 0) return []
  const found = []
  for (const food of foods) {
    const words = foodWords(food)
    // Match when a spoken word equals a food word, or one contains
    // the other (so "κοτόπουλο" matches "Κοτόπουλο ψητό" and
    // "κοτομπουκιές" matches "Κοτομπουκιές").
    const hit = words.some((fw) => spoken.some((sw) => fw === sw || fw.includes(sw) || sw.includes(fw)))
    if (hit) found.push(food)
  }
  return found
}
