/**
 * exercisesDB.js — goNutriTrack · exercise database (preview port)
 *
 * Ported from production: src/lib/exercisesDB.js (v1.6.5, 144
 * exercises) + src/lib/muscleOf.js (muscle mapping) + the rest
 * defaults from src/pages/GymPage.jsx. Same shape everywhere:
 * id, English name (DATA — never an i18n key), category, type,
 * met, icon, noKg, timed, bilateral, bilateralSync, secPerRep,
 * needsSpeed, epoc, gps. Two preview-only additions:
 *  - trainingTypeOf(): production stores bands as type
 *    'bodyweight' with icon 'band'; the picker filters by
 *    training type, so bands get their own type here (derived
 *    from the icon, so the ported rows stay byte-identical).
 *    Aerobic = cardio type; anaerobic = all resistance work
 *    (weights, bands, bodyweight) outside warm-up.
 *  - CATEGORY_TINT: the pale tile colour per body part.
 *  - MUSCLE_ICON / muscleVisualFor(): the distinctive muscle
 *    icon per exercise — primary muscle first (from the mapping
 *    below), category fallback; CATEGORY_MUSCLE_COLOR is the
 *    vivid per-body-part icon colour (theme-aware variables).
 *    The tile is always tint background + vivid glyph, so the
 *    trained muscle reads at a glance in light and dark theme.
 * Production cardio names carry a map emoji (Outdoor Walk);
 * the emoji is stripped here — the preview has no emojis.
 * Calorie helpers are production's formulas, unchanged.
 */
import {
  Shirt,
  ChevronsUp,
  PersonStanding,
  Footprints,
  Dumbbell,
  Target,
  Activity,
  Flame,
} from 'lucide-react'

export const EXERCISE_CATEGORIES = [
  'warmup', 'chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio',
]

