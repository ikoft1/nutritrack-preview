/**
 * MuscleBadge — small per-exercise muscle icon (the primary Gym icon).
 * Ported from production src/components/MuscleBadge.jsx. It reuses the
 * body polygons in src/lib/bodyModel (BODY_FRONT / BODY_BACK, 100x200
 * space), crops a square around the PRIMARY muscle and highlights every
 * muscle in `slugs` that lives on the same body side. Usage:
 *   <MuscleBadge slugs={muscleOf(ex)} size={32} />
 * Refined for the preview (same look, more distinctive at 32px):
 * the highlighted muscle gets a thicker outline (1.5px, production
 * 1.3) and the rest of the body 1.2px (production 1); the unlit body
 * uses its own token --muscle-body so the torso silhouette reads
 * against the tile background instead of blending into it; the lit
 * outline uses --muscle-lit-stroke (production hardcodes #3F379B —
 * no hardcoded hexes here, every colour is a CSS variable so the
 * badge survives the dark theme). Stroke weight stays constant at
 * any crop thanks to vectorEffect non-scaling-stroke. No coloured
 * per-body-part tile — the tile is the neutral rounded square.
 */

import { BODY_FRONT, BODY_BACK } from '../lib/bodyModel'

const PAD = 9 // crop padding around the primary muscle (coordinate units)

// Outline thickness in PIXELS (thanks to vectorEffect="non-scaling-stroke"
// below). In pixels so it comes out equally strong in every icon,
// regardless of the crop.
const STROKE_LIT = 1.5 // the highlighted muscle
const STROKE_OFF = 1.2 // rest of the body (outline)

const findSide = (slug) =>
  BODY_FRONT.some((x) => x.m === slug) ? 'front'
  : BODY_BACK.some((x) => x.m === slug) ? 'back'
  : null

function bbox(pointStrings) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const s of pointStrings) {
    const n = s.trim().split(/\s+/).map(Number)
    for (let i = 0; i < n.length; i += 2) {
      x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i])
      y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1])
    }
  }
  return [x0, y0, x1, y1]
}

function cropBox(pointStrings) {
  let [x0, y0, x1, y1] = bbox(pointStrings)
  x0 -= PAD; y0 -= PAD; x1 += PAD; y1 += PAD
  let w = x1 - x0, h = y1 - y0
  if (w < h) { x0 -= (h - w) / 2; w = h } else { y0 -= (w - h) / 2; h = w }
  return `${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`
}

export default function MuscleBadge({ slugs = [], size = 32, className = '' }) {
  const list = Array.isArray(slugs) ? slugs : [slugs]
  const primary = list[0]
  const side = findSide(primary)
  if (!side) return null // warm-up / cardio / unknown -> no badge
  const parts = side === 'front' ? BODY_FRONT : BODY_BACK
  const primaryPart = parts.find((x) => x.m === primary)
  if (!primaryPart) return null
  const lit = new Set(list)
  return (
    <svg
      width={size}
      height={size}
      viewBox={cropBox(primaryPart.p)}
      aria-hidden="true"
      className={className}
      style={{
        display: 'block',
        flexShrink: 0,
        background: 'var(--surface-soft)',
        border: '1px solid var(--border-soft)',
        borderRadius: 10,
      }}
    >
      {parts.map(({ m, p }, i) =>
        p.map((points, j) => {
          const on = lit.has(m)
          return (
            <polygon
              key={`${i}-${j}`}
              points={points}
              fill={on ? 'var(--purple)' : 'var(--muscle-body)'}
              stroke={on ? 'var(--muscle-lit-stroke)' : 'var(--muscle-outline)'}
              strokeWidth={on ? STROKE_LIT : STROKE_OFF}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          )
        })
      )}
    </svg>
  )
}
