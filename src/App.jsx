import { useState, useEffect } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import HomeScreen from './screens/HomeScreen'
import FoodDetail from './screens/FoodDetail'
import RecognizeScreen from './screens/RecognizeScreen'
import FoodSearchScreen from './screens/FoodSearchScreen'
import ProfileSettings from './screens/ProfileSettings'
import GoalsMacros from './screens/GoalsMacros'
import PersonalInfo from './screens/PersonalInfo'
import Glp1Mode from './screens/Glp1Mode'
import MealsList from './screens/MealsList'
import EditMeal from './screens/EditMeal'
import Preferences from './screens/Preferences'
import AiCredits from './screens/AiCredits'
import DonationCheckout from './screens/DonationCheckout'
import Terms from './screens/Terms'
import Privacy from './screens/Privacy'
import Help from './screens/Help'
import DataExport from './screens/DataExport'
import About from './screens/About'
import Notifications from './screens/Notifications'
import ChefScreen from './screens/ChefScreen'
import FridgeScan from './screens/FridgeScan'
import MealPlanScreen from './screens/MealPlanScreen'
import RecipeScreen from './screens/RecipeScreen'
import CoachScreen from './screens/CoachScreen'
import CalculatorsHub from './screens/CalculatorsHub'
import CalorieCalculator from './screens/CalorieCalculator'
import WhrCalculator from './screens/WhrCalculator'
import GymScreen from './screens/GymScreen'
import GymPicker from './screens/GymPicker'
import GymLogForm from './screens/GymLogForm'
import ProgressHub from './screens/ProgressHub'
import ProgressStats from './screens/ProgressStats'
import ProgressMeasurements from './screens/ProgressMeasurements'
import ProgressMuscleMap from './screens/ProgressMuscleMap'
import ProgressWeight from './screens/ProgressWeight'
import {
  INITIAL_WEIGHT_LOGS, INITIAL_MEASUREMENT_LOGS, DAILY_STATS,
  MUSCLE_VOLUME, TARGET_WEIGHT_KG, KG_PER_WEEK, GOAL_START_DATE, EXAMPLE_TODAY,
} from './data/progressExample'
import { INITIAL_DIARY } from './data/diaryExample'
import { macrosFor, findByBarcode, createCustomFood } from './data/foodsExample'
import { slotsFor } from './data/mealSlots'
import { entriesFromTemplate } from './screens/GymTemplates'
import SwipeNav from './components/SwipeNav'
import AddMealSheet from './components/AddMealSheet'
import VoiceModal from './components/VoiceModal'
import QuickMenu from './components/QuickMenu'
import WaterSheet from './components/WaterSheet'
import WeightSheet from './components/WeightSheet'
import NoteComposer from './components/NoteComposer'
import { installKeyboardScroll } from './lib/keyboardScroll'
import { useNavTransition } from './lib/navTransition'
import { t } from './i18n'

// Weight display: 1 decimal, Greek comma (same as WeightSheet).
const fmtKg = (w) => String(Number(w).toFixed(1)).replace('.', ',')

// Top-level screens (shown in the index)
const SCREENS = [
  { path: '/home', label: '🏠 Home', component: HomeScreen },
  { path: '/meals', label: '🍽️ Meals list', component: MealsList },
  { path: '/food-detail', label: '➕ Add Food (FoodDetail)', component: FoodDetail },
  { path: '/profile', label: '👤 Profile & Settings', component: ProfileSettings },
  { path: '/gym', label: '💪 Gym', component: GymScreen },
  { path: '/progress', label: '📊 Progress', component: ProgressHub },
  { path: '/chef', label: '👨‍🍳 My Chef', component: ChefScreen },
]

