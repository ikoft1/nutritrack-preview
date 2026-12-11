/**
 * MuscleMap.jsx — goNutriTrack · weekly muscle-volume body map
 *
 * Ported from production src/components/MuscleMap.jsx, adapted to the
 * preview: no Supabase (the 7-day volume comes in as a `volume` prop
 * — example data from progressExample.js in the preview, real logs
 * in production), no emojis, no hardcoded hexes. The level scale is
 * theme-adaptive: each level is a color-mix of --purple over the
 * neutral body colour, so the map reads in light and dark theme
 * (production hardcodes five purple hexes that go muddy in dark
 * mode). The tap-to-pick interaction, the 0 → 20+ legend and the
 * per-region chips are production's structure, kept because it
 * works; the warning box uses the preview amber tokens instead of
 * production's hardcoded #FFF8E1/#FFD54F.
 *
 * Levels (sets/week, production's 10–20 recommended range):
 * 0 → neutral, 1–4 → faintest, 5–9 → light, 10–14 → mid,
 * 15–19 → strong, 20+ → full purple.
 */
import { useState } from 'react'
import { BODY_FRONT, BODY_BACK } from '../lib/bodyModel'
import { t } from '../i18n'

// Every body-model polygon maps to one of the 6 exercise
// categories. Head, neck and knees stay neutral.
export const MUSCLE_TO_REGION = {
  chest: 'chest',
  abs: 'core', obliques: 'core',
  biceps: 'arms', triceps: 'arms', forearm: 'arms',
  front_deltoids: 'shoulders', back_deltoids: 'shoulders',
  trapezius: 'back', upper_back: 'back', lower_back: 'back',
  quadriceps: 'legs', hamstring: 'legs', calves: 'legs', gluteal: 'legs',
  abductors: 'legs', abductor: 'legs', left_soleus: 'legs', right_soleus: 'legs',
}

export const REGIONS = ['chest', 'back', 'shoulders', 'arms', 'core', 'legs']

export const LOW_SETS = 10

// Level index for a weekly set count (0 = none, 5 = 20+).
export function levelFor(sets) {
  if (sets >= 20) return 5
  if (sets >= 15) return 4
  if (sets >= 10) return 3
  if (sets >= 5) return 2
  if (sets >= 1) return 1
  return 0
}

// Fill for a level: a color-mix of the brand purple over the
// neutral body colour — the same ramp in both themes.
export function levelFill(sets) {
  const mix = [0, 18, 38, 58, 78, 100][levelFor(sets)]
  if (mix === 0) return 'var(--muscle-body)'
  return `color-mix(in srgb, var(--purple) ${mix}%, var(--muscle-body))`
}

export function regionTotal(volume) {
  return REGIONS.reduce((s, r) => s + (volume[r] || 0), 0)
}

function BodyModel({ parts, volume, picked, onPick }) {
  return (
    <svg viewBox="0 0 100 200" style={{ width: '100%', height: 'auto', display: 'block' }}>
      {parts.map(({ m, p }, i) => {
        const region = MUSCLE_TO_REGION[m]
        const sets = region ? (volume[region] || 0) : 0
        const dim = picked && picked !== region
        return p.map((points, j) => (
          <polygon
            key={`${i}-${j}`}
            points={points}
            fill={region ? levelFill(sets) : 'var(--muscle-body)'}
            stroke="var(--muscle-outline)"
            strokeWidth="0.4"
            onClick={() => region && onPick(region)}
            style={{
              cursor: region ? 'pointer' : 'default',
              opacity: dim ? 0.35 : 1,
              transition: 'opacity 0.15s, fill 0.2s',
            }}
          />
        ))
      })}
    </svg>
  )
}