export const EXERCISES = [
  // ===== WARM-UP & STRETCHING =====
  { id: 'dynamic_warmup',      name: 'Dynamic Warm-up',       category: 'warmup', type: 'bodyweight', met: 3.5, icon: 'bodyweight', noKg: true, timed: true },
  { id: 'foam_rolling',        name: 'Foam Rolling',          category: 'warmup', type: 'bodyweight', met: 2.5, icon: 'bodyweight', noKg: true, timed: true },
  { id: 'static_stretching',   name: 'Static Stretching',     category: 'warmup', type: 'bodyweight', met: 2.3, icon: 'bodyweight', noKg: true, timed: true },
  { id: 'mobility_drills',     name: 'Mobility Drills',       category: 'warmup', type: 'bodyweight', met: 3.0, icon: 'bodyweight', noKg: true, timed: true },
  { id: 'light_cardio_warmup', name: 'Light Cardio Warm-up',  category: 'warmup', type: 'bodyweight', met: 4.0, icon: 'treadmill',  noKg: true, timed: true },
  { id: 'cooldown_stretch',    name: 'Cool-down Stretch',     category: 'warmup', type: 'bodyweight', met: 2.3, icon: 'bodyweight', noKg: true, timed: true },

  // ===== CHEST =====
  { id: 'bench_press',            name: 'Bench Press',              category: 'chest',     type: 'free_weight', met: 5.0, icon: 'barbell_bench' },
  { id: 'incline_bench_press',    name: 'Incline Bench Press',      category: 'chest',     type: 'free_weight', met: 5.0, icon: 'barbell_bench' },
  { id: 'dumbbell_bench_press',   name: 'Dumbbell Bench Press',     category: 'chest',     type: 'free_weight', met: 5.0, icon: 'dumbbell' },
  { id: 'chest_press_machine',    name: 'Chest Press Machine',      category: 'chest',     type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'dumbbell_fly',           name: 'Dumbbell Fly',             category: 'chest',     type: 'free_weight', met: 3.5, icon: 'dumbbell' },
  { id: 'cable_crossover',        name: 'Cable Crossover',          category: 'chest',     type: 'machine',     met: 3.5, icon: 'cable' },
  { id: 'pec_deck',               name: 'Pec Deck',                 category: 'chest',     type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'push_ups',               name: 'Push-ups',                 category: 'chest',     type: 'bodyweight',  met: 8.0, icon: 'bodyweight' },
  { id: 'incline_chest_machine',  name: 'Incline Chest Machine',    category: 'chest',     type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'pectoral_machine',       name: 'Pectoral Machine',         category: 'chest',     type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'chest_fly_machine',      name: 'Chest Fly Machine',        category: 'chest',     type: 'machine',     met: 3.5, icon: 'machine_press' },

  // ===== BACK =====
  { id: 'lat_pulldown',           name: 'Lat Pulldown',             category: 'back',      type: 'machine',     met: 3.5, icon: 'pulldown_tower' },
  { id: 'seated_cable_row',       name: 'Seated Cable Row',         category: 'back',      type: 'machine',     met: 3.5, icon: 'cable' },
  { id: 'pull_ups',               name: 'Pull-ups',                 category: 'back',      type: 'bodyweight',  met: 8.0, icon: 'pullup_bar' },
  { id: 'barbell_row',            name: 'Barbell Row',              category: 'back',      type: 'free_weight', met: 5.0, icon: 'barbell' },
  { id: 'dumbbell_row',           name: 'Dumbbell Row',             category: 'back',      type: 'free_weight', met: 5.0, icon: 'dumbbell',      bilateral: true },
  { id: 'deadlift',               name: 'Deadlift',                 category: 'back',      type: 'free_weight', met: 6.0, icon: 'barbell' },
  { id: 't_bar_row',              name: 'T-Bar Row',                category: 'back',      type: 'free_weight', met: 5.0, icon: 'barbell' },
  { id: 'back_extension',         name: 'Back Extension',           category: 'back',      type: 'bodyweight',  met: 4.0, icon: 'hyperextension', noKg: true, secPerRep: 3 },
  { id: 'upper_back_machine',     name: 'Upper Back Machine',       category: 'back',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'low_row_machine',        name: 'Low Row Machine',          category: 'back',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'assisted_pull_ups',      name: 'Assisted Pull-ups Machine',category: 'back',      type: 'machine',     met: 4.0, icon: 'pulldown_tower' },

  // ===== LEGS =====
  { id: 'squat',                  name: 'Squat',                    category: 'legs',      type: 'free_weight', met: 6.0, icon: 'barbell' },
  { id: 'leg_press',              name: 'Leg Press',                category: 'legs',      type: 'machine',     met: 5.0, icon: 'leg_press' },
  { id: 'leg_extension',          name: 'Leg Extension',            category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'leg_curl',               name: 'Leg Curl',                 category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'romanian_deadlift',      name: 'Romanian Deadlift',        category: 'legs',      type: 'free_weight', met: 5.0, icon: 'barbell' },
  { id: 'lunges',                 name: 'Lunges',                   category: 'legs',      type: 'free_weight', met: 5.0, icon: 'dumbbell',      bilateralSync: true },
  { id: 'bulgarian_split_squat',  name: 'Bulgarian Split Squat',    category: 'legs',      type: 'free_weight', met: 5.0, icon: 'dumbbell',      bilateralSync: true },
  { id: 'calf_raise_machine',     name: 'Calf Raise Machine',       category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'hip_thrust',             name: 'Hip Thrust',               category: 'legs',      type: 'free_weight', met: 5.0, icon: 'barbell' },
  { id: 'smith_machine_squat',    name: 'Smith Machine Squat',      category: 'legs',      type: 'machine',     met: 5.0, icon: 'smith' },
  { id: 'hip_abduction',          name: 'Hip Abduction Machine',    category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'goblet_squat',           name: 'Goblet Squat',             category: 'legs',      type: 'free_weight', met: 5.0, icon: 'kettlebell' },
  { id: 'leg_abductor',           name: 'Hip Abductor Machine',     category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'leg_adductor',           name: 'Hip Adductor Machine',     category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'glute_machine',          name: 'Glute Machine',            category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'seated_calf_raise',      name: 'Seated Calf Raise',        category: 'legs',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'hack_squat_machine',     name: 'Hack Squat Machine',       category: 'legs',      type: 'machine',     met: 5.0, icon: 'leg_press' },

  // ===== SHOULDERS =====
  { id: 'overhead_press',          name: 'Overhead Press',           category: 'shoulders', type: 'free_weight', met: 5.0, icon: 'barbell' },
  { id: 'dumbbell_shoulder_press', name: 'Dumbbell Shoulder Press',  category: 'shoulders', type: 'free_weight', met: 5.0, icon: 'dumbbell' },
  { id: 'lateral_raise',           name: 'Lateral Raise',            category: 'shoulders', type: 'free_weight', met: 3.5, icon: 'dumbbell' },
  { id: 'front_raise',             name: 'Front Raise',              category: 'shoulders', type: 'free_weight', met: 3.5, icon: 'dumbbell' },
  { id: 'rear_delt_fly',           name: 'Rear Delt Fly',            category: 'shoulders', type: 'free_weight', met: 3.5, icon: 'dumbbell' },
  { id: 'shoulder_press_machine',  name: 'Shoulder Press Machine',   category: 'shoulders', type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'face_pull',               name: 'Face Pull',                category: 'shoulders', type: 'machine',     met: 3.5, icon: 'cable' },
  { id: 'shrugs',                  name: 'Shrugs',                   category: 'shoulders', type: 'free_weight', met: 3.5, icon: 'dumbbell' },
  { id: 'cable_lateral_raise',     name: 'Cable Lateral Raise',      category: 'shoulders', type: 'machine',     met: 3.5, icon: 'cable',         bilateral: true },
  { id: 'rear_delt_machine',       name: 'Rear Delt Machine',        category: 'shoulders', type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'upright_row',             name: 'Upright Row',              category: 'shoulders', type: 'free_weight', met: 3.5, icon: 'barbell' },

  // ===== ARMS =====
  { id: 'barbell_curl',            name: 'Barbell Curl',             category: 'arms',      type: 'free_weight', met: 3.5, icon: 'barbell' },
  { id: 'dumbbell_curl',           name: 'Dumbbell Curl',            category: 'arms',      type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },
  { id: 'hammer_curl',             name: 'Hammer Curl',              category: 'arms',      type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },
  { id: 'preacher_curl',           name: 'Preacher Curl',            category: 'arms',      type: 'free_weight', met: 3.5, icon: 'barbell' },
  { id: 'triceps_pushdown',        name: 'Triceps Pushdown',         category: 'arms',      type: 'machine',     met: 3.5, icon: 'cable' },
  { id: 'overhead_triceps_ext',    name: 'Overhead Triceps Extension',category: 'arms',     type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },
  { id: 'skull_crushers',          name: 'Skull Crushers',           category: 'arms',      type: 'free_weight', met: 3.5, icon: 'barbell' },
  { id: 'dips',                    name: 'Dips',                     category: 'arms',      type: 'bodyweight',  met: 5.0, icon: 'bodyweight' },
  { id: 'arm_extension_machine',   name: 'Arm Extension Machine',    category: 'arms',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'arm_curl_machine',        name: 'Arm Curl Machine',         category: 'arms',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'cable_curl',              name: 'Cable Curl',               category: 'arms',      type: 'machine',     met: 3.5, icon: 'cable',         bilateral: true },
  { id: 'triceps_dip_machine',     name: 'Triceps Dip Machine',      category: 'arms',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'concentration_curl',      name: 'Concentration Curl',       category: 'arms',      type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },
  { id: 'incline_dumbbell_curl',   name: 'Incline Dumbbell Curl',    category: 'arms',      type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },
  { id: 'dumbbell_kickback',       name: 'Dumbbell Kickback',        category: 'arms',      type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },

  // ===== CORE =====
  { id: 'crunches',               name: 'Crunches',                 category: 'core',      type: 'bodyweight',  met: 3.8, icon: 'bodyweight',     noKg: true, secPerRep: 2 },
  { id: 'plank',                  name: 'Plank',                    category: 'core',      type: 'bodyweight',  met: 3.3, icon: 'plank',          noKg: true, timed: true },
  { id: 'leg_raises',             name: 'Leg Raises',               category: 'core',      type: 'bodyweight',  met: 3.5, icon: 'bodyweight',     noKg: true, secPerRep: 3 },
  { id: 'russian_twist',          name: 'Russian Twist',            category: 'core',      type: 'bodyweight',  met: 3.8, icon: 'kettlebell' },
  { id: 'cable_crunch',           name: 'Cable Crunch',             category: 'core',      type: 'machine',     met: 3.5, icon: 'cable' },
  { id: 'ab_machine_crunch',      name: 'Ab Machine Crunch',        category: 'core',      type: 'machine',     met: 3.5, icon: 'machine_press' },
  { id: 'roman_chair',            name: 'Roman Chair',              category: 'core',      type: 'machine',     met: 4.0, icon: 'hyperextension', noKg: true, secPerRep: 3 },
  { id: 'hanging_leg_raise',      name: 'Hanging Leg Raise',        category: 'core',      type: 'bodyweight',  met: 4.5, icon: 'pullup_bar',     noKg: true, secPerRep: 3 },
  { id: 'decline_crunch',         name: 'Decline Crunch',           category: 'core',      type: 'bodyweight',  met: 4.0, icon: 'bodyweight',     noKg: true, secPerRep: 2 },
  { id: 'woodchop_cable',         name: 'Cable Woodchop',           category: 'core',      type: 'machine',     met: 3.5, icon: 'cable',          bilateral: true },
  { id: 'dumbbell_side_bend',     name: 'Dumbbell Side Bend',       category: 'core',      type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },
  { id: 'weighted_crunch',        name: 'Weighted Crunch',          category: 'core',      type: 'free_weight', met: 3.8, icon: 'dumbbell' },
  { id: 'dumbbell_woodchop',      name: 'Dumbbell Woodchop',        category: 'core',      type: 'free_weight', met: 3.5, icon: 'dumbbell',      bilateral: true },
  { id: 'superman',               name: 'Superman',                 category: 'core',      type: 'bodyweight',  met: 2.5, icon: 'bodyweight',     noKg: true, secPerRep: 4 },
  { id: 'bird_dog',               name: 'Bird Dog',                 category: 'core',      type: 'bodyweight',  met: 2.2, icon: 'bodyweight',     noKg: true, bilateralSync: true, secPerRep: 4 },

  // ===== KETTLEBELL (inside the existing muscle categories) =====
  { id: 'kb_swing',         name: 'Kettlebell Swing',          category: 'legs',      type: 'free_weight', met: 6.0, icon: 'kettlebell' },
  { id: 'kb_deadlift',      name: 'Kettlebell Deadlift',       category: 'legs',      type: 'free_weight', met: 6.0, icon: 'kettlebell' },
  { id: 'kb_racked_lunge',  name: 'Kettlebell Racked Lunge',   category: 'legs',      type: 'free_weight', met: 5.0, icon: 'kettlebell', bilateralSync: true },
  { id: 'kb_row',           name: 'Kettlebell Single-arm Row', category: 'back',      type: 'free_weight', met: 5.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_clean_press',   name: 'Kettlebell Clean & Press',  category: 'shoulders', type: 'free_weight', met: 5.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_press',         name: 'Kettlebell Overhead Press', category: 'shoulders', type: 'free_weight', met: 5.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_snatch',        name: 'Kettlebell Snatch',         category: 'shoulders', type: 'free_weight', met: 6.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_get_up',        name: 'Turkish Get-Up',            category: 'core',      type: 'free_weight', met: 4.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_windmill',      name: 'Kettlebell Windmill',       category: 'core',      type: 'free_weight', met: 3.5, icon: 'kettlebell', bilateral: true },
  { id: 'kb_farmers_carry', name: "Farmer's Carry",            category: 'core',      type: 'free_weight', met: 5.0, icon: 'kettlebell', noKg: true, timed: true },
  { id: 'kb_front_squat',   name: 'Kettlebell Front Squat',    category: 'legs',      type: 'free_weight', met: 5.0, icon: 'kettlebell' },
  { id: 'kb_thruster',      name: 'Kettlebell Thruster',       category: 'legs',      type: 'free_weight', met: 6.0, icon: 'kettlebell' },
  { id: 'kb_sumo_deadlift', name: 'Kettlebell Sumo Deadlift',  category: 'legs',      type: 'free_weight', met: 6.0, icon: 'kettlebell' },
  { id: 'kb_calf_raise',    name: 'Kettlebell Calf Raise',     category: 'legs',      type: 'free_weight', met: 3.5, icon: 'kettlebell' },
  { id: 'kb_clean',         name: 'Kettlebell Clean',          category: 'legs',      type: 'free_weight', met: 6.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_suitcase_dl',   name: 'Kettlebell Suitcase Deadlift', category: 'legs',   type: 'free_weight', met: 5.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_push_press',    name: 'Kettlebell Push Press',     category: 'shoulders', type: 'free_weight', met: 5.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_high_pull',     name: 'Kettlebell High Pull',      category: 'shoulders', type: 'free_weight', met: 6.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_halo',          name: 'Kettlebell Halo',           category: 'shoulders', type: 'free_weight', met: 3.5, icon: 'kettlebell' },
  { id: 'kb_renegade_row',  name: 'Kettlebell Renegade Row',   category: 'back',      type: 'free_weight', met: 6.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_curl',          name: 'Kettlebell Curl',           category: 'arms',      type: 'free_weight', met: 3.5, icon: 'kettlebell', bilateral: true },
  { id: 'kb_triceps_ext',   name: 'Kettlebell Overhead Triceps Ext.', category: 'arms', type: 'free_weight', met: 3.5, icon: 'kettlebell' },
  { id: 'kb_around_world',  name: 'Kettlebell Around the World',category: 'core',     type: 'free_weight', met: 3.5, icon: 'kettlebell' },
  { id: 'kb_figure_8',      name: 'Kettlebell Figure 8',       category: 'core',      type: 'free_weight', met: 4.0, icon: 'kettlebell' },
  { id: 'kb_floor_press',   name: 'Kettlebell Floor Press',    category: 'chest',     type: 'free_weight', met: 5.0, icon: 'kettlebell', bilateral: true },
  { id: 'kb_floor_fly',     name: 'Kettlebell Floor Fly',      category: 'chest',     type: 'free_weight', met: 3.5, icon: 'kettlebell' },
  { id: 'kb_pullover',      name: 'Kettlebell Pullover',       category: 'chest',     type: 'free_weight', met: 4.0, icon: 'kettlebell' },
  { id: 'kb_bent_row',      name: 'Kettlebell Bent-over Row',  category: 'back',      type: 'free_weight', met: 5.0, icon: 'kettlebell' },
  { id: 'kb_gorilla_row',   name: 'Kettlebell Gorilla Row',    category: 'back',      type: 'free_weight', met: 6.0, icon: 'kettlebell', bilateral: true },

  // ===== RESISTANCE BANDS (no kg — calories from MET x body weight x time) =====
  { id: 'band_chest_press',   name: 'Band Chest Press',        category: 'chest',     type: 'bodyweight', met: 4.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_fly',           name: 'Band Fly',                category: 'chest',     type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_row',           name: 'Band Row',                category: 'back',      type: 'bodyweight', met: 4.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_lat_pulldown',  name: 'Band Lat Pulldown',       category: 'back',      type: 'bodyweight', met: 4.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_pull_apart',    name: 'Band Pull-apart',         category: 'back',      type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_face_pull',     name: 'Band Face Pull',          category: 'back',      type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_overhead_press',name: 'Band Overhead Press',     category: 'shoulders', type: 'bodyweight', met: 4.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_lateral_raise', name: 'Band Lateral Raise',      category: 'shoulders', type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_upright_row',   name: 'Band Upright Row',        category: 'shoulders', type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_curl',          name: 'Band Biceps Curl',        category: 'arms',      type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_triceps_pushdown', name: 'Band Triceps Pushdown',category: 'arms',     type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_triceps_ext',   name: 'Band Overhead Triceps Ext.', category: 'arms',  type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_squat',         name: 'Band Squat',              category: 'legs',      type: 'bodyweight', met: 5.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_rdl',           name: 'Band Romanian Deadlift',  category: 'legs',      type: 'bodyweight', met: 5.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_glute_bridge',  name: 'Band Glute Bridge',       category: 'legs',      type: 'bodyweight', met: 4.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_leg_curl',      name: 'Band Leg Curl',           category: 'legs',      type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_lateral_walk',  name: 'Band Lateral Walk',       category: 'legs',      type: 'bodyweight', met: 4.0, icon: 'band', noKg: true, secPerRep: 3 },
  { id: 'band_woodchop',      name: 'Band Woodchop',           category: 'core',      type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3, bilateral: true },
  { id: 'band_pallof_press',  name: 'Band Pallof Press',       category: 'core',      type: 'bodyweight', met: 3.5, icon: 'band', noKg: true, secPerRep: 3, bilateral: true },

  // ===== CARDIO =====
  { id: 'outdoor_walk',    name: 'Outdoor Walk',   category: 'cardio', type: 'cardio', met: 3.8,  needsSpeed: false, epoc: false, icon: 'treadmill', gps: true },
  { id: 'outdoor_run',     name: 'Outdoor Run',    category: 'cardio', type: 'cardio', met: 9.8,  needsSpeed: false, epoc: true,  icon: 'treadmill', gps: true },
  { id: 'outdoor_cycling', name: 'Outdoor Cycling', category: 'cardio', type: 'cardio', met: 7.5,  needsSpeed: false, epoc: false, icon: 'bike',      gps: true },
  { id: 'treadmill_walk', name: 'Treadmill (Walk)', category: 'cardio', type: 'cardio', met: 4.3,  needsSpeed: true,  epoc: false, icon: 'treadmill' },
  { id: 'treadmill_run',  name: 'Treadmill (Run)',  category: 'cardio', type: 'cardio', met: 8.8,  needsSpeed: true,  epoc: false, icon: 'treadmill' },
  { id: 'stationary_bike',name: 'Stationary Bike',  category: 'cardio', type: 'cardio', met: 6.8,  needsSpeed: true,  epoc: false, icon: 'bike' },
  { id: 'elliptical',     name: 'Elliptical',       category: 'cardio', type: 'cardio', met: 5.0,  needsSpeed: false, epoc: false, icon: 'elliptical' },
  { id: 'rowing_machine', name: 'Rowing Machine',   category: 'cardio', type: 'cardio', met: 7.0,  needsSpeed: false, epoc: false, icon: 'rowing' },
  { id: 'stair_climber',  name: 'Stair Climber',    category: 'cardio', type: 'cardio', met: 9.0,  needsSpeed: false, epoc: false, icon: 'stairs' },
  { id: 'jump_rope',      name: 'Jump Rope',        category: 'cardio', type: 'cardio', met: 11.0, needsSpeed: false, epoc: true,  icon: 'jump_rope' },
]

const byId = Object.fromEntries(EXERCISES.map((ex) => [ex.id, ex]))
export const getExercise = (id) => byId[id] || null

export const getExercisesByCategory = (category) =>
  category === 'all' ? EXERCISES : EXERCISES.filter((ex) => ex.category === category)

const normalize = (str) =>
  (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const searchExercises = (query) => {
  const q = normalize(query).trim()
  if (!q) return EXERCISES
  return EXERCISES.filter((ex) => normalize(ex.name).includes(q))
}

// Training type — the picker's filter dimension. Production
// stores bands as type 'bodyweight' with icon 'band'; the type
// is derived from the icon so the ported rows stay identical.
// Aerobic is cardio; anaerobic is all resistance work outside
// warm-up (weights, bands, bodyweight strength).
export const TRAINING_TYPES = ['weights', 'bands', 'bodyweight', 'aerobic', 'anaerobic', 'warmup']

export function trainingTypeOf(ex) {
  if (!ex) return 'bodyweight'
  if (ex.category === 'warmup') return 'warmup'
  if (ex.icon === 'band') return 'bands'
  if (ex.type === 'cardio') return 'aerobic'
  if (ex.type === 'free_weight' || ex.type === 'machine') return 'weights'
  return 'bodyweight'
}

export function matchesTrainingType(ex, type) {
  if (type === 'all') return true
  if (type === 'anaerobic') {
    return ex.category !== 'warmup' && ex.type !== 'cardio'
  }
  return trainingTypeOf(ex) === type
}

// Pale tile colour per body part (CSS variables from globals.css).
export const CATEGORY_TINT = {
  warmup: 'var(--tint-amber)',
  chest: 'var(--tint-blue)',
  back: 'var(--tint-purple)',
  legs: 'var(--tint-green)',
  shoulders: 'var(--tint-sky)',
  arms: 'var(--tint-food)',
  core: 'var(--tint-fiber)',
  cardio: 'var(--tint-mint)',
}

// Vivid icon colour per body part (theme-aware variables from
// globals.css) — one hue per body part, consistent everywhere.
export const CATEGORY_MUSCLE_COLOR = {
  warmup: 'var(--muscle-warmup)',
  chest: 'var(--muscle-chest)',
  back: 'var(--muscle-back)',
  legs: 'var(--muscle-legs)',
  shoulders: 'var(--muscle-shoulders)',
  arms: 'var(--muscle-arms)',
  core: 'var(--muscle-core)',
  cardio: 'var(--muscle-cardio)',
}

// Distinctive muscle icon per primary muscle (lucide). Chosen so
// the glyph itself reads as the trained muscle: Shirt is the
// torso (chest), ChevronsUp the raised shoulders (deltoids),
// PersonStanding the back, Footprints the legs, Dumbbell the
// arms (curl / pushdown), Target the core.
const MUSCLE_ICON = {
  chest: Shirt,
  front_deltoids: ChevronsUp,
  back_deltoids: ChevronsUp,
  upper_back: PersonStanding,
  lower_back: PersonStanding,
  trapezius: PersonStanding,
  quadriceps: Footprints,
  hamstring: Footprints,
  gluteal: Footprints,
  calves: Footprints,
  abductors: Footprints,
  abductor: Footprints,
  biceps: Dumbbell,
  triceps: Dumbbell,
  forearm: Dumbbell,
  abs: Target,
  obliques: Target,
}

// Category fallback icon (warm-up / cardio have no muscle
// mapping; custom exercises have no exercise at all).
export const CATEGORY_ICON = {
  warmup: Flame,
  chest: Shirt,
  back: PersonStanding,
  legs: Footprints,
  shoulders: ChevronsUp,
  arms: Dumbbell,
  core: Target,
  cardio: Activity,
}

// The muscle visual for one exercise: { Icon, tint, color }.
// Icon comes from the primary muscle, colour + tile from the
// body-part category, so the same exercise always shows the
// same tile in the hub, the picker and the form. Custom (no
// exercise) falls back to a neutral Dumbbell.
export function muscleVisualFor(exercise) {
  if (!exercise) return { Icon: Dumbbell, tint: 'var(--surface)', color: 'var(--muted)' }
  const muscles = muscleOf(exercise)
  const Icon = (muscles.length > 0 && MUSCLE_ICON[muscles[0]])
    || CATEGORY_ICON[exercise.category]
    || Dumbbell
  return {
    Icon,
    tint: CATEGORY_TINT[exercise.category] || 'var(--surface)',
    color: CATEGORY_MUSCLE_COLOR[exercise.category] || 'var(--muted)',
  }
}

// Muscle mapping — ported from production's muscleOf.js.
// Primary muscle first. Warm-up / cardio have no mapping
// (the picker falls back to the body-part icon instead).
const EXERCISE_MUSCLES = {
  bench_press: ['chest', 'front_deltoids', 'triceps'],
  incline_bench_press: ['chest', 'front_deltoids', 'triceps'],
  dumbbell_bench_press: ['chest', 'front_deltoids', 'triceps'],
  chest_press_machine: ['chest', 'triceps'],
  dumbbell_fly: ['chest', 'front_deltoids'],
  cable_crossover: ['chest', 'front_deltoids'],
  pec_deck: ['chest'],
  push_ups: ['chest', 'triceps', 'front_deltoids'],
  incline_chest_machine: ['chest', 'front_deltoids'],
  pectoral_machine: ['chest'],
  chest_fly_machine: ['chest'],
  lat_pulldown: ['upper_back', 'biceps'],
  seated_cable_row: ['upper_back', 'biceps'],
  pull_ups: ['upper_back', 'biceps'],
  barbell_row: ['upper_back', 'biceps'],
  dumbbell_row: ['upper_back', 'biceps'],
  deadlift: ['lower_back', 'gluteal', 'hamstring'],
  t_bar_row: ['upper_back', 'biceps'],
  back_extension: ['lower_back'],
  upper_back_machine: ['upper_back'],
  low_row_machine: ['upper_back', 'biceps'],
  assisted_pull_ups: ['upper_back', 'biceps'],
  squat: ['quadriceps', 'gluteal'],
  leg_press: ['quadriceps', 'gluteal'],
  leg_extension: ['quadriceps'],
  leg_curl: ['hamstring'],
  romanian_deadlift: ['hamstring', 'gluteal'],
  lunges: ['quadriceps', 'gluteal'],
  bulgarian_split_squat: ['quadriceps', 'gluteal'],
  calf_raise_machine: ['calves'],
  hip_thrust: ['gluteal', 'hamstring'],
  smith_machine_squat: ['quadriceps', 'gluteal'],
  hip_abduction: ['abductors'],
  goblet_squat: ['quadriceps', 'gluteal'],
  leg_abductor: ['abductors'],
  leg_adductor: ['abductor'],
  glute_machine: ['gluteal'],
  seated_calf_raise: ['calves'],
  hack_squat_machine: ['quadriceps', 'gluteal'],
  overhead_press: ['front_deltoids', 'triceps'],
  dumbbell_shoulder_press: ['front_deltoids', 'triceps'],
  lateral_raise: ['front_deltoids'],
  front_raise: ['front_deltoids'],
  rear_delt_fly: ['back_deltoids'],
  shoulder_press_machine: ['front_deltoids', 'triceps'],
  face_pull: ['back_deltoids', 'trapezius'],
  shrugs: ['trapezius'],
  cable_lateral_raise: ['front_deltoids'],
  rear_delt_machine: ['back_deltoids'],
  upright_row: ['front_deltoids', 'trapezius'],
  barbell_curl: ['biceps'],
  dumbbell_curl: ['biceps'],
  hammer_curl: ['biceps', 'forearm'],
  preacher_curl: ['biceps'],
  triceps_pushdown: ['triceps'],
  overhead_triceps_ext: ['triceps'],
  skull_crushers: ['triceps'],
  dips: ['triceps', 'chest'],
  arm_extension_machine: ['triceps'],
  arm_curl_machine: ['biceps'],
  cable_curl: ['biceps'],
  triceps_dip_machine: ['triceps'],
  concentration_curl: ['biceps'],
  incline_dumbbell_curl: ['biceps'],
  dumbbell_kickback: ['triceps'],
  crunches: ['abs'],
  plank: ['abs'],
  leg_raises: ['abs'],
  russian_twist: ['obliques', 'abs'],
  cable_crunch: ['abs'],
  ab_machine_crunch: ['abs'],
  roman_chair: ['lower_back'],
  hanging_leg_raise: ['abs'],
  decline_crunch: ['abs'],
  woodchop_cable: ['obliques', 'abs'],
  dumbbell_side_bend: ['obliques'],
  weighted_crunch: ['abs'],
  dumbbell_woodchop: ['obliques', 'abs'],
  superman: ['lower_back'],
  bird_dog: ['lower_back', 'abs'],
  kb_swing: ['gluteal', 'hamstring', 'lower_back'],
  kb_deadlift: ['gluteal', 'hamstring', 'lower_back'],
  kb_racked_lunge: ['quadriceps', 'gluteal'],
  kb_row: ['upper_back', 'biceps'],
  kb_clean_press: ['front_deltoids', 'triceps', 'trapezius'],
  kb_press: ['front_deltoids', 'triceps'],
  kb_snatch: ['front_deltoids', 'trapezius', 'triceps'],
  kb_get_up: ['abs', 'obliques', 'front_deltoids'],
  kb_windmill: ['obliques', 'abs'],
  kb_farmers_carry: ['trapezius', 'forearm', 'abs'],
  kb_front_squat: ['quadriceps', 'gluteal'],
  kb_thruster: ['quadriceps', 'gluteal', 'front_deltoids'],
  kb_sumo_deadlift: ['gluteal', 'hamstring', 'quadriceps'],
  kb_calf_raise: ['calves'],
  kb_clean: ['gluteal', 'hamstring', 'trapezius'],
  kb_suitcase_dl: ['gluteal', 'hamstring', 'obliques'],
  kb_push_press: ['front_deltoids', 'triceps', 'trapezius'],
  kb_high_pull: ['front_deltoids', 'trapezius', 'back_deltoids'],
  kb_halo: ['front_deltoids', 'trapezius'],
  kb_renegade_row: ['upper_back', 'biceps', 'abs'],
  kb_curl: ['biceps'],
  kb_triceps_ext: ['triceps'],
  kb_around_world: ['obliques', 'abs'],
  kb_figure_8: ['obliques', 'abs'],
  kb_floor_press: ['chest', 'triceps', 'front_deltoids'],
  kb_floor_fly: ['chest', 'front_deltoids'],
  kb_pullover: ['chest', 'upper_back'],
  kb_bent_row: ['upper_back', 'biceps'],
  kb_gorilla_row: ['upper_back', 'biceps'],
  band_chest_press: ['chest', 'triceps', 'front_deltoids'],
  band_fly: ['chest', 'front_deltoids'],
  band_row: ['upper_back', 'biceps'],
  band_lat_pulldown: ['upper_back', 'biceps'],
  band_pull_apart: ['back_deltoids', 'upper_back'],
  band_face_pull: ['back_deltoids', 'trapezius'],
  band_overhead_press: ['front_deltoids', 'triceps'],
  band_lateral_raise: ['front_deltoids'],
  band_upright_row: ['front_deltoids', 'trapezius'],
  band_curl: ['biceps'],
  band_triceps_pushdown: ['triceps'],
  band_triceps_ext: ['triceps'],
  band_squat: ['quadriceps', 'gluteal'],
  band_rdl: ['hamstring', 'gluteal'],
  band_glute_bridge: ['gluteal', 'hamstring'],
  band_leg_curl: ['hamstring'],
  band_lateral_walk: ['abductors', 'gluteal'],
  band_woodchop: ['obliques', 'abs'],
  band_pallof_press: ['obliques', 'abs'],
}

const CATEGORY_FALLBACK = {
  chest: ['chest'],
  back: ['upper_back'],
  legs: ['quadriceps'],
  shoulders: ['front_deltoids'],
  arms: ['biceps'],
  core: ['abs'],
}

export function muscleOf(exercise) {
  if (!exercise) return []
  if (exercise.id && EXERCISE_MUSCLES[exercise.id]) return EXERCISE_MUSCLES[exercise.id]
  return CATEGORY_FALLBACK[exercise.category] || []
}

// Rest defaults per body part — from production's GymPage.
export const REST_DEFAULTS = { legs: 120, back: 120, chest: 120, shoulders: 90, arms: 90, core: 60, cardio: 60, warmup: 30, cooldown: 30 }
export const REST_MIN = 15
export const REST_MAX = 300

export function getRestSeconds(exercise) {
  return REST_DEFAULTS[exercise?.category] || 60
}

// Calorie helpers — production's formulas, unchanged.
function rpeFactor(rpe) {
  if (rpe <= 6) return 0.06
  if (rpe <= 7) return 0.07
  if (rpe <= 8) return 0.08
  return 0.09
}

function estimate1RM(kg, reps) {
  if (!kg || !reps) return 0
  return kg * (1 + reps / 30)
}

export function estimateRPE(kg, reps) {
  if (!kg || !reps) return 7
  const oneRM = estimate1RM(kg, reps)
  const pct = kg / oneRM
  if (pct < 0.65) return 6
  if (pct < 0.72) return 7
  if (pct < 0.78) return 8
  return 9
}

export function metFromSpeed(exerciseId, speedKmh) {
  if (!speedKmh || speedKmh <= 0) return 5.0
  switch (exerciseId) {
    case 'treadmill_walk':
      if (speedKmh <= 4) return 3.0
      if (speedKmh <= 5) return 3.5
      if (speedKmh <= 6) return 4.3
      return 5.0
    case 'treadmill_run':
      if (speedKmh <= 8) return 8.3
      if (speedKmh <= 10) return 10.0
      if (speedKmh <= 12) return 11.5
      if (speedKmh <= 14) return 12.5
      return 14.0
    case 'stationary_bike':
      if (speedKmh <= 16) return 4.0
      if (speedKmh <= 20) return 8.0
      if (speedKmh <= 25) return 10.0
      return 12.0
    default:
      return 5.0
  }
}

const INTENSITY_MULTIPLIER = { 1: 0.7, 2: 1.0, 3: 1.3, 4: 1.6 }

export const calcCardioCalories = (exercise, durationMinutes, bodyWeightKg, speedKmh = null, intensity = null) => {
  if (!exercise || !durationMinutes || !bodyWeightKg) return 0
  let met
  if (exercise.needsSpeed) { met = metFromSpeed(exercise.id, speedKmh) }
  else { const multiplier = INTENSITY_MULTIPLIER[intensity] || 1.0; met = (exercise.met || 5.0) * multiplier }
  const hours = durationMinutes / 60.0
  const kcal = met * bodyWeightKg * hours
  return Math.round(kcal * (exercise.epoc ? 1.10 : 1.0))
}

export const calcStrengthCalories = (sets, bodyWeightKg = 75) => {
  if (!sets?.length) return 0
  const bwMultiplier = bodyWeightKg / 75.0
  const raw = sets.reduce((total, s) => {
    const limbs = s.limbs || 1
    if (s.noKg) {
      const totalReps = s.reps_l !== undefined
        ? (parseInt(s.reps_l) || 0) + (parseInt(s.reps_r) || 0)
        : (parseInt(s.reps) || 0)
      if (!totalReps && !s.secs) return total
      const secPerRep = s.secPerRep || 3
      const durationMin = s.secs
        ? s.secs / 60
        : (totalReps * secPerRep) / 60
      const met = s.met || 3.5
      return total + met * bodyWeightKg * 0.0175 * durationMin * limbs
    }
    if (!s.reps || !s.kg) return total
    const rpe = s.rpe || estimateRPE(s.kg, s.reps)
    return total + (s.reps * s.kg * rpeFactor(rpe)) * 0.1 * bwMultiplier * limbs
  }, 0)
  return Math.round(raw * 1.06)
}

export const calcWorkoutCalories = (exercise, sets, bodyWeightKg, durationMinutes, speedKmh, intensity) => {
  if (!exercise) return 0
  if (exercise.type === 'cardio') return calcCardioCalories(exercise, durationMinutes, bodyWeightKg, speedKmh, intensity)
  return calcStrengthCalories(sets, bodyWeightKg)
}
