/**
 * ExerciseIcon — equipment illustrations for the Gym screens.
 * Refined duotone SVGs, adapted from production
 * (src/components/ExerciseIcon.jsx, 20 keys keyed to the exercisesDB
 * `icon` field). Same keys, same equipment per icon; the artwork was
 * reworked for the preview: consistent stroke weights (main outlines 2,
 * line work 2.5, fine detail 1.5 — nothing thinner, so the icons stay
 * legible at 32px), a stronger base tone (--icon-base, clearly visible
 * against the card in both themes instead of production's near-white
 * --border-soft), and cleaner proportions. No coloured tile or
 * background behind the icon — it renders bare, as in production.
 * Colours are CSS variables so the duotone look survives the dark theme:
 * --icon-base (light #d8d8e4 / dark #3a4150), --purple (light #534AB7 /
 * dark #9d97e8). Unknown or missing key: the '?' fallback tile.
 * Unlike production, the var() calls carry no hex fallback:
 * the preview's dark-theme checks scan the rendered DOM for
 * hex colours, and the tokens exist in globals.css in both
 * themes, so a fallback is unnecessary here.
 */

const BASE = 'var(--icon-base)'
const ACC = 'var(--purple)'

// Base-filled shape: light fill, accent outline.
const B = { fill: BASE, stroke: ACC }
// Line work: accent stroke only.
const S = { fill: 'none', stroke: ACC, strokeLinecap: 'round', strokeLinejoin: 'round' }
// Solid accent shape.
const A = { fill: ACC, stroke: 'none' }