export default function MuscleMap({ volume = {}, compact = false }) {
  const [picked, setPicked] = useState(null)

  const v = (r) => volume[r] || 0
  const total = regionTotal(volume)
  const missing = REGIONS.filter((r) => v(r) === 0)
  const low = REGIONS.filter((r) => v(r) > 0 && v(r) < LOW_SETS)
  const toggle = (r) => setPicked((p) => (p === r ? null : r))

  return (
    <div>
      <div style={styles.title}>{t('progress.hub.muscles.title')}</div>

      {total === 0 ? (
        <div style={styles.empty}>{t('progress.hub.muscles.empty')}</div>
      ) : (
        <>
          <div style={styles.bodies}>
            <div style={styles.bodyCol}>
              <BodyModel parts={BODY_FRONT} volume={volume} picked={picked} onPick={toggle} />
              <div style={styles.bodyLabel}>{t('progress.hub.muscles.front')}</div>
            </div>
            <div style={styles.bodyCol}>
              <BodyModel parts={BODY_BACK} volume={volume} picked={picked} onPick={toggle} />
              <div style={styles.bodyLabel}>{t('progress.hub.muscles.back')}</div>
            </div>
          </div>

          <div style={styles.totalLine}>
            {picked ? (
              <span style={styles.pickedLine}>
                {t(`progress.region.${picked}`)}: {v(picked)} sets
                {v(picked) > 0 && v(picked) < LOW_SETS && (
                  <span style={styles.lowTag}> · {t('progress.hub.muscles.low')}</span>
                )}
              </span>
            ) : (
              <span style={styles.totalText}>{t('progress.hub.muscles.total', { total })}</span>
            )}
          </div>

          <div style={styles.legend}>
            <span>0</span>
            {[0, 1, 2, 3, 4, 5].map((lv) => (
              <span
                key={lv}
                style={{
                  ...styles.legendSwatch,
                  background: lv === 0 ? 'var(--muscle-body)' : `color-mix(in srgb, var(--purple) ${[18, 38, 58, 78, 100][lv - 1]}%, var(--muscle-body))`,
                }}
              />
            ))}
            <span>20+ {t('progress.hub.muscles.legendSets')}</span>
          </div>

          <div style={styles.chips}>
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => toggle(r)}
                style={{
                  ...styles.chip,
                  border: `1px solid ${picked === r ? 'var(--purple)' : 'var(--border-soft)'}`,
                  background: levelFill(v(r)),
                  color: levelFor(v(r)) >= 4 ? '#fff' : 'var(--text)',
                  fontWeight: picked === r ? 600 : 400,
                }}
              >
                {t(`progress.region.${r}`)} {v(r)}
              </button>
            ))}
          </div>

          {!compact && (missing.length > 0 || low.length > 0) && (
            <div style={styles.warnBox}>
              {missing.length > 0 && (
                <div>{t('progress.hub.muscles.missing')} <strong>{missing.map((r) => t(`progress.region.${r}`)).join(', ')}</strong></div>
              )}
              {low.length > 0 && (
                <div>{t('progress.hub.muscles.lowTitle')} <strong>{low.map((r) => `${t(`progress.region.${r}`)} (${v(r)})`).join(', ')}</strong></div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

const styles = {
  title: { fontSize: 12, fontWeight: 500, color: 'var(--text-soft)' },
  empty: { textAlign: 'center', padding: 24, opacity: 0.6, fontSize: 13 },
  bodies: { display: 'flex', justifyContent: 'center', gap: 10, marginTop: 8 },
  bodyCol: { width: '46%', maxWidth: 155 },
  bodyLabel: { textAlign: 'center', fontSize: 10.5, color: 'var(--text-faint)', marginTop: 2 },
  totalLine: { marginTop: 8, minHeight: 20, textAlign: 'center', fontSize: 13 },
  pickedLine: { color: 'var(--purple)', fontWeight: 600 },
  lowTag: { color: 'var(--danger)', fontWeight: 500 },
  totalText: { color: 'var(--text-soft)', fontSize: 12 },
  legend: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 6, fontSize: 10, color: 'var(--text-faint)' },
  legendSwatch: { width: 16, height: 9, borderRadius: 2, border: '1px solid var(--border-soft)' },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 10, justifyContent: 'center' },
  chip: { padding: '3px 10px', borderRadius: 14, fontSize: 11.5, cursor: 'pointer' },
  warnBox: {
    marginTop: 10, background: 'var(--tint-amber)', border: '1px solid var(--border-soft)',
    borderRadius: 10, padding: '8px 10px', fontSize: 12.5, color: 'var(--warning-text)', lineHeight: 1.5,
  },
}
