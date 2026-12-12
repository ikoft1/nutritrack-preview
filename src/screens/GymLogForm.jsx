/**
 * GymLogForm.jsx — goNutriTrack · workout logging form (v1)
 *
 * Mirrors production's GymPage 'form' view (src/pages/GymPage.jsx):
 * sets editor (reps / kg / seconds / RPE / side), cardio fields
 * (duration / speed / distance / intensity), stopwatch, rest
 * timer between sets, last-time hint with a use button, calorie
 * estimate, notes, Save. The entry the user saves is the same
 * shape production's addWorkout receives (exercise id or custom
 * name, cleaned sets, duration minutes, calories, notes) — the
 * preview keeps it in App state (gymWorkouts) instead of
 * Supabase, so it resets on reload like the rest of the preview.
 * PR detection and GPS tracking are deliberately out of scope
 * for this step (GPS exercises get a note + manual distance).
 * Template exercises ARE supported: an entry loaded from a
 * template (fromTemplate + pending in gymWorkouts) pre-fills
 * its planned sets here, and pressing the difficulty (RPE)
 * starts the rest timer — his rule: template exercises start
 * the rest on the difficulty press because their sets already
 * exist; individual exercises never start the rest on RPE
 * (the rest starts when a set is added). Saving a template
 * entry replaces the pending placeholder (replacesId).
 * EDITING a saved entry (the hub navigates here with location
 * state { editId }): the entry's sets (reps/kg/RPE/side),
 * notes, custom name and cardio duration pre-fill the form,
 * and saving replaces the entry instead of adding a duplicate;
 * a template-loaded entry keeps its fromTemplate flag, so the
 * template rest rule survives the edit.
 * Differences from production, all deliberate: (1) no emojis —
 * difficulty is the redesign's own 4-level scale (Leaf/Εύκολο
 * green, Gauge/Μέτριο amber, Flame/Δύσκολο orange-red, Zap/
 * Πολύ δύσκολο red — same RPE values, icon + colour per level,
 * tappable per set) as a compact icon-only group ON the set row
 * itself, on the same line as the reps/kg inputs (the side
 * toggle sits on the same line too, between the kg input
 * and the RPE group); intensity uses Footprints/Activity/Wind/Flame; (2) typed inputs follow the
 * preview's draft-on-focus rule (raw string while typing,
 * parse + clamp + comma-format only on blur) instead of
 * production's type="number" inputs — the same bug class that
 * broke WHR typing (105 became 10,0); (3) the set row's
 * controls all sit on ONE straight horizontal axis, vertically
 * centred (align-items: center): reps input, kg input, side
 * toggle, RPE group, remove. Bilateral-sync rows indent the
 * RPE group under the inputs (production's own layout), so
 * the row cannot overflow at 360px; (4) the rest timer has no
 * separate Start button — like production, tapping −15s/+15s
 * starts it and Skip resets it to "Go!"; (5) rest timer and
 * last-time hint share ONE compact frame, side by side,
 * instead of two stacked cards; (6) the header shows the
 * MuscleBadge (refined, src/components/MuscleBadge.jsx) next
 * to the name — warm-up / cardio / custom fall back to the
 * equipment icon (ExerciseIcon) and then its '?' tile;
 * (7) wake lock is a guarded navigator.wakeLock effect
 * (production's useWakeLock hook, same behaviour); (8) rest
 * auto-start: opening the form for a NEW exercise while the
 * day already has logged exercises auto-starts the rest
 * timer with the PREVIOUS (last logged) exercise's rest
 * seconds; the first exercise of the day and reopening an
 * already-logged exercise do not auto-start. A pending
 * template entry is already logged, so it never auto-starts
 * here — its rest starts on the difficulty press instead.
 * (9) the stopwatch counts DOWN from a timed hold's target
 * (a stretch's defaultSecs, or a template entry's planned
 * secs) and stops by itself at 0 — beep + vibrate, and the
 * target is recorded into the first empty timed set; with no
 * target it counts up, exactly like production.
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('gym.*'); exercise names stay DATA.
 */
import { useState, useEffect, useRef } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import {
  getExercise,
  calcCardioCalories,
  calcStrengthCalories,
  getRestSeconds,
  REST_MIN,
  REST_MAX,
  trainingTypeOf,
} from '../lib/exercisesDB'
import { muscleOf } from '../lib/muscleOf'
import MuscleBadge from '../components/MuscleBadge'
import ExerciseIcon from '../components/ExerciseIcon'
import { EXAMPLE_WORKOUTS } from './GymScreen'
import {
  Home,
  BarChart3,
  Plus,
  Dumbbell,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  X,
  Timer,
  Play,
  Pause,
  Check,
  RotateCcw,
  Clock,
  Flame,
  Footprints,
  Activity,
  Wind,
  Leaf,
  Gauge,
  Zap,
} from 'lucide-react'

// The preview profile's body weight drives the calorie
// estimate (production reads it from the profile the same way).
const PROFILE_WEIGHT_KG = 99.1

// Difficulty scale (the redesign's own equivalent of production's
// RPE emoji faces — same function, records the RPE of the set):
// 4 levels, each with its own lucide icon + colour + short label
// in all 6 languages. No faces, no emojis.
const RPE_OPTIONS = [
  { rpe: 6, Icon: Leaf, labelKey: 'gym.log.rpeEasy', color: 'var(--green)', bg: 'var(--tint-green)' },
  { rpe: 7, Icon: Gauge, labelKey: 'gym.log.rpeModerate', color: 'var(--warning-text)', bg: 'var(--tint-amber)' },
  { rpe: 8, Icon: Flame, labelKey: 'gym.log.rpeHard', color: 'var(--danger)', bg: 'var(--tint-food)' },
  { rpe: 9, Icon: Zap, labelKey: 'gym.log.rpeVeryHard', color: 'var(--danger-text)', bg: 'var(--tint-red)' },
]

// Quoted key lookups (not template literals) so the parity
// check sees every key as a literal string.
const TYPE_LABEL_KEYS = {
  all: 'gym.type.all',
  weights: 'gym.type.weights',
  bands: 'gym.type.bands',
  bodyweight: 'gym.type.bodyweight',
  aerobic: 'gym.type.aerobic',
  anaerobic: 'gym.type.anaerobic',
  warmup: 'gym.type.warmup',
}
const BODY_LABEL_KEYS = {
  warmup: 'gym.type.warmup',
  cooldown: 'gym.type.cooldown',
  chest: 'gym.body.chest',
  back: 'gym.body.back',
  legs: 'gym.body.legs',
  shoulders: 'gym.body.shoulders',
  arms: 'gym.body.arms',
  core: 'gym.body.core',
  cardio: 'gym.body.cardio',
}