// Sub-pages (reached via navigation, listed below with hint)
const SUB_PAGES = [
  { path: '/profile/personal-info', label: '👤 Personal Info', parent: 'Profile', component: PersonalInfo },
  { path: '/profile/goals-macros', label: '⚖️ Goals & Macros', parent: 'Profile', component: GoalsMacros },
  { path: '/glp1', label: 'GLP-1 Mode', parent: 'Profile', component: Glp1Mode },
  { path: '/meal-detail/:slot', label: 'Edit Meal', parent: 'GLP-1', component: EditMeal },
  { path: '/profile/preferences', label: 'Preferences', parent: 'Profile', component: Preferences },
  { path: '/profile/ai-credits', label: 'AI Credits', parent: 'Profile', component: AiCredits },
  { path: '/donate/:tier', label: 'Donate', parent: 'AI Credits', component: DonationCheckout },
  { path: '/profile/privacy', label: 'Privacy', parent: 'Profile', component: Privacy },
  { path: '/profile/help', label: 'Help', parent: 'Profile', component: Help },
  { path: '/profile/export', label: 'Data Export', parent: 'Profile', component: DataExport },
  { path: '/profile/about', label: 'About', parent: 'Profile', component: About },
  { path: '/profile/terms', label: 'Terms', parent: 'Profile', component: Terms },
  { path: '/profile/notifications', label: '🔔 Notifications', parent: 'Profile', component: Notifications },
  { path: '/chef/fridge', label: '📷 Fridge scan', parent: 'Chef', component: FridgeScan },
  { path: '/chef/meal-plan', label: '📅 Meal plan', parent: 'Chef', component: MealPlanScreen },
  { path: '/chef/recipes', label: '🍳 Recipes', parent: 'Chef', component: RecipeScreen },
  { path: '/coach', label: '💬 AI Coach', parent: 'Chef', component: CoachScreen },
  { path: '/calculators', label: '🧮 Calculators', parent: 'Profile', component: CalculatorsHub },
  { path: '/calculators/calories', label: '🔥 Daily calories', parent: 'Profile', component: CalorieCalculator },
  { path: '/calculators/whr', label: '📏 WHR', parent: 'Profile', component: WhrCalculator },
  { path: '/gym/pick', label: '🏋️ Exercise picker', parent: 'Gym', component: GymPicker },
  { path: '/gym/log/:exerciseId', label: '📝 Log workout', parent: 'Gym', component: GymLogForm },
  { path: '/recognize', label: '📷 AI Recognition', parent: 'Home', component: RecognizeScreen },
  { path: '/food-search', label: '🔍 Food Search', parent: 'Home', component: FoodSearchScreen },
  { path: '/progress/stats', label: '📊 Statistics', parent: 'Progress', component: ProgressStats },
  { path: '/progress/measurements', label: '📏 Measurements', parent: 'Progress', component: ProgressMeasurements },
  { path: '/progress/muscle-map', label: '🗺️ Muscle map', parent: 'Progress', component: ProgressMuscleMap },
  { path: '/progress/weight', label: '⚖️ Weight', parent: 'Progress', component: ProgressWeight },
]

