/**
 * coachTemplates.js — goNutriTrack · Coach save-as-template parsing (v1)
 *
 * Ported from production CoachPage.jsx (saveAsTemplate /
 * parseWorkoutFromMessage / parseWeeklyProgram /
 * extractTitleFromMessage / sanitizeExercises / isWeeklyProgram):
 * the Coach's AI messages are parsed back into gym templates.
 * No Supabase here — the caller saves the planned templates
 * through App's saveGymTemplate (App state, resets on reload).
 *
 * Preview adaptations, all deliberate:
 * - No emoji literals anywhere (the preview has zero literal
 *   emoji). Production's title cleaner strips emoji chars; here
 *   surrogate pairs are stripped instead, which covers them.
 * - Section detection covers all 6 languages (production only
 *   matches Greek/English headers). The AI is told to write the
 *   headers in the user's language (see coachProgramInstructions),
 *   so the German/French/Spanish/Arabic headers must parse too.
 * - GPS cardio (Outdoor Walk/Run/Cycling) is skipped, like
 *   production's template picker.
 * - planTemplatesFromMessage() is new: it holds production's
 *   confirmSaveTemplate branching (weekly → one template per
 *   day; weekly detected but no split → single-template
 *   fallback; single-day → one template) so the screen's save
 *   handler stays thin and the branching is unit-testable.
 * - coachProgramInstructions() holds production's system-prompt
 *   sections 11 (WORKOUT PROGRAMS) and 12 (EXERCISE NAMES):
 *   the instruction that the AI must use ONLY the exact
 *   exercise names, with the names list built from this
 *   preview's exercisesDB (DATA, never i18n keys). It plugs
 *   into the system prompt when the real /coach call is wired
 *   (production's buildSystemPrompt); the preview Coach is
 *   presentational until then, so nothing calls it yet.
 *
 * Exercise names are DATA (production's exercisesDB names).
 */
import { EXERCISES } from './exercisesDB'