const INTENSITY_OPTIONS = [
  { val: 1, Icon: Footprints, labelKey: 'gym.log.intensityEasy' },
  { val: 2, Icon: Activity, labelKey: 'gym.log.intensityModerate' },
  { val: 3, Icon: Wind, labelKey: 'gym.log.intensityHard' },
  { val: 4, Icon: Flame, labelKey: 'gym.log.intensityMax' },
]

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — Gym active.
// Πρόοδος navigates to /progress (hub + sub-pages).
// No Προφίλ tab: Profile opens from the Γ avatar in the header.
const NAV_ITEMS = [
  { id: 'home', labelKey: 'gym.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'gym.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'gym.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'gym.nav.chef', Icon: ChefHat, to: '/chef' },
]

// ---- module helpers ----

// parseNum accepts a comma decimal separator (Greek input) and
// never throws; returns 0 for empty/invalid input.
const parseNum = (v) => {
  const n = parseFloat(String(v ?? '').replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}
const formatNum = (n) => String(n).replace('.', ',')

let setIdCounter = 0
const newSetId = () => `set-${Date.now()}-${setIdCounter++}`

const emptySet = (exercise) => ({
  _id: newSetId(),
  reps: '',
  reps_l: '',
  reps_r: '',
  kg: '',
  // Timed sets start at the exercise's planned hold
  // (defaultSecs — the cool-down stretches carry 30/45s);
  // other timed exercises start at 0 and take the stopwatch.
  secs: exercise?.timed ? (exercise.defaultSecs || 0) : 0,
  rpe: null,
  side: 'B',
})

// Sets for a pending template entry (see GymTemplates
// entriesFromTemplate) or an entry being EDITED: the planned /
// saved sets live in the entry's `sets` field (the normal
// day-entry shape, so the hub sub-line and the last-time hint
// already read them), pre-filled with the template's reps/kg
// (seconds for timed sets). Bilateral-sync exercises mirror
// reps on both sides. Saved sets also restore their RPE and
// side; planned template sets have neither, so they start
// clean. No entry (or a logged exercise opened from the
// picker) → one empty set.
const setsFromEntry = (entry, exercise) => {
  if (!entry || !entry.sets || entry.sets.length === 0) return [emptySet(exercise)]
  return entry.sets.map((ps) => ({
    _id: newSetId(),
    reps: ps.secs != null ? '' : String(ps.reps ?? ''),
    reps_l: ps.secs != null ? '' : String(ps.reps_l ?? ps.reps ?? ''),
    reps_r: ps.secs != null ? '' : String(ps.reps_r ?? ps.reps ?? ''),
    kg: ps.kg ? formatNum(ps.kg) : '',
    secs: ps.secs != null ? ps.secs : 0,
    rpe: ps.rpe ?? null,
    side: ps.side || 'B',
  }))
}

// m′s″ for seconds (production's fmt), used for timed sets.
const formatSeconds = (s) => (s >= 60 ? `${Math.floor(s / 60)}′${s % 60 > 0 ? `${s % 60}″` : ''}` : `${s}″`)

// ---- RestTimer (mirrors production's RestTimer) ----
// Circular SVG countdown. Starts when the parent signals a set
// was closed (startSignal increments) or when the user taps
// −15s/+15s; Skip stops it and resets to "Go!". At zero it
// beeps (guarded AudioContext, created while the timer starts
// so iOS allows it) and vibrates where supported.
function RestTimer({ exercise, startSignal, initialSeconds = 0 }) {
  const initial = getRestSeconds(exercise)
  // Auto-start (rest for the previous exercise, when the form
  // opens for a new exercise): the timer is already running
  // at mount, counting down initialSeconds instead of this
  // exercise's own rest seconds. Later restarts (difficulty
  // press, adding a set, stopwatch record) still use this
  // exercise's rest seconds via startSignal.
  const autoStart = initialSeconds > 0
  const [total, setTotal] = useState(autoStart ? initialSeconds : initial)
  const [seconds, setSeconds] = useState(autoStart ? initialSeconds : initial)
  const [running, setRunning] = useState(autoStart)
  const intervalRef = useRef(null)
  const audioRef = useRef(null)

  const playBeep = () => {
    const ctx = audioRef.current
    if (ctx) {
      try {
        const beep = (startAt) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.type = 'sine'
          osc.frequency.setValueAtTime(880, ctx.currentTime + startAt)
          gain.gain.setValueAtTime(0, ctx.currentTime + startAt)
          gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + startAt + 0.05)
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + 0.4)
          osc.start(ctx.currentTime + startAt)
          osc.stop(ctx.currentTime + startAt + 0.4)
        }
        beep(0)
        beep(0.5)
      } catch (e) {}
    }
    try {
      if (navigator.vibrate) navigator.vibrate([300, 150, 300])
    } catch (e) {}
  }

  // A set was closed: restart the timer from the exercise's
  // rest seconds (and create the audio context now, inside the
  // user-gesture chain, so the end beep is allowed on iOS).
  useEffect(() => {
    if (startSignal > 0) {
      const fresh = getRestSeconds(exercise)
      setTotal(fresh)
      setSeconds(fresh)
      setRunning(true)
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext
        if (Ctx && !audioRef.current) audioRef.current = new Ctx()
        if (audioRef.current && audioRef.current.state === 'suspended') {
          audioRef.current.resume().catch(() => {})
        }
      } catch (e) {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startSignal])

  // Auto-started on mount: create the audio context now so the
  // end beep is allowed where a user gesture already happened
  // (opening the form was a tap). Guarded — harmless where
  // unsupported, and the context stays suspended where the
  // browser requires a gesture.
  useEffect(() => {
    if (!autoStart) return undefined
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (Ctx && !audioRef.current) audioRef.current = new Ctx()
      if (audioRef.current && audioRef.current.state === 'suspended') {
        audioRef.current.resume().catch(() => {})
      }
    } catch (e) {}
    return undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!running) return undefined
    intervalRef.current = setInterval(() => {
      setSeconds((s) => (s <= 1 ? 0 : s - 1))
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [running])

  // Timer reached zero: stop, beep, vibrate.
  useEffect(() => {
    if (running && seconds === 0) {
      setRunning(false)
      playBeep()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, seconds])

  useEffect(() => () => {
    clearInterval(intervalRef.current)
    try {
      if (audioRef.current && audioRef.current.close) audioRef.current.close().catch(() => {})
    } catch (e) {}
  }, [])

  const adjust = (delta) => {
    const next = Math.min(REST_MAX, Math.max(REST_MIN, seconds + delta))
    setTotal(next)
    setSeconds(next)
    if (!running && seconds + delta > 0) setRunning(true)
  }

  const progress = total > 0 ? seconds / total : 0
  const color = seconds === 0 ? 'var(--green)' : seconds < 10 ? 'var(--danger)' : 'var(--macro-kcal)'
  const dash = 2 * Math.PI * 16
  const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s))

  // Compact: no card of its own — the combined rest + last-time
  // frame provides the card. Small circle, controls inline.
  return (
    <div style={styles.restCompact}>
      <div style={styles.restTitle}>
        <Timer size={14} strokeWidth={2.2} style={{ color }} />
        <span style={{ fontSize: 12, fontWeight: 700 }}>
          {seconds === 0 ? t('gym.log.restGo') : t('gym.log.rest')}
        </span>
      </div>
      <div style={styles.restMiddle}>
        <button type="button" style={styles.restAdjust} onClick={() => adjust(-15)}>
          −15s
        </button>
        <svg width="44" height="44" viewBox="0 0 44 44" role="img" aria-label={`${seconds}s`}>
          <circle cx="22" cy="22" r="16" fill="none" stroke="var(--border-soft)" strokeWidth="4" />
          <circle
            cx="22" cy="22" r="16" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
            strokeDasharray={dash} strokeDashoffset={dash * (1 - progress)}
            transform="rotate(-90 22 22)"
          />
          <text x="22" y="27" textAnchor="middle" fontSize={seconds >= 60 ? 11 : 13} fontWeight="700" fill="var(--text)">
            {fmt(seconds)}
          </text>
        </svg>
        <button type="button" style={styles.restAdjust} onClick={() => adjust(15)}>
          +15s
        </button>
      </div>
      <button
        type="button"
        style={styles.restSkip}
        onClick={() => { setRunning(false); setSeconds(0) }}
      >
        {t('gym.log.restSkip')}
      </button>
    </div>
  )
}