function Index() {
  return (
    <div style={styles.index}>
      <h1 style={styles.title}>goNutriTrack — Preview</h1>
      <p style={styles.subtitle}>React pilots σε production tokens. Κάθε σελίδα = ένα mockup σε κώδικα.</p>
      <ul style={styles.list}>
        {SCREENS.map(s => (
          <li key={s.path} style={styles.item}>
            <Link to={s.path} style={styles.link}>{s.label}</Link>
          </li>
        ))}
      </ul>
      {SUB_PAGES.length > 0 ? (
        <>
          <p style={styles.subheader}>Sub-pages (από τις hub σελίδες)</p>
          <ul style={styles.list}>
            {SUB_PAGES.map(s => (
              <li key={s.path} style={styles.item}>
                <Link to={s.path} style={styles.subLink}>
                  {s.label}
                  <span style={styles.parentTag}>← {s.parent}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <p style={styles.hint}>
        💡 Άνοιξε σε smartphone (ή Chrome DevTools → iPhone 14 Pro) για πραγματική εικόνα.
      </p>
    </div>
  )
}

// Stable ids for logged gym entries (module-level counter, like
// GymTemplates' entry ids — a counter inside the component
// would reset on every render).
let gymWorkoutIdCounter = 0
const newGymWorkoutId = () => `gym_${Date.now()}_${gymWorkoutIdCounter++}`

export default function App() {
  const navigate = useNavTransition()
  const location = useLocation()
  // GLP-1 mode lives here so Profile (toggle) and Home (variant) share it
  // Preview default ON so the GLP-1 variant is visible immediately for review;
  // production default is OFF until the user enables it (the value comes from the profile)
  const [glp1Enabled, setGlp1Enabled] = useState(true)

  // Meals per day (4/5/6, default 4) lives here so the Preferences page
  // (the setting) and Home + GLP-1 (the lists) share it; production
  // value comes from the profile/preferences
  const [mealsPerDay, setMealsPerDay] = useState(4)

  // Custom names for the EXTRA meal slots only (snack2/snack3) —
  // the user can rename those freely from the hub meals sheet;
  // the 4 base meals keep their fixed names. An empty map means
  // "use the table labels". Switching back to 4 meals keeps the
  // names in state, so returning to 5/6 restores them; production
  // value comes from the profile/preferences.
  const [slotNames, setSlotNames] = useState({})
  const changeSlotName = (id, name) => setSlotNames((prev) => ({ ...prev, [id]: name }))

  // Language + appearance live here so Profile (hub row values
  // and hub sheets, opened in place) and Preferences (the pickers)
  // share them; production values come from the profile/preferences.
  // Preview defaults: Greek, automatic.
  // NOTE: the language choice is stored and displayed, but the UI
  // strings still follow ?lang= in this preview (src/i18n.js reads
  // the URL) — full language switching is a separate step. The
  // appearance choice DOES apply now (see the theme effect below):
  // 'dark' forces dark, 'light' forces light, 'auto' follows the
  // device's dark/light setting and changes live with it.
  const [language, setLanguage] = useState('el')
  const [appearance, setAppearance] = useState('auto')

  // Units live here so Profile (hub row value and hub sheet) and
  // Preferences (the picker) share them; production value comes
  // from the profile/preferences. Preview default: metric.
  // The choice APPLIES now: body weight (kg/lb), height (cm/ft-in)
  // and water volume (ml/fl oz) convert for display via
  // src/lib/units.js; all stored values stay metric. Food grams,
  // macro grams and kcal never convert.
  const [units, setUnits] = useState('metric')

  // Day water total lives here (not in HomeScreen) so the [+]
  // quick menu's water sheet writes to the same total the Home
  // water row shows. Preview example: 1200 ml drunk of a
  // 3500 ml target (35 ml/kg x 99.1 kg); production values come
  // from the profile/water_logs. Session-only, resets on reload.
  const WATER_TARGET_ML = 3500
  const [waterMl, setWaterMl] = useState(1200)
  const addWater = (ml) => setWaterMl((m) => Math.max(0, m + ml))
  // (Ενεργές/Ανενεργές) and the Notifications page share them;
  // production values come from the profile/preferences.
  // Water: every 1–6 hours, 08:00–22:00, only below 80% of the
  // daily target. Protein: default ON when GLP-1 is ON (the
  // useState initial value below); after that the user's toggle
  // wins — flipping GLP-1 does not force it back. Protein
  // timing: 'afternoon' (one reminder at 18:00) or 'beforeMeals'
  // (before every meal slot); default afternoon.
  const [waterRemindersOn, setWaterRemindersOn] = useState(true)
  const [waterIntervalHours, setWaterIntervalHours] = useState(2)
  const [proteinReminderOn, setProteinReminderOn] = useState(glp1Enabled)
  const [proteinReminderTiming, setProteinReminderTiming] = useState('afternoon')

  // AI credits balance lives here so the screens that show or
  // spend credits share ONE value (MealPlan, FridgeScan,
  // AiCredits) instead of three separate hardcoded 108s;
  // production value comes from the profile/Worker. Preview
  // default: 108 of 150. (No setter yet — nothing deducts
  // credits in this preview; the setter comes when an AI
  // action spends a credit.)
  const [aiCredits] = useState(108)

  // Today's diary (this session only — App state, resets on
  // reload like gymWorkouts / weightLogs; production reads
  // Supabase meal_logs). Seeded with the example day; Home,
  // MealsList and the add flow (sheet, voice, recognize, food
  // search → FoodDetail) all write through addDiaryFood(s), so a
  // food added anywhere shows up in the day's meals at once.
  // Shape: { [slotId]: { foods: [{ id, name, grams, kcal,
  // protein, carbs, fat, fiber }] } } — see data/diaryExample.
  const [diary, setDiary] = useState(INITIAL_DIARY)
  const addDiaryFoods = (mealId, foods) => setDiary((prev) => {
    const slot = prev[mealId] || { foods: [] }
    const stamped = foods.map((f) => ({ ...f, id: `d-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }))
    return { ...prev, [mealId]: { foods: [...slot.foods, ...stamped] } }
  })
  const addDiaryFood = (mealId, food, grams) =>
    addDiaryFoods(mealId, [{ name: food.name, grams, ...macrosFor(food, grams) }])

  // Manually added foods (this session only — App state, resets on
  // reload like the diary). A food added from an unknown barcode
  // joins the session's lookup at once (search + barcode), so
  // scanning the same code again finds it. pendingDbFoods is the
  // subset the user chose to record «Στη βάση»: it is only a QUEUE
  // for the future database — no database is connected yet and no
  // backend call is made. The «σε αναμονή για τη βάση» mark on a
  // food is driven by membership in this queue; diary-only foods
  // join the lookup too, without the mark.
  const [customFoods, setCustomFoods] = useState([])
  const [pendingDbFoods, setPendingDbFoods] = useState([])
  const addCustomFood = (values, mealId, queueForDb) => {
    const code = (values.barcode || '').trim()
    const existing = code ? findByBarcode(code, customFoods) : null
    const food = existing || createCustomFood({ ...values, barcode: code || undefined, pendingDb: queueForDb })
    if (!existing) {
      setCustomFoods((prev) => [...prev, food])
      if (queueForDb) setPendingDbFoods((prev) => [...prev, food])
    }
    addDiaryFood(mealId, food, values.grams || 100)
  }

  // Meal options for the pickers (slot table labels, with the
  // user's custom names for the extra slots) and the default
  // meal for a quick add: the first visible slot with nothing
  // logged yet, else the last visible slot.
  const mealOptions = slotsFor(mealsPerDay).map((s) => ({ id: s.id, label: slotNames[s.id] || s.label }))
  const defaultMealId = (() => {
    const visible = slotsFor(mealsPerDay)
    const next = visible.find((s) => !(diary[s.id] && diary[s.id].foods.length > 0))
    return (next || visible[visible.length - 1] || { id: 'lunch' }).id
  })()

  // Add-meal sheet + voice modal live here (not inside Home) so
  // the central [+] opens the same sheet from every screen that
  // shows it — Home, MealsList, FoodDetail and the new sub-pages
  // share one sheet and one voice modal.
  const [addSheetOpen, setAddSheetOpen] = useState(false)
  const [sheetView, setSheetView] = useState('main')
  const [sheetMeal, setSheetMeal] = useState('lunch')
  // Origin route the [+] menu was opened from (null = the sheet
  // was opened from a screen's own button, not from [+]). The
  // [+] contract: after a flow the user is back on the page they
  // were on. The origin travels in route state (history entry),
  // not App state — so a flow's save can read it even after the
  // sheet unmounts and the route changed underneath.
  const [sheetOrigin, setSheetOrigin] = useState(null)
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [voiceMeal, setVoiceMeal] = useState('lunch')
  const openAddSheet = (mealId, view = 'main', origin = null) => {
    setSheetMeal(mealId || defaultMealId)
    setSheetView(view)
    setSheetOrigin(origin)
    setAddSheetOpen(true)
  }
  const openVoice = (mealId) => { setVoiceMeal(mealId || defaultMealId); setVoiceOpen(true) }
  const handleSheetOption = (opt) => {
    setAddSheetOpen(false)
    if (opt === 'photo') navigate('/recognize', { state: { mealId: sheetMeal, origin: sheetOrigin } })
    else if (opt === 'search') navigate('/food-search', { state: { mealId: sheetMeal, origin: sheetOrigin } })
    else if (opt === 'voice') openVoice(sheetMeal)
  }

  // Notes (this session only — App state, resets on reload like
  // the diary; production stores them in Supabase when the
  // database connects). One note per destination slot: day, gym,
  // and one per meal slot. Saving a new note for the same slot
  // replaces the old one. Creation lives ONLY in the [+] quick
  // menu — Home, meal rows and the Gym hub only RENDER notes
  // (with edit/delete), never offer to add one.
  const [notes, setNotes] = useState({ day: '', gym: '', meals: {} })
  const saveNote = ({ destination, mealId, text }) => setNotes((prev) => {
    if (destination === 'day') return { ...prev, day: text }
    if (destination === 'gym') return { ...prev, gym: text }
    return { ...prev, meals: { ...prev.meals, [mealId]: text } }
  })
  const deleteNote = (destination, mealId) => setNotes((prev) => {
    if (destination === 'day') return { ...prev, day: '' }
    if (destination === 'gym') return { ...prev, gym: '' }
    const meals = { ...prev.meals }
    delete meals[mealId]
    return { ...prev, meals }
  })

  // Global [+] quick menu + note composer live here (not inside
  // a screen) so the central [+] opens the same menu from every
  // screen that shows it. The menu's navigation closes it first,
  // then navigates; the note item closes it and opens the
  // composer. The composer state is the note being edited (or a
  // fresh default for a new note); null = closed.
  const [quickMenuOpen, setQuickMenuOpen] = useState(false)
  const openQuickMenu = () => setQuickMenuOpen(true)
  const [waterSheetOpen, setWaterSheetOpen] = useState(false)
  const [noteComposer, setNoteComposer] = useState(null)
  const openNoteComposer = (initial) => {
    setQuickMenuOpen(false)
    setNoteComposer(initial || { destination: 'day', mealId: (mealOptions[0] && mealOptions[0].id) || 'lunch', text: '' })
  }
  // The [+] contract: every flow returns to the page the [+]
  // was opened from. Food remembers the origin route and the
  // FoodDetail save navigates back to it; exercise passes it
  // through the picker to the form. Weight and water are sheets
  // (no navigation), the note composer is a sheet too.
  const handleQuickMenuAddFood = () => { setQuickMenuOpen(false); openAddSheet(defaultMealId, 'main', location.pathname) }
  const handleQuickMenuAddWater = () => { setQuickMenuOpen(false); setWaterSheetOpen(true) }
  // The [+] is a quick action: after adding, the user is back on
  // the page they were on. So «Προσθήκη βάρους» does NOT navigate
  // to /progress/weight — it opens a compact weight sheet (same
  // pattern as the water sheet) that writes to the same App-level
  // weight log the Weight page reads, then closes. The full
  // Weight page stays as-is for history/charts.
  const [weightSheetOpen, setWeightSheetOpen] = useState(false)
  const handleQuickMenuAddWeight = () => { setQuickMenuOpen(false); setWeightSheetOpen(true) }
  // Confirmation toast after a WeightSheet save: shows the saved
  // value once the sheet has closed, on the page the user was
  // on (no navigation, sheet does not reopen). Same visual
  // language as the GoalsMacros auto-mode toast (dark pill on
  // light text); auto-dismisses after 2.5s via the effect below.
  const [weightSavedToast, setWeightSavedToast] = useState(null)
  useEffect(() => {
    if (weightSavedToast == null) return undefined
    const id = setTimeout(() => setWeightSavedToast(null), 2500)
    return () => clearTimeout(id)
  }, [weightSavedToast])
  const handleQuickMenuAddExercise = () => { setQuickMenuOpen(false); navigate('/gym/pick', { state: { origin: location.pathname } }) }

  // Logged workouts (this session only — App state, resets on
  // reload like the rest of the preview). The form appends an
  // entry via addGymWorkout; the hub merges it with the 3
  // example workouts and the form reads it for the last-time
  // hint. Entry shape (production's addWorkout, minus the
  // Supabase id): { id, exerciseId, name, customName, sets,
  // durationMin, calories, notes }. Every logged entry gets a
  // stable id on append (the form never sets one) so the hub
  // can edit/delete it by id. An entry loaded from a template
  // also carries fromTemplate, pending and its planned sets in
  // `sets`; saving it passes replacesId, and addGymWorkout then
  // REPLACES the pending placeholder instead of appending a
  // second row — keeping the entry's id AND its fromTemplate
  // flag (the template rest rule survives the save and a later
  // edit), clearing pending only.
  const [gymWorkouts, setGymWorkouts] = useState([])
  const addGymWorkout = (entry) => setGymWorkouts((prev) => {
    // Saving a pending template entry — or an edited entry —
    // replaces its row (dropping pending, keeping id and
    // fromTemplate). A stale or missing replacesId falls back
    // to appending.
    if (entry.replacesId && prev.some((w) => w.id === entry.replacesId)) {
      return prev.map((w) => (w.id === entry.replacesId
        ? { ...w, exerciseId: entry.exerciseId, name: entry.name, customName: entry.customName, sets: entry.sets, durationMin: entry.durationMin, calories: entry.calories, notes: entry.notes, pending: false }
        : w))
    }
    return [...prev, { ...entry, id: entry.id || newGymWorkoutId() }]
  })
  const deleteGymWorkout = (id) => setGymWorkouts((prev) => prev.filter((w) => w.id !== id))

  // Workout templates (this session only — App state, resets
  // on reload; production stores them in Supabase
  // workout_templates). Shape: { id, name, exercises:
  // [{ exercise_id, name, sets, reps, kg, timed, noKg,
  // section }] } — see GymTemplates.jsx.
  const [gymTemplates, setGymTemplates] = useState([])
  const saveGymTemplate = (tpl) => setGymTemplates((prev) => (tpl.id && prev.some((x) => x.id === tpl.id)
    ? prev.map((x) => (x.id === tpl.id ? tpl : x))
    : [...prev, tpl]))
  const deleteGymTemplate = (id) => setGymTemplates((prev) => prev.filter((x) => x.id !== id))
  const loadGymTemplate = (tpl) => setGymWorkouts((prev) => [...prev, ...entriesFromTemplate(tpl)])

  // Progress example data (this session only — App state, resets
  // on reload like the gym workouts; production reads the real
  // logs from Supabase). Weight + measurement logs are state
  // because the screens add/delete entries; daily stats and
  // muscle volume are read-only example data passed through.
  // Target weight starts at 90 kg (his goal), the rate at
  // −0,5 kg/week (from PersonalInfo), the goal was set on
  // 24 May 2026 (first weighing) and the example "today" is
  // 12 Dec 2026 — the Weight page computes the expected weight
  // and the weekly section against those example dates.
  const [weightLogs, setWeightLogs] = useState(INITIAL_WEIGHT_LOGS)
  const [measurementLogs, setMeasurementLogs] = useState(INITIAL_MEASUREMENT_LOGS)
  const [targetWeight, setTargetWeight] = useState(TARGET_WEIGHT_KG)
  const upsertByDate = (prev, entry) => (prev.some((x) => x.date === entry.date)
    ? prev.map((x) => (x.date === entry.date ? entry : x))
    : [...prev, entry])
  const addWeight = (entry) => setWeightLogs((prev) => upsertByDate(prev, entry))
  const deleteWeight = (date) => setWeightLogs((prev) => prev.filter((x) => x.date !== date))
  const addMeasurement = (entry) => setMeasurementLogs((prev) => upsertByDate(prev, entry))
  const deleteMeasurement = (date) => setMeasurementLogs((prev) => prev.filter((x) => x.date !== date))

  // Latest logged weight (for the weight sheet's last-entry line).
  const latestWeightKg = (() => {
    if (!weightLogs.length) return null
    const sorted = [...weightLogs].sort((a, b) => (a.date < b.date ? -1 : 1))
    return sorted[sorted.length - 1].weight
  })()

  // Theme: resolve the appearance choice to 'light' | 'dark' and
  // set it as data-theme on the document root, so the
  // :root[data-theme="dark"] tokens in globals.css reach every
  // screen (the app root div below inherits them). 'auto' follows
  // matchMedia('(prefers-color-scheme: dark)') with a listener,
  // so the theme changes live when the system setting changes.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const resolved = appearance === 'dark' || (appearance === 'auto' && mq.matches) ? 'dark' : 'light'
      document.documentElement.setAttribute('data-theme', resolved)
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [appearance])

  // iOS keyboard: keep a focused text field visible above the
  // keyboard (pre-emptive scroll + visualViewport correction +
  // fixed-bar lift). Installed once, globally — the focusin
  // listener covers every screen's inputs, so no screen wires
  // its own onFocus for this.
  useEffect(() => installKeyboardScroll(), [])

  const elementFor = (Component) => {
    if (Component === HomeScreen) return <HomeScreen glp1Enabled={glp1Enabled} mealsPerDay={mealsPerDay} slotNames={slotNames} units={units} diary={diary} defaultMealId={defaultMealId} onOpenAddSheet={openAddSheet} onOpenVoice={openVoice} onOpenQuickMenu={openQuickMenu} dayNote={notes.day} mealNotes={notes.meals} onEditNote={openNoteComposer} onDeleteNote={deleteNote} waterMl={waterMl} waterTargetMl={WATER_TARGET_ML} onWaterDelta={addWater} />
    if (Component === ChefScreen) return <ChefScreen onOpenQuickMenu={openQuickMenu} />
    if (Component === FoodDetail) return <FoodDetail onAddFood={addDiaryFood} onOpenAddSheet={openAddSheet} onOpenQuickMenu={openQuickMenu} />
    if (Component === RecognizeScreen) return <RecognizeScreen mealOptions={mealOptions} onAddFoods={addDiaryFoods} onOpenQuickMenu={openQuickMenu} />
    if (Component === FoodSearchScreen) return <FoodSearchScreen customFoods={customFoods} pendingDbFoods={pendingDbFoods} onOpenQuickMenu={openQuickMenu} />
    if (Component === PersonalInfo) return <PersonalInfo units={units} />
    if (Component === GoalsMacros) return <GoalsMacros units={units} />
    if (Component === ProfileSettings) {
      return <ProfileSettings glp1Enabled={glp1Enabled} onGlp1Change={setGlp1Enabled} mealsPerDay={mealsPerDay} onMealsPerDayChange={setMealsPerDay} slotNames={slotNames} onSlotNameChange={changeSlotName} language={language} onLanguageChange={setLanguage} appearance={appearance} onAppearanceChange={setAppearance} units={units} onUnitsChange={setUnits} waterRemindersOn={waterRemindersOn} proteinReminderOn={proteinReminderOn} aiCredits={aiCredits} onOpenQuickMenu={openQuickMenu} />
    }
    if (Component === Glp1Mode) return <Glp1Mode mealsPerDay={mealsPerDay} slotNames={slotNames} onOpenQuickMenu={openQuickMenu} />
    if (Component === MealsList) return <MealsList mealsPerDay={mealsPerDay} slotNames={slotNames} diary={diary} onOpenAddSheet={openAddSheet} onOpenQuickMenu={openQuickMenu} mealNotes={notes.meals} onEditNote={openNoteComposer} onDeleteNote={deleteNote} />
    if (Component === Preferences) {
      return <Preferences mealsPerDay={mealsPerDay} onMealsPerDayChange={setMealsPerDay} language={language} onLanguageChange={setLanguage} appearance={appearance} onAppearanceChange={setAppearance} units={units} onUnitsChange={setUnits} waterRemindersOn={waterRemindersOn} proteinReminderOn={proteinReminderOn} />
    }
    if (Component === Notifications) {
      return <Notifications waterRemindersOn={waterRemindersOn} onWaterRemindersChange={setWaterRemindersOn} waterIntervalHours={waterIntervalHours} onWaterIntervalChange={setWaterIntervalHours} proteinReminderOn={proteinReminderOn} onProteinReminderChange={setProteinReminderOn} proteinReminderTiming={proteinReminderTiming} onProteinReminderTimingChange={setProteinReminderTiming} mealsPerDay={mealsPerDay} />
    }
    if (Component === MealPlanScreen) return <MealPlanScreen mealsPerDay={mealsPerDay} aiCredits={aiCredits} onOpenQuickMenu={openQuickMenu} />
    if (Component === RecipeScreen) return <RecipeScreen aiCredits={aiCredits} onOpenQuickMenu={openQuickMenu} />
    if (Component === FridgeScan) return <FridgeScan aiCredits={aiCredits} onOpenQuickMenu={openQuickMenu} />
    if (Component === CoachScreen) return <CoachScreen aiCredits={aiCredits} onSaveTemplate={saveGymTemplate} onOpenQuickMenu={openQuickMenu} />
    if (Component === CalculatorsHub) return <CalculatorsHub onOpenQuickMenu={openQuickMenu} />
    if (Component === CalorieCalculator) return <CalorieCalculator units={units} onOpenQuickMenu={openQuickMenu} />
    if (Component === WhrCalculator) return <WhrCalculator units={units} onOpenQuickMenu={openQuickMenu} />
    if (Component === AiCredits) return <AiCredits aiCredits={aiCredits} onOpenQuickMenu={openQuickMenu} />
    if (Component === GymScreen) return <GymScreen loggedWorkouts={gymWorkouts} templates={gymTemplates} onSaveTemplate={saveGymTemplate} onDeleteTemplate={deleteGymTemplate} onLoadTemplate={loadGymTemplate} onDeleteWorkout={deleteGymWorkout} onOpenQuickMenu={openQuickMenu} gymNote={notes.gym} onEditNote={openNoteComposer} onDeleteNote={deleteNote} />
    if (Component === GymLogForm) return <GymLogForm onSave={addGymWorkout} loggedWorkouts={gymWorkouts} onOpenQuickMenu={openQuickMenu} />
    if (Component === ProgressHub) return <ProgressHub weightLogs={weightLogs} targetWeight={targetWeight} muscleVolume={MUSCLE_VOLUME} dailyStats={DAILY_STATS} onOpenQuickMenu={openQuickMenu} />
    if (Component === ProgressStats) return <ProgressStats dailyStats={DAILY_STATS} onOpenQuickMenu={openQuickMenu} />
    if (Component === ProgressMeasurements) return <ProgressMeasurements measurementLogs={measurementLogs} onAddMeasurement={addMeasurement} onDeleteMeasurement={deleteMeasurement} sex="male" onOpenQuickMenu={openQuickMenu} />
    if (Component === ProgressMuscleMap) return <ProgressMuscleMap muscleVolume={MUSCLE_VOLUME} onOpenQuickMenu={openQuickMenu} />
    if (Component === ProgressWeight) return <ProgressWeight weightLogs={weightLogs} onAddWeight={addWeight} onDeleteWeight={deleteWeight} targetWeight={targetWeight} onSetTargetWeight={setTargetWeight} kgPerWeek={KG_PER_WEEK} heightCm={175} goalStartDate={GOAL_START_DATE} exampleToday={EXAMPLE_TODAY} onOpenQuickMenu={openQuickMenu} />
    if (Component === GymPicker) return <GymPicker onOpenQuickMenu={openQuickMenu} />
    if (Component === EditMeal) return <EditMeal onOpenQuickMenu={openQuickMenu} />
    if (Component === DonationCheckout) return <DonationCheckout onOpenQuickMenu={openQuickMenu} />
    return <Component />
  }

  // Element for a route path, reused by the swipe preview: the
  // drag mounts the page it would land on live behind the outgoing
  // page (see SwipeNav.jsx). Only the tab pages and the hub parents
  // are ever previewed. It delegates to elementFor, so the preview
  // gets exactly the same props (App state) as the real route.
  const previewElementFor = (path) => {
    if (path === '/home') return elementFor(HomeScreen)
    if (path === '/progress') return elementFor(ProgressHub)
    if (path === '/gym') return elementFor(GymScreen)
    if (path === '/chef') return elementFor(ChefScreen)
    if (path === '/profile') return elementFor(ProfileSettings)
    if (path === '/calculators') return elementFor(CalculatorsHub)
    if (path === '/meals') return elementFor(MealsList)
    return null
  }

  return (
    <SwipeNav previewFor={previewElementFor}>
      <Routes>
        <Route path="/" element={<Index />} />
        {[...SCREENS, ...SUB_PAGES].map(s => (
          <Route key={s.path} path={s.path} element={elementFor(s.component)} />
        ))}
      </Routes>
      {addSheetOpen && (
        <AddMealSheet
          selectedMeal={sheetMeal}
          mealOptions={mealOptions}
          initialView={sheetView}
          onPickMeal={setSheetMeal}
          onOption={handleSheetOption}
          onAddFood={addDiaryFood}
          onAddCustomFood={addCustomFood}
          customFoods={customFoods}
          pendingDbFoods={pendingDbFoods}
          onClose={() => setAddSheetOpen(false)}
        />
      )}
      {voiceOpen && (
        <VoiceModal
          mealId={voiceMeal}
          mealLabel={mealOptions.find((m) => m.id === voiceMeal)?.label || ''}
          onAddFood={addDiaryFood}
          onClose={() => setVoiceOpen(false)}
        />
      )}
      {quickMenuOpen && (
        <QuickMenu
          onAddFood={handleQuickMenuAddFood}
          onAddWater={handleQuickMenuAddWater}
          onAddWeight={handleQuickMenuAddWeight}
          onAddExercise={handleQuickMenuAddExercise}
          onOpenNote={() => openNoteComposer(null)}
          onClose={() => setQuickMenuOpen(false)}
        />
      )}
      {weightSheetOpen && (
        <WeightSheet
          currentWeightKg={latestWeightKg}
          onSave={(entry) => { addWeight(entry); setWeightSheetOpen(false); setWeightSavedToast(entry.weight) }}
          onClose={() => setWeightSheetOpen(false)}
        />
      )}
      {waterSheetOpen && (
        <WaterSheet
          waterMl={waterMl}
          waterTargetMl={WATER_TARGET_ML}
          units={units}
          onAdd={(ml) => { addWater(ml); setWaterSheetOpen(false) }}
          onClose={() => setWaterSheetOpen(false)}
        />
      )}
      {noteComposer && (
        <NoteComposer
          mealOptions={mealOptions}
          initial={noteComposer}
          onSave={(note) => { saveNote(note); setNoteComposer(null) }}
          onClose={() => setNoteComposer(null)}
        />
      )}
      {weightSavedToast != null ? (
        <div style={styles.weightToast} role="status">
          {t('quickMenu.weight.saved', { weight: fmtKg(weightSavedToast) })}
        </div>
      ) : null}
    </SwipeNav>
  )
}

const styles = {
  index: {
    maxWidth: 560, margin: '0 auto', padding: '40px 24px',
    fontFamily: 'inherit',
  },
  title: { margin: 0, fontSize: 28, fontWeight: 800, color: 'var(--text)' },
  subtitle: { marginTop: 8, fontSize: 15, color: 'var(--muted)', lineHeight: 1.5 },
  list: { listStyle: 'none', padding: 0, margin: '28px 0 0', display: 'flex', flexDirection: 'column', gap: 10 },
  item: {},
  link: {
    display: 'block',
    padding: '16px 18px',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 12,
    color: 'var(--text)',
    textDecoration: 'none',
    fontSize: 16,
    fontWeight: 700,
  },
  subheader: {
    margin: '28px 0 10px',
    fontSize: 13, fontWeight: 700,
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  subLink: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '14px 16px',
    background: 'var(--surface)',
    border: '1px dashed var(--border-soft)',
    borderRadius: 12,
    color: 'var(--text)',
    textDecoration: 'none',
    fontSize: 15, fontWeight: 600,
  },
  parentTag: {
    fontSize: 12, fontWeight: 600,
    color: 'var(--muted)',
  },
  hint: {
    marginTop: 32, padding: '12px 14px', fontSize: 13, color: 'var(--muted)',
    background: 'var(--green-light)', borderRadius: 10, lineHeight: 1.5,
  },
  // Weight-saved confirmation toast (same visual language as the
  // GoalsMacros auto-mode toast). Fixed above the bottom nav
  // (nav is 71–81px tall), theme-aware via --text/--surface.
  // Physical left (not insetInlineStart) so translateX(-50%)
  // centres it in both LTR and RTL.
  weightToast: {
    position: 'fixed', bottom: 100, left: '50%',
    transform: 'translateX(-50%)',
    maxWidth: 'calc(100% - 40px)', boxSizing: 'border-box',
    background: 'var(--text)', color: 'var(--surface)', borderRadius: 999,
    padding: '10px 18px', fontSize: 13, fontWeight: 600,
    whiteSpace: 'nowrap', zIndex: 60,
    boxShadow: '0 8px 20px rgba(0,0,0,.25)',
  },
}