const ICONS = {
  // Barbell on a flat bench — bar, plates, grips, bench frame.
  barbell_bench: (
    <g>
      <rect x="5" y="18" width="70" height="7" rx="3.5" {...B} strokeWidth="2" />
      <rect x="10" y="10" width="7" height="22" rx="3" {...A} />
      <rect x="63" y="10" width="7" height="22" rx="3" {...A} />
      <rect x="27" y="19" width="4" height="10" rx="2" {...S} strokeWidth="2" />
      <rect x="49" y="19" width="4" height="10" rx="2" {...S} strokeWidth="2" />
      <rect x="18" y="32" width="44" height="8" rx="3" {...B} strokeWidth="2" />
      <rect x="27" y="40" width="6" height="12" rx="2" {...B} strokeWidth="2" />
      <rect x="47" y="40" width="6" height="12" rx="2" {...B} strokeWidth="2" />
    </g>
  ),
  // Barbell — bar, plates, grips. Same bar as the bench, no bench.
  barbell: (
    <g>
      <rect x="5" y="18" width="70" height="7" rx="3.5" {...B} strokeWidth="2" />
      <rect x="10" y="10" width="7" height="22" rx="3" {...A} />
      <rect x="63" y="10" width="7" height="22" rx="3" {...A} />
      <rect x="27" y="19" width="4" height="10" rx="2" {...S} strokeWidth="2" />
      <rect x="49" y="19" width="4" height="10" rx="2" {...S} strokeWidth="2" />
    </g>
  ),
  // Dumbbell — handle with a large and a small plate per side.
  dumbbell: (
    <g>
      <rect x="22" y="19" width="36" height="7" rx="3.5" {...B} strokeWidth="2" />
      <rect x="10" y="8" width="9" height="29" rx="3" {...A} />
      <rect x="19" y="13" width="6" height="19" rx="2" {...A} />
      <rect x="61" y="8" width="9" height="29" rx="3" {...A} />
      <rect x="55" y="13" width="6" height="19" rx="2" {...A} />
    </g>
  ),
  // Seated chest-press machine — frame, seat, handles, weight stack.
  machine_press: (
    <g>
      <rect x="18" y="8" width="44" height="56" rx="5" {...B} strokeWidth="2" />
      <rect x="24" y="44" width="32" height="8" rx="3" {...A} />
      <rect x="6" y="24" width="14" height="7" rx="3" {...B} strokeWidth="2" />
      <rect x="60" y="24" width="14" height="7" rx="3" {...B} strokeWidth="2" />
      <rect x="28" y="14" width="24" height="7" rx="2" {...A} />
      <rect x="28" y="23" width="24" height="5" rx="1" {...B} strokeWidth="1.5" />
      <rect x="28" y="30" width="24" height="5" rx="1" {...B} strokeWidth="1.5" />
    </g>
  ),
  // Cable tower — tower, pulleys, cable, base, weight stack.
  cable: (
    <g>
      <rect x="30" y="5" width="20" height="66" rx="4" {...B} strokeWidth="2" />
      <circle cx="40" cy="14" r="8" {...B} strokeWidth="2" />
      <circle cx="40" cy="14" r="3" {...A} />
      <circle cx="40" cy="60" r="6" {...B} strokeWidth="2" />
      <line x1="40" y1="22" x2="40" y2="54" {...S} strokeWidth="2" />
      <rect x="24" y="64" width="32" height="7" rx="3" {...A} />
      <line x1="24" y1="47" x2="56" y2="47" {...S} strokeWidth="2" />
      <rect x="52" y="8" width="16" height="7" rx="2" {...A} />
      <rect x="52" y="17" width="16" height="5" rx="1" {...B} strokeWidth="1.5" />
      <rect x="52" y="24" width="16" height="5" rx="1" {...B} strokeWidth="1.5" />
    </g>
  ),
  // Resistance band — loop with two handles (double-stroke curve so the
  // band reads as an outlined stroke, not a flat line).
  band: (
    <g>
      <ellipse cx="40" cy="68" rx="12" ry="3" {...A} opacity="0.2" />
      <path d="M12 48 C 12 10, 68 10, 68 48" {...S} strokeWidth="7" />
      <path d="M12 48 C 12 10, 68 10, 68 48" fill="none" stroke={BASE} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="12" cy="50" rx="6" ry="11" {...B} strokeWidth="3.5" />
      <ellipse cx="68" cy="50" rx="6" ry="11" {...B} strokeWidth="3.5" />
    </g>
  ),
  // Lat pulldown tower — tower, pulley, bar, weight stack.
  pulldown_tower: (
    <g>
      <rect x="32" y="5" width="16" height="56" rx="4" {...B} strokeWidth="2" />
      <circle cx="40" cy="14" r="8" {...B} strokeWidth="2" />
      <circle cx="40" cy="14" r="3" {...A} />
      <line x1="40" y1="22" x2="40" y2="42" {...S} strokeWidth="2" />
      <rect x="12" y="47" width="56" height="7" rx="3.5" {...B} strokeWidth="2" />
      <line x1="20" y1="53" x2="32" y2="63" {...S} strokeWidth="2.5" />
      <line x1="60" y1="53" x2="48" y2="63" {...S} strokeWidth="2.5" />
      <rect x="52" y="8" width="16" height="7" rx="2" {...A} />
      <rect x="52" y="17" width="16" height="5" rx="1" {...B} strokeWidth="1.5" />
      <rect x="52" y="24" width="16" height="5" rx="1" {...B} strokeWidth="1.5" />
    </g>
  ),
  // Pull-up bar — bar, posts, grips, hanging figure (head only).
  pullup_bar: (
    <g>
      <rect x="5" y="10" width="70" height="9" rx="4.5" {...B} strokeWidth="2" />
      <rect x="5" y="10" width="9" height="28" rx="3" {...B} strokeWidth="2" />
      <rect x="66" y="10" width="9" height="28" rx="3" {...B} strokeWidth="2" />
      <rect x="18" y="14" width="12" height="14" rx="4" {...A} />
      <rect x="50" y="14" width="12" height="14" rx="4" {...A} />
      <ellipse cx="40" cy="50" rx="9" ry="20" {...B} strokeWidth="2" />
    </g>
  ),
  // Back-extension bench — slanted pad, bench, foot rollers, legs.
  hyperextension: (
    <g>
      <rect x="5" y="32" width="70" height="14" rx="6" {...B} strokeWidth="2" />
      <rect x="10" y="46" width="18" height="9" rx="3" {...A} />
      <rect x="52" y="46" width="18" height="9" rx="3" {...A} />
      <line x1="22" y1="55" x2="22" y2="70" {...S} strokeWidth="2.5" />
      <line x1="58" y1="55" x2="58" y2="70" {...S} strokeWidth="2.5" />
      <line x1="10" y1="70" x2="70" y2="70" {...S} strokeWidth="2.5" />
      <rect x="32" y="8" width="16" height="28" rx="6" {...B} strokeWidth="2" transform="rotate(-25 40 22)" />
    </g>
  ),
  // Leg press — backrest, seat, foot platform, rails, weight stack.
  leg_press: (
    <g>
      <rect x="5" y="10" width="13" height="46" rx="4" {...B} strokeWidth="2" />
      <rect x="5" y="48" width="36" height="10" rx="4" {...B} strokeWidth="2" />
      <rect x="46" y="24" width="30" height="32" rx="4" {...B} strokeWidth="2" />
      <rect x="48" y="26" width="26" height="28" rx="3" {...A} />
      <line x1="30" y1="10" x2="60" y2="40" {...S} strokeWidth="2.5" />
      <line x1="30" y1="22" x2="60" y2="52" {...S} strokeWidth="2.5" />
      <rect x="8" y="12" width="9" height="7" rx="2" {...A} />
      <rect x="8" y="21" width="9" height="5" rx="1" {...B} strokeWidth="1.5" />
    </g>
  ),
  // Smith machine — posts, top bar, barbell, hooks.
  smith: (
    <g>
      <rect x="5" y="5" width="9" height="70" rx="3" {...B} strokeWidth="2" />
      <rect x="66" y="5" width="9" height="70" rx="3" {...B} strokeWidth="2" />
      <rect x="5" y="5" width="70" height="9" rx="3" {...B} strokeWidth="2" />
      <rect x="10" y="34" width="60" height="7" rx="3.5" {...B} strokeWidth="2" />
      <rect x="5" y="27" width="8" height="13" rx="2" {...A} />
      <rect x="67" y="27" width="8" height="13" rx="2" {...A} />
      <rect x="10" y="22" width="8" height="22" rx="2" {...A} />
      <rect x="62" y="22" width="8" height="22" rx="2" {...A} />
    </g>
  ),
  // Kettlebell — round body, arched handle (double-stroke outline).
  kettlebell: (
    <g>
      <ellipse cx="40" cy="72" rx="20" ry="4" {...A} opacity="0.25" />
      <circle cx="40" cy="50" r="24" {...B} strokeWidth="2" />
      <path d="M27 32 C 27 15, 53 15, 53 32" {...S} strokeWidth="6" />
      <path d="M27 32 C 27 15, 53 15, 53 32" fill="none" stroke={BASE} strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  // Bodyweight — standing figure (head, torso, arms, legs).
  bodyweight: (
    <g>
      <circle cx="40" cy="16" r="10" {...B} strokeWidth="2" />
      <rect x="32" y="28" width="16" height="24" rx="5" {...B} strokeWidth="2" />
      <line x1="34" y1="32" x2="14" y2="40" {...S} strokeWidth="3.5" />
      <line x1="46" y1="32" x2="66" y2="40" {...S} strokeWidth="3.5" />
      <line x1="36" y1="52" x2="24" y2="70" {...S} strokeWidth="3.5" />
      <line x1="44" y1="52" x2="56" y2="70" {...S} strokeWidth="3.5" />
      <circle cx="14" cy="40" r="5" {...A} />
      <circle cx="66" cy="40" r="5" {...A} />
      <circle cx="24" cy="70" r="5" {...A} />
      <circle cx="56" cy="70" r="5" {...A} />
    </g>
  ),
  // Plank — prone figure on forearms (head, body, supports).
  plank: (
    <g>
      <circle cx="14" cy="28" r="10" {...B} strokeWidth="2" />
      <rect x="10" y="30" width="60" height="13" rx="5" {...B} strokeWidth="2" />
      <rect x="54" y="42" width="8" height="14" rx="3" {...A} />
      <rect x="14" y="42" width="8" height="14" rx="3" {...A} />
      <rect x="10" y="54" width="12" height="6" rx="3" {...A} />
      <rect x="52" y="54" width="12" height="6" rx="3" {...A} />
    </g>
  ),
  // Treadmill — deck, posts, rail, console.
  treadmill: (
    <g>
      <rect x="5" y="46" width="70" height="16" rx="8" {...B} strokeWidth="2" />
      <line x1="24" y1="50" x2="24" y2="58" {...S} strokeWidth="1.5" opacity="0.5" />
      <line x1="56" y1="50" x2="56" y2="58" {...S} strokeWidth="1.5" opacity="0.5" />
      <rect x="8" y="20" width="8" height="28" rx="3" {...B} strokeWidth="2" />
      <rect x="64" y="20" width="8" height="28" rx="3" {...B} strokeWidth="2" />
      <rect x="10" y="18" width="60" height="9" rx="4.5" {...B} strokeWidth="2" />
      <rect x="27" y="4" width="26" height="18" rx="4" {...A} />
      <rect x="32" y="8" width="16" height="8" rx="2" fill={BASE} opacity="0.7" />
    </g>
  ),
  // Stationary bike — two wheels, frame, seat, handlebar, crank.
  bike: (
    <g>
      <circle cx="24" cy="58" r="14" {...B} strokeWidth="2.5" />
      <circle cx="62" cy="58" r="14" {...B} strokeWidth="2.5" />
      <circle cx="24" cy="58" r="4" {...A} />
      <circle cx="62" cy="58" r="4" {...A} />
      <line x1="24" y1="58" x2="48" y2="28" {...S} strokeWidth="2.5" />
      <line x1="48" y1="28" x2="62" y2="58" {...S} strokeWidth="2.5" />
      <line x1="48" y1="28" x2="24" y2="30" {...S} strokeWidth="2.5" />
      <line x1="24" y1="30" x2="48" y2="46" {...S} strokeWidth="2.5" />
      <line x1="48" y1="46" x2="48" y2="58" {...S} strokeWidth="2.5" />
      <rect x="56" y="16" width="18" height="6" rx="3" {...B} strokeWidth="2" />
      <rect x="22" y="24" width="20" height="6" rx="3" {...A} />
      <circle cx="50" cy="52" r="6" {...B} strokeWidth="2" />
      <line x1="50" y1="52" x2="56" y2="58" {...S} strokeWidth="2" />
    </g>
  ),
  // Elliptical — column, console, arms, base, pedals.
  elliptical: (
    <g>
      <ellipse cx="41" cy="62" rx="30" ry="11" {...B} strokeWidth="2" />
      <rect x="34" y="5" width="14" height="56" rx="4" {...B} strokeWidth="2" />
      <rect x="28" y="4" width="24" height="14" rx="3" {...A} />
      <line x1="28" y1="22" x2="14" y2="48" {...S} strokeWidth="2.5" />
      <line x1="52" y1="22" x2="66" y2="48" {...S} strokeWidth="2.5" />
      <rect x="10" y="46" width="8" height="16" rx="4" {...A} />
      <rect x="62" y="46" width="8" height="16" rx="4" {...A} />
      <rect x="20" y="62" width="16" height="6" rx="3" {...A} />
      <rect x="44" y="62" width="16" height="6" rx="3" {...A} />
    </g>
  ),
  // Rowing machine — rail, seat, flywheel, handle, monitor.
  rowing: (
    <g>
      <rect x="10" y="34" width="62" height="7" rx="3.5" {...B} strokeWidth="2" />
      <rect x="32" y="26" width="18" height="8" rx="3" {...A} />
      <rect x="54" y="20" width="18" height="20" rx="3" {...B} strokeWidth="2" />
      <line x1="36" y1="20" x2="26" y2="14" {...S} strokeWidth="2" />
      <rect x="2" y="16" width="20" height="8" rx="3" {...A} />
      <circle cx="10" cy="37" r="12" {...B} strokeWidth="2.5" />
      <circle cx="10" cy="37" r="4.5" {...A} />
      <rect x="4" y="10" width="14" height="10" rx="2" {...A} />
    </g>
  ),
  // Stair climber — steps and two rails.
  stairs: (
    <g>
      <rect x="5" y="57" width="18" height="14" rx="3" {...B} strokeWidth="2" />
      <rect x="23" y="48" width="18" height="14" rx="3" {...B} strokeWidth="2" />
      <rect x="41" y="39" width="18" height="14" rx="3" {...B} strokeWidth="2" />
      <rect x="59" y="30" width="16" height="14" rx="3" {...B} strokeWidth="2" />
      <rect x="59" y="12" width="16" height="18" rx="3" {...B} strokeWidth="2" />
      <line x1="14" y1="50" x2="62" y2="6" {...S} strokeWidth="2.5" />
      <line x1="14" y1="42" x2="62" y2="0" {...S} strokeWidth="2.5" />
    </g>
  ),
  // Jump rope — figure, rope arc, handles.
  jump_rope: (
    <g>
      <path d="M9 42 C 0 72, 20 78, 40 78 C 60 78, 80 72, 71 42" {...S} strokeWidth="2.5" />
      <circle cx="40" cy="18" r="9" {...B} strokeWidth="2" />
      <rect x="33" y="28" width="14" height="20" rx="4" {...B} strokeWidth="2" />
      <line x1="35" y1="34" x2="20" y2="42" {...S} strokeWidth="3" />
      <line x1="45" y1="34" x2="60" y2="42" {...S} strokeWidth="3" />
      <line x1="36" y1="48" x2="30" y2="66" {...S} strokeWidth="3" />
      <line x1="44" y1="48" x2="50" y2="66" {...S} strokeWidth="3" />
      <rect x="4" y="38" width="10" height="16" rx="3" {...A} />
      <rect x="66" y="38" width="10" height="16" rx="3" {...A} />
    </g>
  ),
}

export const EXERCISE_ICON_KEYS = Object.keys(ICONS)

export default function ExerciseIcon({ icon, size = 40, style }) {
  const content = ICONS[icon]
  if (!content) {
    // Fallback for an unknown or missing key: a '?' tile, same as production.
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" style={{ flexShrink: 0, ...style }} aria-hidden="true">
        <rect x="4" y="4" width="72" height="72" rx="16" fill={BASE} stroke={ACC} strokeWidth="2" />
        <text x="40" y="54" textAnchor="middle" fontSize="38" fontWeight="700" fill={ACC} fontFamily="system-ui, sans-serif">?</text>
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" style={{ flexShrink: 0, ...style }} aria-hidden="true">
      {content}
    </svg>
  )
}