// ---- ExerciseStopwatch (mirrors production's ExerciseStopwatch) ----
// Count-up when there is no target, countdown when there is
// one: a timed hold with a known duration (a cool-down
// stretch's defaultSecs, or a template entry's planned secs)
// counts DOWN from the target and stops by itself at 0 —
// beep + vibrate, and the target is recorded into the first
// empty timed set automatically (same effect as tapping
// Record), unless every timed set is already filled (then it
// just stops + beeps). Start/Pause/Record/Reset keep working:
// Pause freezes the countdown, Reset restores the target,
// manual Record writes the elapsed portion. mm:ss display
// either way.
function ExerciseStopwatch({ onRecord, targetSecs = 0, hasEmptySet = true }) {
  const countdown = targetSecs > 0
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef(null)
  const audioRef = useRef(null)
  const recordedRef = useRef(false)

  // Time left in countdown mode (elapsed is the time spent).
  const remaining = countdown ? Math.max(0, targetSecs - elapsed) : 0

  // A new target (new exercise / new sets) resets the
  // stopwatch — a stale countdown must never survive into
  // another exercise.
  useEffect(() => {
    setElapsed(0)
    setRunning(false)
    recordedRef.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetSecs])

  // Create the audio context on Start (a user gesture), so
  // the end beep is allowed on iOS — same pattern as RestTimer.
  const ensureAudio = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (Ctx && !audioRef.current) audioRef.current = new Ctx()
      if (audioRef.current && audioRef.current.state === 'suspended') {
        audioRef.current.resume().catch(() => {})
      }
    } catch (e) {}
  }

  const playBeep = () => {
    const ctx = audioRef.current
    if (ctx) {
      try {
        const beep = (startAt) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.type = 'sine'
          osc.frequency.setValueAtTime(880, ctx.currentTime + startAt)
          gain.gain.setValueAtTime(0, ctx.currentTime + startAt)
          gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + startAt + 0.05)
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + 0.4)
          osc.start(ctx.currentTime + startAt)
          osc.stop(ctx.currentTime + startAt + 0.4)
        }
        beep(0)
        beep(0.5)
      } catch (e) {}
    }
    try {
      if (navigator.vibrate) navigator.vibrate([300, 150, 300])
    } catch (e) {}
  }

  useEffect(() => {
    if (!running) return undefined
    const startedAt = Date.now() - elapsed * 1000
    intervalRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    }, 250)
    return () => clearInterval(intervalRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  // Countdown reached zero: stop, beep, vibrate, and record
  // the target into the first empty timed set (same as tapping
  // Record) — unless every set is already filled. The guard
  // keeps the record to exactly one call.
  useEffect(() => {
    if (!countdown || !running || remaining > 0 || recordedRef.current) return undefined
    recordedRef.current = true
    setRunning(false)
    playBeep()
    if (hasEmptySet) onRecord(targetSecs)
    setElapsed(0)
    return undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown, running, remaining])

  useEffect(() => () => {
    clearInterval(intervalRef.current)
    try {
      if (audioRef.current && audioRef.current.close) audioRef.current.close().catch(() => {})
    } catch (e) {}
  }, [])

  const toggleRunning = () => {
    if (!running) {
      recordedRef.current = false
      ensureAudio()
    }
    setRunning((r) => !r)
  }

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  // Time already spent on this hold (what manual Record writes).
  const spent = countdown ? targetSecs - remaining : elapsed
  const display = countdown ? remaining : elapsed

  return (
    <div style={styles.stopwatch}>
      <span style={styles.stopwatchTime}>{fmt(display)}</span>
      <div style={styles.stopwatchButtons}>
        <button
          type="button"
          style={styles.stopwatchButton}
          onClick={toggleRunning}
        >
          {running ? <Pause size={15} strokeWidth={2.2} /> : <Play size={15} strokeWidth={2.2} />}
          {running ? t('gym.log.stopwatchPause') : t('gym.log.stopwatchStart')}
        </button>
        <button
          type="button"
          style={{ ...styles.stopwatchButton, ...(spent === 0 ? styles.stopwatchButtonDisabled : null) }}
          disabled={spent === 0}
          onClick={() => { if (spent > 0) { onRecord(spent); setElapsed(0); setRunning(false) } }}
        >
          <Check size={15} strokeWidth={2.2} />
          {t('gym.log.stopwatchRecord')}
        </button>
        <button
          type="button"
          style={styles.stopwatchIconButton}
          onClick={() => { setElapsed(0); setRunning(false) }}
          aria-label={t('gym.log.stopwatchReset')}
        >
          <RotateCcw size={15} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  )
}

// ---- SideToggle (mirrors production's SideToggle) ----
// L / R / Both for unilateral exercises.
function SideToggle({ side, onChange }) {
  const options = [
    { val: 'L', labelKey: 'gym.log.sideLeft' },
    { val: 'R', labelKey: 'gym.log.sideRight' },
    { val: 'B', labelKey: 'gym.log.sideBoth' },
  ]
  return (
    <div style={styles.sideToggle}>
      {options.map((opt) => (
        <button
          key={opt.val}
          type="button"
          style={{ ...styles.sideButton, ...(side === opt.val ? styles.sideButtonActive : null) }}
          onClick={() => onChange(opt.val)}
        >
          {t(opt.labelKey)}
        </button>
      ))}
    </div>
  )
}