// ── Day-name maps for ALL languages (weekly template splitting) ────
// Byte-identical to production's DAY_NAMES.
const DAY_NAMES = {
  el: ['Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο', 'Κυριακή'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  de: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
  fr: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
  es: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
  ar: ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'],
}
export const ALL_DAY_NAMES = Object.values(DAY_NAMES).flat()
// "Ημέρα 1 / Day 1 / Tag 1 / Jour 1 / Día 1"
export const DAY_NUM_RE = /(?:ημέρα|day|tag|jour|d[ií]a|يوم)\s*\d/i

// Section headers in the user's language, for the system-prompt
// instruction and for the parser's section detection below.
const SECTION_HEADERS = {
  el: { warmup: 'Ζέσταμα', main: 'Κύριο', cooldown: 'Αποθεραπεία' },
  en: { warmup: 'Warm-up', main: 'Main', cooldown: 'Cool-down' },
  de: { warmup: 'Aufwärmen', main: 'Hauptteil', cooldown: 'Abwärmen' },
  fr: { warmup: 'Échauffement', main: 'Principal', cooldown: 'Récupération' },
  es: { warmup: 'Calentamiento', main: 'Principal', cooldown: 'Enfriamiento' },
  ar: { warmup: 'الإحماء', main: 'التمرين الرئيسي', cooldown: 'التهدئة' },
}

// A line counts as a program exercise ONLY if it has workout
// structure (sets×reps, sets/reps, or minutes/sec). This keeps
// prose mentions of exercise names (refusals, explanations)
// out of the parse.
const hasStructure = (line) =>
  /\d+\s*[×x]\s*\d+/.test(line)
  || /(\d+)\s*(?:sets?|σετ|séries?|series)/i.test(line)
  || /(\d+)\s*(?:reps?|επαν|répét|repet)/i.test(line)
  || /(\d+)\s*(?:λεπτ|min|sec|δευτερ)/i.test(line)

// Section detection, all 6 languages (production: Greek/English
// only). Each alternative is a word the AI writes for that
// section header in one of the six languages.
const WARMUP_RE = /ζέσταμα|warm.?up|warmup|aufwärmen|aufwarmen|échauffement|echauffement|calentamiento|الإحماء|إحماء/i
const COOLDOWN_RE = /cool.?down|αποθεραπ|stretching|διατάσ|abwärmen|abwarmen|récupération|recuperation|enfriamiento|التهدئة|تهدئة/i
const MAIN_RE = /κύριο|main|κεντρικ|principal|haupt|الرئيسي|رئيسي/i
const HAS_EXPLICIT_MAIN_RE = /κύριο|main|κεντρικ|رئيسي|principal|haupt/i

// Warm-up names the AI is told to use (production's
// WARMUP_NAMES): a non-warmup exercise seen while the current
// section is warmup (and no explicit "Main" header exists)
// ends the warm-up — the section auto-advances to main (or to
// cool-down, when the exercise is a cool-down stretch — see
// below). Foam Rolling used to be here; it moved to the
// 'cooldown' category (2026-12-11), so it no longer belongs.
const WARMUP_NAMES = ['light cardio warm-up', 'dynamic warm-up', 'mobility drills', 'kettlebell halo', 'kettlebell around the world']

// Takes sets/reps/kg/time AND ranges (8-12, 5-8 minutes) from
// one structured line. Reps keeps the LOWER end, repsMax the
// upper (or null). Timed exercises keep seconds in reps.
const parseParams = (line, ex) => {
  const setsMatch = line.match(/(\d+)\s*[×x]\s*\d+/) || line.match(/(\d+)\s*(?:sets?|σετ)/i)
  const kgMatch = line.match(/(\d+(?:\.\d+)?)\s*kg/i)
  const isTimed = ex.timed || /λεπτ|min|sec|δευτερ/i.test(line)

  let reps = ex.timed ? 30 : 10
  let repsMax = null

  if (isTimed) {
    const minsRange = line.match(/(\d+)\s*[-–—]\s*(\d+)\s*(?:λεπτ|min)/i)
    const minsMatch = line.match(/(\d+)\s*(?:λεπτ|min)/i)
    const secMatch = line.match(/(\d+)\s*(?:sec|δευτερ)/i)
    if (minsRange) { reps = parseInt(minsRange[1], 10) * 60; repsMax = parseInt(minsRange[2], 10) * 60 }
    else if (minsMatch) { reps = parseInt(minsMatch[1], 10) * 60 }
    else if (secMatch) { reps = parseInt(secMatch[1], 10) }
  } else {
    // Range reps: "4×8-12" or "8-12 reps/επαν".
    const repsRange = line.match(/[×x]\s*(\d+)\s*[-–—]\s*(\d+)/)
      || line.match(/(\d+)\s*[-–—]\s*(\d+)\s*(?:reps?|επαν)/i)
    const repsMatch = line.match(/\d+\s*[×x]\s*(\d+)/) || line.match(/(\d+)\s*(?:reps?|επαν)/i)
    if (repsRange) { reps = parseInt(repsRange[1], 10); repsMax = parseInt(repsRange[2], 10) }
    else if (repsMatch) { reps = parseInt(repsMatch[1], 10) }
  }

  return {
    sets: setsMatch ? parseInt(setsMatch[1], 10) : (isTimed ? 1 : 3),
    reps,
    repsMax,
    kg: kgMatch ? parseFloat(kgMatch[1]) : 0,
  }
}

// ── Parse workout exercises from an AI message (section-aware) ─────
export function parseWorkoutFromMessage(msgContent) {
  const found = []
  const lines = (msgContent || '').split(/\n|<br\/?>/)
  let currentSection = 'main'

  // If the AI wrote an explicit "Main" header, trust the headers
  // and do NOT auto-advance inside warmup (otherwise warmup
  // exercises outside WARMUP_NAMES would slip into main — e.g.
  // Kettlebell Halo / Around the World).
  const hasExplicitMain = HAS_EXPLICIT_MAIN_RE.test(msgContent || '')

  for (const line of lines) {
    // "---" is a section separator (warmup --- main --- cooldown).
    // Auto-advance: the AI does not always write an explicit
    // "Main" header, so follow the natural warmup → main →
    // cooldown flow.
    if (line.trim() === '---') {
      if (currentSection === 'warmup') currentSection = 'main'
      else if (currentSection === 'main') currentSection = 'cooldown'
      continue
    }

    const lineLower = line.toLowerCase()
    const structured = hasStructure(line)

    // Section detection: always switch section, but skip as a
    // bare header ONLY if the line has no structure. If it has
    // structure (e.g. "Light Cardio Warm-up — 5-8 minutes"), keep
    // the section AND parse it as an exercise below.
    if (WARMUP_RE.test(lineLower)) {
      currentSection = 'warmup'
      if (!structured) continue
    } else if (COOLDOWN_RE.test(lineLower)) {
      currentSection = 'cooldown'
      if (!structured) continue
    } else if (MAIN_RE.test(lineLower)) {
      currentSection = 'main'
      if (!structured) continue
    }

    // Ignore lines without workout structure (prose, disclaimers,
    // table headers).
    if (!structured) continue

    // One line can hold SEVERAL exercises separated by commas
    // ("A 3×12, B 3×15, Plank 3×30sec, ..."). Split into segments
    // so each exercise parses alone — otherwise only one per line
    // was kept AND reps were polluted by a neighbouring exercise
    // (e.g. the Plank's "30-45sec" made "Lateral Raise 3×45").
    const segments = line.split(/[,،]/) // Latin + Arabic comma
    let matched = false
    for (const seg of segments) {
      if (!hasStructure(seg)) continue
      const segNorm = seg.toLowerCase().replace(/[-–—]/g, ' ')

      // Pick the LONGEST matching name so "Romanian Deadlift"
      // does not become "Deadlift" and "Incline Bench Press"
      // does not become "Bench Press" (substring collision).
      let best = null
      for (const ex of EXERCISES) {
        if (ex.gps) continue
        const exNameNorm = ex.name.toLowerCase().replace(/[-–—]/g, ' ')
        if (segNorm.includes(exNameNorm) && (!best || exNameNorm.length > best.len)) {
          best = { ex, len: exNameNorm.length }
        }
      }

      if (best) {
        const ex = best.ex
        // Auto-advance: in "warmup" but the exercise is NOT a
        // warm-up (nor timed cardio) → the warm-up is over. A
        // cool-down exercise ends it in the cool-down section,
        // anything else in "main". Needed because the AI does
        // not always write an explicit "Main" header in weekly
        // programs. A cool-down exercise seen while the current
        // section is "main" (and no explicit Main header
        // exists) advances to cool-down the same way.
        if (currentSection === 'warmup' && !hasExplicitMain && !WARMUP_NAMES.includes(ex.name.toLowerCase())) {
          currentSection = ex.category === 'cooldown' ? 'cooldown' : 'main'
        } else if (currentSection === 'main' && !hasExplicitMain && ex.category === 'cooldown') {
          currentSection = 'cooldown'
        }
        if (!found.find((f) => f.exercise_id === ex.id && f.section === currentSection)) {
          const p = parseParams(seg, ex) // params from THIS segment, not the whole line
          found.push({
            exercise_id: ex.id,
            name: ex.name,
            sets: p.sets,
            reps: p.reps,
            repsMax: p.repsMax,
            kg: p.kg,
            timed: ex.timed || false,
            noKg: ex.noKg || false,
            section: currentSection,
          })
        }
        matched = true
      }
    }

    // Fallback: a cool-down line with a time but no known
    // exercise name → Cool-down Stretch.
    if (!matched && currentSection === 'cooldown' && !found.find((f) => f.exercise_id === 'cooldown_stretch')) {
      const minsRange = line.match(/(\d+)\s*[-–—]\s*(\d+)\s*(?:λεπτ|min)/i)
      const minsMatch = line.match(/(\d+)\s*(?:λεπτ|min)/i)
      found.push({
        exercise_id: 'cooldown_stretch',
        name: 'Cool-down Stretch',
        sets: 1,
        reps: minsRange ? parseInt(minsRange[1], 10) * 60 : minsMatch ? parseInt(minsMatch[1], 10) * 60 : 300,
        repsMax: minsRange ? parseInt(minsRange[2], 10) * 60 : null,
        kg: 0, timed: true, noKg: true,
        section: 'cooldown',
      })
    }
  }
  return found
}

// ── Check if a message is a workout program ─────────────────────────
export function isProgramMessage(msgContent) {
  return parseWorkoutFromMessage(msgContent).length >= 2
}

// ── Extract a suggested template title from an AI message ──────────
// First clean line of 6–80 chars, skipping lines with sets×reps
// or kg; otherwise the caller's fallback (default 'Πρόγραμμα
// AI Coach'). Surrogate pairs are stripped (covers emoji,
// which the preview never stores as literals).
export function extractTitleFromMessage(msgContent, fallback) {
  const lines = (msgContent || '').split(/\n|<br\/?>/)
  for (const line of lines) {
    const clean = line.replace(/[\uD800-\uDFFF]/g, '').replace(/[\*#\-]/g, '').trim()
    if (clean.length > 5 && clean.length < 80 && !clean.includes('×') && !clean.includes('kg')) {
      return clean
    }
  }
  return fallback
}

// ── Detect if a message is a weekly program (multiple day sections) ─
export function isWeeklyProgram(msgContent) {
  const lower = (msgContent || '').toLowerCase()
  const namedDays = ALL_DAY_NAMES.filter((d) => lower.includes(d.toLowerCase())).length
  const numberedDays = (msgContent.match(new RegExp(DAY_NUM_RE, 'gi')) || []).length
  return namedDays >= 2 || numberedDays >= 2
}

// ── Parse a weekly program into separate day templates ──────────────
export function parseWeeklyProgram(msgContent) {
  const lines = (msgContent || '').split(/\n|<br\/?>/)
  const days = []
  let currentDay = null
  let currentLines = []

  const flush = () => {
    if (currentDay && currentLines.length > 0) {
      days.push({ title: currentDay, content: currentLines.join('\n') })
    }
  }

  for (const line of lines) {
    const lower = line.toLowerCase()
    const isDayHeader =
      ALL_DAY_NAMES.some((d) => lower.includes(d.toLowerCase())) || DAY_NUM_RE.test(line)

    if (isDayHeader) {
      flush()
      currentDay = line
        .replace(/[\uD800-\uDFFF]/g, '')
        .replace(/[\*#\-–—:]/g, '')
        .trim()
      currentLines = []
    } else if (currentDay) {
      currentLines.push(line)
    }
  }
  flush()

  return days
    .map((d) => ({ name: d.title, exercises: parseWorkoutFromMessage(d.content) }))
    .filter((d) => d.exercises.length > 0)
}

// Clean NaN/undefined in EVERY field (round-trip) so the saved
// JSON is always valid — NaN makes JSON.stringify invalid.
export function sanitizeExercises(exercises) {
  const clean = (exercises || []).map((ex) => ({
    exercise_id: ex.exercise_id,
    name: ex.name,
    sets: Number.isFinite(ex.sets) ? ex.sets : (ex.timed ? 1 : 3),
    reps: Number.isFinite(ex.reps) ? ex.reps : (ex.timed ? 30 : 10),
    repsMax: Number.isFinite(ex.repsMax) ? ex.repsMax : null,
    kg: Number.isFinite(ex.kg) ? ex.kg : 0,
    timed: !!ex.timed,
    noKg: !!ex.noKg,
    section: ex.section || 'main',
  }))
  // Final safety net: any NaN/undefined that slipped through → null.
  return JSON.parse(JSON.stringify(clean, (k, v) =>
    (typeof v === 'number' && !Number.isFinite(v)) ? null : v
  ))
}

// ── Plan the templates to save from one AI message ───────────────────
// Production's confirmSaveTemplate branching: a weekly program
// saves ONE template per day (the day title is the template
// name); a weekly program that does not split (unusual headers)
// falls back to a single template instead of saving nothing;
// a single-day program saves one template with the prompted
// name. The caller passes the prompted (or default) name as
// fallbackName. Returns [{ name, exercises }] — already
// sanitized, in the shape App's saveGymTemplate expects.
export function planTemplatesFromMessage(msgContent, fallbackName) {
  if (isWeeklyProgram(msgContent)) {
    const days = parseWeeklyProgram(msgContent)
    if (days.length > 0) {
      return days.map((d) => ({ name: d.name, exercises: sanitizeExercises(d.exercises) }))
    }
    // Fallback: detected as weekly but no split — save as one
    // template instead of saving nothing.
    return [{ name: fallbackName, exercises: sanitizeExercises(parseWorkoutFromMessage(msgContent)) }]
  }
  return [{ name: fallbackName, exercises: sanitizeExercises(parseWorkoutFromMessage(msgContent)) }]
}

let templateIdCounter = 0
export const newTemplateId = () => `tpl_${Date.now()}_${templateIdCounter++}`

// ── System-prompt instruction: exact exercise names only ─────────────
// Production's buildSystemPrompt sections 11 (WORKOUT PROGRAMS)
// and 12 (EXERCISE NAMES). The AI must use ONLY these exact
// names so its replies parse back into templates. The lists are
// built from this preview's exercisesDB (DATA): warm-up = the
// warmup category, cool-down = the cooldown category, main =
// everything else except GPS cardio (production's list has no
// Outdoor Walk/Run/Cycling either). Section headers are
// localized to the user's language; unknown languages fall back
// to English.
const PROGRAM_TEXT = {
  el: 'Όταν σου ζητήσουν πρόγραμμα, να περιλαμβάνεις πάντα ζέσταμα και αποθεραπεία. Για ΚΑΘΕ μέρα, χώρισε τις ασκήσεις σε τρεις ενότητες, καθεμία με επικεφαλίδα στη ΔΙΚΗ της γραμμή: Ζέσταμα, Κύριο, Αποθεραπεία. Κάτω από κάθε επικεφαλίδα, βάλε ΚΑΘΕ άσκηση στη ΔΙΚΗ της γραμμή — ΠΟΤΕ πολλές ασκήσεις χωρισμένες με κόμμα σε μία γραμμή. Δώσε σε κάθε άσκηση τους δικούς της αριθμούς: "Όνομα σετ×επαν" για δύναμη (π.χ. "Bench Press 4×10") ή "Όνομα Nmin"/"Όνομα Nsec" για ζέσταμα, αερόβια, σανίδες και διατάσεις (π.χ. "Light Cardio Warm-up 5min", "Plank 3×30sec"). Χρησιμοποίησε έναν αριθμό, όχι εύρος (γράψε "3×12", όχι "3×10-12"). Για εβδομαδιαία προγράμματα, χρησιμοποίησε ονόματα ημερών ως επικεφαλίδες. Χρησιμοποίησε ΜΟΝΟ αυτά τα ακριβή ονόματα ασκήσεων, ώστε να αποθηκεύονται ως πρότυπα:',
  en: 'When asked for a program, always include warm-up and cool-down. For EACH day, split the exercises into three sections, each with a header on its OWN line: Warm-up, Main, Cool-down. Under each header, put EACH exercise on its OWN line — NEVER list several exercises comma-separated on one line. Give every exercise its own numbers: "Name sets×reps" for strength (e.g. "Bench Press 4×10"), or "Name Nmin"/"Name Nsec" for warm-up, cardio, planks and stretches (e.g. "Light Cardio Warm-up 5min", "Plank 3×30sec"). Use a single number, not a range (write "3×12", not "3×10-12"). For weekly programs, use day names as headers. Use ONLY these exact exercise names, so they can be saved as templates:',
  de: 'Wenn du nach einem Programm gefragt wirst, nimm immer Aufwärmen und Abwärmen auf. Teile die Übungen für JEDEN Tag in drei Abschnitte, jeder mit einer Überschrift in einer EIGENEN Zeile: Aufwärmen, Hauptteil, Abwärmen. Unter jede Überschrift gehört JEDE Übung in eine EIGENE Zeile — NIEMALS mehrere Übungen mit Komma getrennt in einer Zeile. Gib jeder Übung eigene Zahlen: "Name Sätze×Wdh." für Kraft (z. B. "Bench Press 4×10") oder "Name Nmin"/"Name Nsec" für Aufwärmen, Cardio, Planks und Dehnungen (z. B. "Light Cardio Warm-up 5min", "Plank 3×30sec"). Nutze eine einzige Zahl, keinen Bereich (schreibe "3×12", nicht "3×10-12"). Für Wochenprogramme nutze Tagesnamen als Überschriften. Verwende NUR diese genauen Übungsnamen, damit sie als Vorlagen gespeichert werden können:',
  fr: 'Quand on te demande un programme, inclus toujours l’échauffement et la récupération. Pour CHAQUE jour, divise les exercices en trois sections, chacune avec un titre sur sa PROPRE ligne : Échauffement, Principal, Récupération. Sous chaque titre, mets CHAQUE exercice sur sa PROPRE ligne — JAMAIS plusieurs exercices séparés par des virgules sur une ligne. Donne à chaque exercice ses propres chiffres : « Nom séries×réps » pour la force (p. ex. « Bench Press 4×10 ») ou « Nom Nmin »/« Nom Nsec » pour l’échauffement, le cardio, les planches et les étirements (p. ex. « Light Cardio Warm-up 5min », « Plank 3×30sec »). Utilise un seul chiffre, pas une fourchette (écris « 3×12 », pas « 3×10-12 »). Pour les programmes hebdomadaires, utilise les noms des jours comme titres. Utilise UNIQUEMENT ces noms d’exercices exacts, pour qu’ils puissent être enregistrés comme programmes :',
  es: 'Cuando te pidan un programa, incluye siempre calentamiento y enfriamiento. Para CADA día, divide los ejercicios en tres secciones, cada una con un encabezado en su PROPIA línea: Calentamiento, Principal, Enfriamiento. Bajo cada encabezado, pon CADA ejercicio en su PROPIA línea — NUNCA varios ejercicios separados por comas en una línea. Da a cada ejercicio sus propios números: "Nombre series×reps" para fuerza (p. ej., "Bench Press 4×10") o "Nombre Nmin"/"Nombre Nsec" para calentamiento, cardio, planchas y estiramientos (p. ej., "Light Cardio Warm-up 5min", "Plank 3×30sec"). Usa un solo número, no un rango (escribe "3×12", no "3×10-12"). Para programas semanales, usa los nombres de los días como encabezados. Usa SOLO estos nombres exactos de ejercicios, para que puedan guardarse como plantillas:',
  ar: 'عندما يُطلب منك برنامج، أدرج دائماً الإحماء والتهدئة. لكل يوم، قسّم التمارين إلى ثلاثة أقسام، لكل قسم عنوان في سطر مستقل: الإحماء، التمرين الرئيسي، التهدئة. وتحت كل عنوان، ضع كل تمرين في سطر مستقل — ولا تضع أبداً عدة تمارين مفصولة بفواصل في سطر واحد. وأعطِ كل تمرين أرقامه الخاصة: "الاسم مجموعات×تكرارات" للقوة (مثل "Bench Press 4×10") أو "الاسم Nmin"/"الاسم Nsec" للإحماء والكارديو والبلانك والتمدد (مثل "Light Cardio Warm-up 5min" و"Plank 3×30sec"). واستخدم رقماً واحداً لا نطاقاً (اكتب "3×12" لا "3×10-12"). وبالنسبة للبرامج الأسبوعية، استخدم أسماء الأيام كعناوين. واستخدم هذه الأسماء الدقيقة للتمارين فقط، حتى يمكن حفظها كقوالب:',
}

export function coachProgramInstructions(lang) {
  const headers = SECTION_HEADERS[lang] || SECTION_HEADERS.en
  const text = PROGRAM_TEXT[lang] || PROGRAM_TEXT.en
  const warmupNames = EXERCISES.filter((ex) => ex.category === 'warmup').map((ex) => ex.name).join(', ')
  const cooldownNames = EXERCISES.filter((ex) => ex.category === 'cooldown').map((ex) => ex.name).join(', ')
  const mainNames = EXERCISES.filter((ex) => ex.category !== 'warmup' && ex.category !== 'cooldown' && !ex.gps).map((ex) => ex.name).join(', ')
  return `WORKOUT PROGRAMS:\n${text}\n${headers.warmup}: ${warmupNames}\n${headers.cooldown}: ${cooldownNames}\n${headers.main}: ${mainNames}`
}