// ---- The form ----
export default function GymLogForm({ onSave, loggedWorkouts = [], onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const { exerciseId } = useParams()
  const [activeTab, setActiveTab] = useState('gym')

  const exercise = exerciseId === 'custom' ? null : getExercise(exerciseId)
  const isCustom = !exercise
  const isCardio = exercise?.type === 'cardio'
  const isTimed = exercise?.timed || false
  const isBilateral = exercise?.bilateral || false
  const isBilateralSync = exercise?.bilateralSync || false
  const noKg = exercise?.noKg || false
  const isWarmup = exercise?.category === 'warmup'
  const needsSpeed = exercise?.needsSpeed || false

  // A pending template entry for this exercise (loaded from a
  // template, not yet saved): its planned sets pre-fill the
  // form, and pressing the difficulty starts the rest — his
  // rule. The latest such entry wins; an individual exercise
  // (no pending entry) starts from one empty set.
  const templateEntry = exercise
    ? [...loggedWorkouts].reverse().find((w) => w.exerciseId === exercise.id && w.fromTemplate && w.pending)
    : null
  // Editing a saved entry: the hub navigates here with
  // location state { editId }; the entry is found by id (and
  // exercise, so a stale edit id never pre-fills the wrong
  // form). Its sets, notes, custom name and cardio duration
  // pre-fill the form, and saving replaces it (replacesId)
  // instead of adding a duplicate. A template-loaded entry
  // keeps its fromTemplate flag, so the template rest rule
  // survives the edit.
  const { state } = useLocation()
  const editId = state?.editId || null
  // Origin route the [+] menu was opened from (null when the
  // form was reached from the Gym hub or a template) — the save
  // returns there; without an origin it lands on the Gym hub.
  const origin = state?.origin || null
  const editingEntry = editId
    ? loggedWorkouts.find((w) => w.id === editId && (w.exerciseId || 'custom') === exerciseId) || null
    : null
  const fromTemplate = !!templateEntry || !!editingEntry?.fromTemplate
  const [customName, setCustomName] = useState(() => editingEntry?.customName || '')
  const [sets, setSets] = useState(() => setsFromEntry(editingEntry || templateEntry, exercise))
  const [duration, setDuration] = useState(() => (editingEntry?.durationMin ? String(editingEntry.durationMin) : ''))
  const [speed, setSpeed] = useState('')
  const [distance, setDistance] = useState('')
  const [intensity, setIntensity] = useState(null)
  const [notes, setNotes] = useState(() => editingEntry?.notes || '')
  const [restTimerKey, setRestTimerKey] = useState(0)
  const restStartedRef = useRef(new Set())

  // ---- rest auto-start: adding the NEXT exercise (individual flow) ----
  // When the form opens for a NEW exercise while the day already
  // has logged exercises, the rest timer auto-starts, counting
  // down the PREVIOUS (last logged) exercise's rest seconds
  // (getRestSeconds of the last logged entry; a custom previous
  // exercise falls back to the 60s default). The first exercise
  // of the day (no previous) and reopening an already-logged
  // exercise do not auto-start. A pending template entry is
  // already logged, so it never auto-starts here — its rest
  // starts on the difficulty press instead.
  const prevLogged = loggedWorkouts.length > 0 ? loggedWorkouts[loggedWorkouts.length - 1] : null
  const prevExercise = prevLogged ? getExercise(prevLogged.exerciseId) : null
  const alreadyLogged = exercise
    ? loggedWorkouts.some((w) => w.exerciseId === exercise.id)
    : loggedWorkouts.some((w) => w.exerciseId === 'custom')
  const autoStartSeconds = !alreadyLogged && prevLogged ? getRestSeconds(prevExercise) : 0

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  // Unknown exercise id: back to the picker.
  useEffect(() => {
    if (!exercise && exerciseId !== 'custom') navigate('/gym/pick')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseId])

  // Fresh form state when the exercise changes (the route
  // component is reused between /gym/log/:exerciseId pages),
  // or when the edit target changes (a stale edit id never
  // leaves a pre-filled form behind).
  useEffect(() => {
    setCustomName(editingEntry?.customName || '')
    setSets(setsFromEntry(editingEntry || templateEntry, exercise))
    setDuration(editingEntry?.durationMin ? String(editingEntry.durationMin) : '')
    setSpeed('')
    setDistance('')
    setIntensity(null)
    setNotes(editingEntry?.notes || '')
    setRestTimerKey(0)
    restStartedRef.current = new Set()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseId, editId])

  // Keep the screen awake while logging (production's
  // useWakeLock; guarded — harmless where unsupported).
  useEffect(() => {
    let cancelled = false
    let lock = null
    const acquire = async () => {
      try {
        if ('wakeLock' in navigator) {
          const l = await navigator.wakeLock.request('screen')
          if (!cancelled) lock = l
        }
      } catch (e) {}
    }
    acquire()
    const onVis = () => { if (document.visibilityState === 'visible') acquire() }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVis)
      try { if (lock && lock.release) lock.release().catch(() => {}) } catch (e) {}
    }
  }, [])

  const durationNum = parseInt(duration, 10) || 0
  const distanceNum = parseNum(distance)
  const speedNum = parseNum(speed) || (distanceNum && durationNum ? distanceNum / (durationNum / 60) : null)

  // ---- last time (production's LastTimeHint, App state) ----
  // Logged workouts first, the hub's example sets as fallback.
  const lastEntry = exercise
    ? loggedWorkouts.filter((w) => w.exerciseId === exercise.id).slice(-1)[0]
    : null
  const lastExample = !lastEntry && exercise
    ? EXAMPLE_WORKOUTS.find((w) => w.id === exercise.id)
    : null
  const lastSets = lastEntry?.sets || lastExample?.sets || null
  const lastDuration = lastEntry?.durationMin || null

  const lastSummary = () => {
    if (lastDuration) return `${lastDuration}′`
    if (!lastSets || lastSets.length === 0) return ''
    const reps = lastSets
      .map((s) => (isBilateralSync ? Math.max(s.reps_l || 0, s.reps_r || 0) : isTimed ? (s.secs || 0) : (s.reps || 0)))
      .filter((v) => v > 0)
    const kgs = lastSets.map((s) => s.kg || 0).filter((v) => v > 0)
    const parts = [`${lastSets.length} × ${reps.length ? (isTimed ? formatSeconds(Math.max(...reps)) : Math.max(...reps)) : '—'}`]
    if (kgs.length) parts.push(`${formatNum(Math.max(...kgs))} kg`)
    return parts.join(' · ')
  }

  const toFormSet = (s) => {
    if (isTimed) return { _id: newSetId(), reps: '', kg: '', secs: 0, rpe: null, side: s.side || 'B' }
    if (isBilateralSync) {
      return {
        _id: newSetId(),
        reps_l: String(s.reps_l ?? ''),
        reps_r: String(s.reps_r ?? ''),
        kg: s.kg > 0 ? formatNum(s.kg) : '',
        rpe: null,
      }
    }
    return {
      _id: newSetId(),
      reps: String(s.reps ?? ''),
      kg: s.kg > 0 ? formatNum(s.kg) : '',
      secs: 0,
      rpe: null,
      side: s.side || 'B',
    }
  }

  const useLastTime = () => {
    const prev = lastSets || []
    if (prev.length === 0) return
    setSets(prev.map((s) => toFormSet(s)))
    restStartedRef.current = new Set()
    setRestTimerKey(0)
  }

  // ---- set editing (mirrors production) ----
  // Rest rule (his call): for INDIVIDUAL exercises the rest
  // timer starts only when a set is added ('+ Προσθήκη set') —
  // pressing difficulty (RPE) only records the difficulty, it
  // never starts the rest. Only exercises from a TEMPLATE start
  // the rest on difficulty press, because their sets already
  // exist (pre-filled) — the press closes the set (once per
  // set, via closeSet's guard) and only when the set already
  // has reps, so pressing difficulty on an empty set never
  // starts the rest. Timed rows have no RPE control.
  // Entering a value in set i closes set i-1.
  const closeSet = (index, total) => {
    if (index < 0 || index >= total) return
    if (restStartedRef.current.has(index)) return
    restStartedRef.current.add(index)
    setRestTimerKey((k) => k + 1)
  }

  const updateSet = (index, field, value) => {
    const updated = sets.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    setSets(updated)
    if (isTimed) return
    if (field === 'rpe') {
      // Template branch (his rule): difficulty press starts the
      // rest only when the exercise came from a template.
      if (fromTemplate && value != null) {
        const s = updated[index]
        const hasReps = isBilateralSync
          ? parseInt(s.reps_l, 10) > 0 || parseInt(s.reps_r, 10) > 0
          : parseInt(s.reps, 10) > 0
        if (hasReps) closeSet(index, updated.length)
      }
      return
    }
    if (parseNum(value) > 0 && index >= 1) closeSet(index - 1, updated.length)
  }

  const addSet = () => {
    const last = sets[sets.length - 1] || emptySet(exercise)
    const next = isBilateralSync
      ? { _id: newSetId(), reps_l: last.reps_l, reps_r: last.reps_r, kg: last.kg, rpe: null }
      : { _id: newSetId(), reps: last.reps, kg: last.kg, secs: 0, rpe: null, side: last.side }
    setSets((prev) => [...prev, next])
    if (!isTimed) closeSet(sets.length - 1, sets.length + 1)
  }

  const removeSet = (index) => {
    setSets((prev) => prev.filter((_, i) => i !== index))
    const shifted = new Set()
    restStartedRef.current.forEach((i) => {
      if (i < index) shifted.add(i)
      else if (i > index) shifted.add(i - 1)
    })
    restStartedRef.current = shifted
  }

  const pickRpe = (index, rpe) => {
    const current = sets[index]?.rpe
    updateSet(index, 'rpe', current !== rpe ? rpe : null)
  }

  // Draft-on-blur: the raw typed string stays on screen while
  // focused; only on blur do we parse, clamp and re-format.
  // Typing 105 stays 105 (never 10,0) — the WHR bug class.
  const blurSetField = (index, field) => {
    const s = sets[index]
    if (!s) return
    if (field === 'kg') {
      const v = parseNum(s.kg)
      setSets((prev) => prev.map((x, i) => (i === index ? { ...x, kg: v > 0 ? formatNum(v) : '' } : x)))
    } else if (field === 'reps' || field === 'reps_l' || field === 'reps_r') {
      const v = parseInt(s[field], 10)
      setSets((prev) => prev.map((x, i) => (i === index ? { ...x, [field]: Number.isFinite(v) && v > 0 ? String(v) : '' } : x)))
    }
  }

  const blurNumField = (field) => {
    if (field === 'duration') {
      const v = parseInt(duration, 10)
      setDuration(Number.isFinite(v) && v > 0 ? String(v) : '')
    } else if (field === 'speed') {
      const v = parseNum(speed)
      setSpeed(v > 0 ? formatNum(v) : '')
    } else if (field === 'distance') {
      const v = parseNum(distance)
      setDistance(v > 0 ? formatNum(v) : '')
    }
  }

  // Countdown target: the hold being timed — the first filled
  // timed set's secs (a cool-down stretch's pre-filled
  // defaultSecs, or a template entry's planned secs), else the
  // exercise's defaultSecs. 0 → no target → the stopwatch
  // counts up, exactly like before.
  const stopwatchTarget = isTimed
    ? (sets.find((s) => s.secs > 0)?.secs || exercise?.defaultSecs || 0)
    : 0

  // Stopwatch record: first empty timed set, or append a set.
  const recordStopwatch = (secs) => {
    const emptyIdx = sets.findIndex((s) => s.secs === 0)
    if (emptyIdx >= 0) {
      updateSet(emptyIdx, 'secs', secs)
      const moreRemaining = sets.some((s, i) => i !== emptyIdx && s.secs === 0)
      if (moreRemaining) setRestTimerKey((k) => k + 1)
    } else {
      setSets((prev) => [...prev, { _id: newSetId(), reps: '', kg: '', secs, rpe: null, side: 'B' }])
      setRestTimerKey((k) => k + 1)
    }
  }

  // ---- cleaned sets + calorie estimate (production's shape) ----
  const cleanSets = isCardio ? [] : sets
    .filter((s) => (isTimed
      ? s.secs > 0
      : isBilateralSync
        ? (parseInt(s.reps_l, 10) > 0 || parseInt(s.reps_r, 10) > 0)
        : parseInt(s.reps, 10) > 0))
    .map((s) => {
      if (isBilateralSync) {
        const base = { reps_l: parseInt(s.reps_l, 10) || 0, reps_r: parseInt(s.reps_r, 10) || 0 }
        if (s.rpe) base.rpe = s.rpe
        if (!noKg) base.kg = parseNum(s.kg) || 0
        return base
      }
      const base = isTimed
        ? { secs: s.secs, ...(s.rpe ? { rpe: s.rpe } : {}) }
        : { reps: parseInt(s.reps, 10), ...(noKg ? {} : { kg: parseNum(s.kg) || 0 }), ...(s.rpe ? { rpe: s.rpe } : {}) }
      if (isBilateral && s.side && s.side !== 'B') base.side = s.side
      return base
    })

  const estimatedCalories = isCardio
    ? calcCardioCalories(exercise, durationNum, PROFILE_WEIGHT_KG, speedNum, intensity)
    : calcStrengthCalories(
      cleanSets.map((s) => ({
        reps: isTimed ? Math.round((s.secs || 0) / 3) : isBilateralSync ? ((s.reps_l || 0) + (s.reps_r || 0)) : s.reps,
        reps_l: s.reps_l,
        reps_r: s.reps_r,
        secs: s.secs,
        kg: noKg ? 0 : (s.kg || 0),
        rpe: s.rpe,
        noKg,
        met: exercise?.met || 3.5,
        secPerRep: exercise?.secPerRep || 3,
        limbs: (isBilateral && (!s.side || s.side === 'B')) ? 2 : 1,
      })),
      PROFILE_WEIGHT_KG,
    )

  const canSave = () => {
    if (!exercise && !customName.trim()) return false
    if (isCardio) return durationNum > 0
    if (isTimed) return sets.some((s) => s.secs > 0)
    if (isBilateralSync) return sets.some((s) => parseInt(s.reps_l, 10) > 0 || parseInt(s.reps_r, 10) > 0)
    return sets.some((s) => parseInt(s.reps, 10) > 0)
  }

  const handleSave = () => {
    if (!canSave()) return
    setRestTimerKey(0)
    if (onSave) {
      onSave({
        exerciseId: exercise?.id || 'custom',
        name: exercise?.name || customName.trim(),
        customName: exercise ? null : customName.trim(),
        sets: cleanSets,
        durationMin: durationNum > 0 ? durationNum : null,
        calories: estimatedCalories > 0 ? estimatedCalories : null,
        notes: notes.trim() || null,
        // Saving a pending template entry — or an edited
        // entry — replaces its row instead of adding a second
        // one (App keeps the row's id and fromTemplate flag).
        replacesId: templateEntry?.id || editingEntry?.id || null,
      })
    }
    navigate(origin || '/gym')
  }

  // Difficulty control — the 4 RPE levels as compact icon-only
  // buttons ON the set row, on the same line as the reps/kg
  // inputs (production's pattern: [# reps kg (side) RPE ×]).
  // Same values, same function (tap to set the set's RPE, tap
  // again to clear); the level labels stay in all 6 languages
  // as the buttons' aria-labels. The group is dimmed until the
  // set is ready, exactly like the old block was.
  const renderRpe = (s, i) => {
    // Ready = the set is done. Individual exercises need reps
    // AND kg (the ready-gating from the polish step). A template
    // set is pre-filled, so reps alone mark it done — otherwise
    // a template whose kg was left at 0 (the modal default)
    // could never start the rest on the difficulty press, which
    // is the whole template rule. The updateSet guard still
    // requires reps, so an empty set never starts the rest.
    const ready = isBilateralSync
      ? (parseInt(s.reps_l, 10) > 0 || parseInt(s.reps_r, 10) > 0)
      : isTimed
        ? s.secs > 0
        : parseInt(s.reps, 10) > 0 && (noKg || fromTemplate || parseNum(s.kg) > 0)
    return (
      <div style={styles.rpeInline}>
        {RPE_OPTIONS.map((opt) => {
          const selected = s.rpe === opt.rpe
          return (
            <button
              key={opt.rpe}
              type="button"
              disabled={!ready}
              onClick={() => pickRpe(i, opt.rpe)}
              style={{
                ...styles.rpeInlineButton,
                ...(selected ? { borderColor: opt.color, background: opt.bg, color: opt.color } : null),
                ...(!ready ? styles.rpeInlineButtonDisabled : null),
              }}
              aria-label={`RPE ${opt.rpe} — ${t(opt.labelKey)}`}
              aria-pressed={selected}
            >
              <opt.Icon size={16} strokeWidth={2.2} />
            </button>
          )
        })}
      </div>
    )
  }

  // One normal (reps/kg) set row. The axis line holds index,
  // reps, kg, the side toggle (bilateral only), the RPE group
  // and remove — all on ONE straight horizontal axis,
  // vertically centred (align-items: center). No staggered
  // offsets: the toggle and the RPE group sit on the same
  // axis as the inputs, not on a second line.
  const renderNormalSet = (s, i) => {
    return (
      <div key={s._id || i} style={styles.setRow}>
        <div style={styles.setInputs}>
          <span style={styles.setIndex}>{i + 1}</span>
          <input
            type="text"
            inputMode="numeric"
            value={s.reps}
            onChange={(e) => updateSet(i, 'reps', e.target.value)}
            onBlur={() => blurSetField(i, 'reps')}
            placeholder="0"
            aria-label={t('gym.reps')}
            style={styles.setInput}
          />
          {!noKg && (
            <input
              type="text"
              inputMode="decimal"
              value={s.kg}
              onChange={(e) => updateSet(i, 'kg', e.target.value)}
              onBlur={() => blurSetField(i, 'kg')}
              placeholder="0"
              aria-label="kg"
              style={styles.setInput}
            />
          )}
          {isBilateral && (
            <SideToggle side={s.side || 'B'} onChange={(v) => updateSet(i, 'side', v)} />
          )}
          {renderRpe(s, i)}
          <button
            type="button"
            style={{ ...styles.removeButton, ...(sets.length === 1 ? styles.removeButtonDisabled : null) }}
            disabled={sets.length === 1}
            onClick={() => removeSet(i)}
            aria-label={t('gym.log.removeSet')}
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    )
  }

  if (!exercise && exerciseId !== 'custom') return null

  return (
    <div style={styles.screen}>
      {/* Header — back + exercise icon + exercise name. */}
      <div style={styles.header}>
        <button
          type="button"
          style={styles.backButton} data-flick="back"
          onClick={() => navigate(-1)}
          aria-label={t('gym.back')}
        >
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        {muscleOf(exercise).length ? (
          <MuscleBadge slugs={muscleOf(exercise)} size={48} />
        ) : (
          <ExerciseIcon icon={exercise?.icon} size={48} />
        )}
        <div style={styles.headerText}>
          <h1 style={styles.title}>
            {exercise ? exercise.name : (customName || t('gym.pick.custom'))}
          </h1>
          {exercise && (
            <div style={styles.sub}>
              {t(BODY_LABEL_KEYS[exercise.category])} · {t(TYPE_LABEL_KEYS[trainingTypeOf(exercise)])}
              {isTimed && <span style={styles.pillTimed}><Timer size={11} strokeWidth={2.4} />{t('gym.log.timed')}</span>}
              {isBilateral && <span style={styles.pillSide}>L/R</span>}
              {isBilateralSync && <span style={styles.pillSide}>L+R</span>}
            </div>
          )}
        </div>
      </div>

      {/* Custom exercise name. */}
      {isCustom && (
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          placeholder={t('gym.log.customName')}
          style={styles.customInput}
        />
      )}

      {/* Rest timer + last time in ONE compact frame, side by
          side: rest countdown on the left, the previous time's
          sets × weight with its "Χρήση" button on the right.
          Cardio has no rest timer, so it shows last time alone;
          with no last-time data the frame is just the timer. */}
      {(!isCardio || (exercise && (lastSets?.length > 0 || lastDuration))) && (
        <div style={styles.infoCard}>
          {!isCardio && (
            <div style={styles.infoCol}>
              {/* Keyed by exercise so the timer state (including
                  the auto-start) resets when the form opens for
                  another exercise — the component is reused
                  between /gym/log/:exerciseId pages. */}
              <RestTimer key={exerciseId} exercise={exercise} startSignal={restTimerKey} initialSeconds={autoStartSeconds} />
            </div>
          )}
          {!isCardio && exercise && (lastSets?.length > 0 || lastDuration) && (
            <div style={styles.infoDivider} aria-hidden="true" />
          )}
          {exercise && (lastSets?.length > 0 || lastDuration) && (
            <div style={styles.infoCol}>
              <div style={styles.lastTitle}>
                <Clock size={14} strokeWidth={2.2} />
                <span>{t('gym.log.lastTime')}</span>
              </div>
              <div style={styles.lastSummary}>{lastSummary()}</div>
              <button type="button" style={styles.lastButton} onClick={useLastTime}>
                {t('gym.log.lastTimeUse')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sets editor (strength only). */}
      {!isCardio && (
        <div style={styles.card}>
          {isBilateralSync ? (
            <>
              <div style={styles.setHeader}>
                <span style={styles.setHeaderCell}>{t('gym.log.set')}</span>
                <span style={{ ...styles.setHeaderCell, flex: 1 }}>{t('gym.log.left')}</span>
                <span style={{ ...styles.setHeaderCell, flex: 1 }}>{t('gym.log.right')}</span>
                {!noKg && <span style={{ ...styles.setHeaderCell, flex: 1 }}>kg</span>}
                <span style={{ width: 24 }} />
              </div>
              {sets.map((s, i) => (
                <div key={s._id || i} style={styles.setRow}>
                  <div style={styles.setInputs}>
                    <span style={styles.setIndex}>{i + 1}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={s.reps_l}
                      onChange={(e) => updateSet(i, 'reps_l', e.target.value)}
                      onBlur={() => blurSetField(i, 'reps_l')}
                      placeholder="0"
                      aria-label={t('gym.log.sideLeft')}
                      style={{ ...styles.setInput, flex: 1, width: 0 }}
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={s.reps_r}
                      onChange={(e) => updateSet(i, 'reps_r', e.target.value)}
                      onBlur={() => blurSetField(i, 'reps_r')}
                      placeholder="0"
                      aria-label={t('gym.log.sideRight')}
                      style={{ ...styles.setInput, flex: 1, width: 0 }}
                    />
                    {!noKg && (
                      <input
                        type="text"
                        inputMode="decimal"
                        value={s.kg}
                        onChange={(e) => updateSet(i, 'kg', e.target.value)}
                        onBlur={() => blurSetField(i, 'kg')}
                        placeholder="0"
                        aria-label="kg"
                        style={{ ...styles.setInput, flex: 1, width: 0 }}
                      />
                    )}
                    <button
                      type="button"
                      style={{ ...styles.removeButton, ...(sets.length === 1 ? styles.removeButtonDisabled : null) }}
                      disabled={sets.length === 1}
                      onClick={() => removeSet(i)}
                      aria-label={t('gym.log.removeSet')}
                    >
                      <X size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                  {/* RPE on its own line, indented under the inputs
                      (production's layout — three inputs leave no
                      room for it on the first line). */}
                  <div style={styles.rpeSyncLine}>{renderRpe(s, i)}</div>
                </div>
              ))}
            </>
          ) : isTimed ? (
            <>
              <div style={styles.timedHint}>{t('gym.log.timedHint')}</div>
              <ExerciseStopwatch
                onRecord={recordStopwatch}
                targetSecs={stopwatchTarget}
                hasEmptySet={sets.some((s) => s.secs === 0)}
              />
              <div style={styles.setHeader}>
                <span style={styles.setHeaderCell}>{t('gym.log.set')}</span>
                <span style={{ ...styles.setHeaderCell, flex: 1 }}>{t('gym.log.seconds')}</span>
                {isBilateral && <span style={{ width: 90 }} />}
                <span style={{ width: 24 }} />
              </div>
              {sets.map((s, i) => (
                <div key={s._id || i} style={styles.setRow}>
                  <div style={styles.setInputs}>
                    <span style={styles.setIndex}>{i + 1}</span>
                    <div style={{ ...styles.secsCell, ...(s.secs > 0 ? styles.secsCellFilled : null) }}>
                      {s.secs > 0 ? formatSeconds(s.secs) : '—'}
                    </div>
                    {isBilateral && (
                      <SideToggle side={s.side || 'B'} onChange={(v) => updateSet(i, 'side', v)} />
                    )}
                    <button
                      type="button"
                      style={{ ...styles.removeButton, ...(sets.length === 1 ? styles.removeButtonDisabled : null) }}
                      disabled={sets.length === 1}
                      onClick={() => removeSet(i)}
                      aria-label={t('gym.log.removeSet')}
                    >
                      <X size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              <div style={styles.setHeader}>
                <span style={styles.setHeaderCell}>{t('gym.log.set')}</span>
                <span style={styles.setHeaderCell}>{t('gym.reps')}</span>
                {!noKg && <span style={styles.setHeaderCell}>kg</span>}
                <span style={{ flex: 1 }} />
              </div>
              {sets.map((s, i) => renderNormalSet(s, i))}
            </>
          )}
          {!isWarmup && (
            <button type="button" style={styles.addSetButton} onClick={addSet}>
              + {t('gym.log.addSet')}
            </button>
          )}
        </div>
      )}

      {/* Cardio fields. */}
      {isCardio && (
        <>
          <div style={styles.fieldCard}>
            <span style={styles.fieldLabel}>{t('gym.log.duration')}</span>
            <input
              type="text"
              inputMode="numeric"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              onBlur={() => blurNumField('duration')}
              placeholder="0"
              aria-label={t('gym.log.duration')}
              style={styles.fieldInput}
            />
          </div>
          {needsSpeed && (
            <div style={styles.fieldCard}>
              <span style={styles.fieldLabel}>
                {exercise?.id === 'stationary_bike' ? t('gym.log.distance') : t('gym.log.speed')}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={exercise?.id === 'stationary_bike' ? distance : speed}
                onChange={(e) => (exercise?.id === 'stationary_bike' ? setDistance(e.target.value) : setSpeed(e.target.value))}
                onBlur={() => blurNumField(exercise?.id === 'stationary_bike' ? 'distance' : 'speed')}
                placeholder="0"
                aria-label={exercise?.id === 'stationary_bike' ? t('gym.log.distance') : t('gym.log.speed')}
                style={styles.fieldInput}
              />
            </div>
          )}
          {exercise?.id === 'stationary_bike' && distanceNum && durationNum ? (
            <div style={styles.bikeSpeed}>
              {(distanceNum / (durationNum / 60)).toFixed(1)} km/h
            </div>
          ) : null}
          {!needsSpeed && (
            <>
              <div style={styles.fieldCard}>
                <span style={styles.fieldLabel}>
                  {t('gym.log.distance')}
                  <span style={styles.optionalTag}>{t('gym.log.optional')}</span>
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  onBlur={() => blurNumField('distance')}
                  placeholder="0"
                  aria-label={t('gym.log.distance')}
                  style={styles.fieldInput}
                />
              </div>
              <div style={styles.card}>
                <div style={styles.intensityLabel}>
                  {t('gym.log.intensity')}
                  {!intensity && <span style={styles.autoTag}>{t('gym.log.intensityAuto')}</span>}
                </div>
                <div style={styles.intensityRow}>
                  {INTENSITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setIntensity(intensity === opt.val ? null : opt.val)}
                      style={{
                        ...styles.intensityButton,
                        ...(intensity === opt.val ? styles.intensityButtonActive : null),
                      }}
                      aria-pressed={intensity === opt.val}
                    >
                      <opt.Icon size={18} strokeWidth={2.2} />
                      <span style={styles.intensityButtonLabel}>{t(opt.labelKey)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          {exercise?.gps && (
            <div style={styles.gpsNote}>{t('gym.log.gpsNote')}</div>
          )}
        </>
      )}

      {/* Calorie estimate (only once something is entered). */}
      {estimatedCalories > 0 && (
        <div style={styles.estimate}>
          <Flame size={15} strokeWidth={2.2} />
          <span>≈ {estimatedCalories} kcal</span>
          <span style={styles.estimateTag}>({t('gym.log.estimate')})</span>
        </div>
      )}

      {/* Notes. */}
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder={t('gym.log.notes')}
        rows={2}
        style={styles.notesInput}
      />

      {/* Save. */}
      <button
        type="button"
        style={{ ...styles.saveButton, ...(!canSave() ? styles.saveButtonDisabled : null) }}
        disabled={!canSave()}
        onClick={handleSave}
      >
        {t('gym.log.save')}
      </button>

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('gym.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}

        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>

        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430,
    margin: '0 auto',
    minHeight: '100vh',
    padding: '20px 20px 96px',
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 10,
  },
  backButton: {
    background: 'none', border: 'none', cursor: 'pointer', padding: 4,
    color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  headerText: { flex: 1, minWidth: 0 },
  title: { margin: 0, fontSize: 18, fontWeight: 800, lineHeight: 1.2 },
  sub: {
    display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
    fontSize: 12, color: 'var(--muted)', marginTop: 2,
  },
  pillTimed: {
    display: 'inline-flex', alignItems: 'center', gap: 3,
    fontSize: 10, fontWeight: 600, color: 'var(--macro-kcal)',
    background: 'var(--tint-purple)', borderRadius: 6, padding: '2px 6px',
  },
  pillSide: {
    fontSize: 10, fontWeight: 600, color: 'var(--danger)',
    background: 'var(--tint-amber)', borderRadius: 6, padding: '2px 6px',
  },
  customInput: {
    padding: '10px 12px', borderRadius: 10, fontSize: 16,
    border: '1px solid var(--border-soft)', outline: 'none',
    background: 'var(--card-bg)', color: 'var(--text)', fontFamily: 'inherit',
  },
  // One frame, two columns: rest timer | last time. The frame
  // is the card; each column is compact so the sets editor
  // stays near the top of the screen.
  infoCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, display: 'flex', alignItems: 'stretch',
  },
  infoCol: {
    flex: 1, minWidth: 0, padding: '10px 12px',
    display: 'flex', flexDirection: 'column', gap: 6,
  },
  infoDivider: { width: 1, background: 'var(--border-soft)', margin: '10px 0', flexShrink: 0 },
  lastTitle: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    fontSize: 12, fontWeight: 700, color: 'var(--muted)', textAlign: 'center',
  },
  lastSummary: { fontSize: 13, fontWeight: 600, textAlign: 'center' },
  lastButton: {
    alignSelf: 'center', padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
    border: '1px solid var(--green)', background: 'transparent', color: 'var(--green)',
  },
  restCompact: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
  },
  restTitle: { display: 'flex', alignItems: 'center', gap: 6 },
  restMiddle: { display: 'flex', alignItems: 'center', gap: 8 },
  restAdjust: {
    flex: 1, maxWidth: 56, padding: '4px 0', borderRadius: 8, fontSize: 11, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
    background: 'transparent', border: '1px solid var(--border-soft)', color: 'var(--muted)',
  },
  restSkip: {
    padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600,
    cursor: 'pointer', fontFamily: 'inherit',
    background: 'var(--surface)', border: '1px solid var(--border-soft)', color: 'var(--muted)',
  },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 12, display: 'flex', flexDirection: 'column', gap: 8,
  },
  setHeader: {
    display: 'flex', gap: 4, alignItems: 'center',
    fontSize: 11, color: 'var(--muted)', padding: '0 4px',
  },
  setHeaderCell: { width: 44, textAlign: 'center', flexShrink: 0 },
  setRow: { display: 'flex', flexDirection: 'column', gap: 4 },
  setInputs: { display: 'flex', gap: 3, alignItems: 'center' },
  setIndex: {
    width: 14, textAlign: 'center', flexShrink: 0, fontSize: 13, color: 'var(--muted)',
  },
  setInput: {
    flex: 1, minWidth: 28, width: 0, padding: '6px 2px', borderRadius: 8, fontSize: 16,
    border: '1px solid var(--border-soft)', outline: 'none', textAlign: 'center',
    background: 'var(--surface)', color: 'var(--text)', fontFamily: 'inherit',
  },
  secsCell: {
    flex: 1, padding: '8px 10px', borderRadius: 8, fontSize: 15,
    border: '1px solid var(--border-soft)', color: 'var(--muted)',
  },
  secsCellFilled: { background: 'var(--tint-green)', color: 'var(--green)', fontWeight: 600 },
  removeButton: {
    width: 24, height: 28, border: 'none', borderRadius: 8, background: 'transparent',
    cursor: 'pointer', color: 'var(--muted)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0,
  },
  removeButtonDisabled: { opacity: 0.2, cursor: 'default' },
  // Difficulty control, inline on the set row: 4 icon-only
  // buttons (24px) in the set's level colours when selected.
  // The bilateral-sync RPE line uses production's own indent
  // (38px); the bilateral side toggle sits on the same line
  // as the inputs (compact segments), not on a second line.
  rpeInline: { display: 'flex', gap: 2, flexShrink: 0 },
  rpeInlineButton: {
    width: 24, height: 24, padding: 0, borderRadius: 8, flexShrink: 0,
    border: '1.5px solid var(--border-soft)', background: 'transparent',
    cursor: 'pointer', color: 'var(--muted)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  rpeInlineButtonDisabled: { opacity: 0.25, cursor: 'default' },
  rpeSyncLine: { display: 'flex', paddingInlineStart: 38 },
  addSetButton: {
    padding: '8px 0', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
    border: '1px dashed var(--border-soft)', background: 'transparent', color: 'var(--green)',
  },
  timedHint: { fontSize: 12, color: 'var(--muted)' },
  stopwatch: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '8px 0 4px',
  },
  stopwatchTime: { fontSize: 28, fontWeight: 800, fontVariantNumeric: 'tabular-nums' },
  stopwatchButtons: { display: 'flex', gap: 8, alignItems: 'center' },
  stopwatchButton: {
    display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 8,
    fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
    border: '1px solid var(--border-soft)', background: 'var(--surface)', color: 'var(--text)',
  },
  stopwatchButtonDisabled: { opacity: 0.4, cursor: 'default' },
  stopwatchIconButton: {
    width: 34, height: 34, borderRadius: 8, border: '1px solid var(--border-soft)',
    background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  sideToggle: {
    display: 'flex', gap: 2, flexShrink: 0,
    background: 'var(--surface)', border: '1px solid var(--border-soft)', borderRadius: 8, padding: 2,
  },
  sideButton: {
    padding: '3px 4px', borderRadius: 6, fontSize: 10, fontWeight: 700,
    border: 'none', background: 'transparent', cursor: 'pointer',
    color: 'var(--muted)', fontFamily: 'inherit',
  },
  sideButtonActive: { background: 'var(--green)', color: '#fff' },
  fieldCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: 12, display: 'flex', alignItems: 'center', gap: 10,
  },
  fieldLabel: { flex: 1, fontSize: 14, fontWeight: 600 },
  optionalTag: { fontSize: 11, color: 'var(--muted)', marginInlineStart: 6, fontWeight: 400 },
  fieldInput: {
    width: 80, padding: '8px 10px', borderRadius: 8, fontSize: 16,
    border: '1px solid var(--border-soft)', outline: 'none', textAlign: 'center',
    background: 'var(--surface)', color: 'var(--text)', fontFamily: 'inherit',
  },
  bikeSpeed: { fontSize: 12, color: 'var(--muted)', textAlign: 'center' },
  intensityLabel: { fontSize: 12, color: 'var(--muted)', fontWeight: 600 },
  autoTag: { opacity: 0.6, marginInlineStart: 4, fontWeight: 400 },
  intensityRow: { display: 'flex', gap: 6 },
  intensityButton: {
    flex: 1, padding: '8px 2px', borderRadius: 10, cursor: 'pointer',
    border: '1.5px solid var(--border-soft)', background: 'transparent',
    color: 'var(--muted)', display: 'flex', flexDirection: 'column',
    alignItems: 'center', gap: 3, fontFamily: 'inherit',
  },
  intensityButtonActive: { border: '1.5px solid var(--green)', background: 'var(--tint-green)', color: 'var(--green)' },
  intensityButtonLabel: { fontSize: 10, fontWeight: 600 },
  gpsNote: { fontSize: 12, color: 'var(--muted)', textAlign: 'center' },
  estimate: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    fontSize: 14, color: 'var(--muted)',
  },
  estimateTag: { fontSize: 12, opacity: 0.7 },
  notesInput: {
    padding: '10px 12px', borderRadius: 10, fontSize: 16,
    border: '1px solid var(--border-soft)', outline: 'none', resize: 'vertical',
    background: 'var(--card-bg)', color: 'var(--text)', fontFamily: 'inherit',
  },
  saveButton: {
    padding: '12px 0', borderRadius: 12, fontSize: 16, fontWeight: 600,
    border: 'none', cursor: 'pointer', fontFamily: 'inherit',
    background: 'var(--green)', color: '#fff',
  },
  saveButtonDisabled: { background: 'var(--border-soft)', cursor: 'default' },
  bottomNav: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 0, width: '100%', maxWidth: 430, boxSizing: 'border-box',
    display: 'grid', gridTemplateColumns: '1fr 1fr auto 1fr 1fr', alignItems: 'end', justifyItems: 'center',
    padding: '8px 8px 14px', background: 'var(--surface)',
    borderTop: '1px solid var(--border-soft)',
  },
  navItem: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
    padding: '4px 8px', color: 'var(--muted)', font: 'inherit', minWidth: 62,
  },
  navItemActive: { color: 'var(--green)' },
  navLabel: { fontSize: 11, fontWeight: 600 },
  fab: {
    width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'var(--green)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, marginTop: -22,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
}
