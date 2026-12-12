/**
 * QuickMenu.jsx — goNutriTrack · global [+] quick-access menu
 *
 * The central [+] in the bottom nav opens this menu instead of
 * going straight to the add-meal sheet. ADD-ONLY, following the
 * industry pattern (MyFitnessPal / Cronometer: + opens add
 * actions, never navigation — the pages are already one tap
 * away in the tabs). Five add actions: food, water, weight,
 * exercise, and the note composer. Fixed overlay, swipe-safe
 * (AddMealSheet / GymTemplates pattern), closes via X or
 * backdrop. No tab is highlighted while it is open.
 *
 * Design: each item is its own coloured frame — a 2-column grid
 * of tiles, one hue per item (green food, blue water, teal
 * weight, purple exercise, rose note, the note tile spanning
 * the full width). Hues come from the theme tokens in
 * globals.css, so the tiles stay vivid in dark mode too. The
 * same frame language carries into the note composer
 * destination picker, the water sheet presets, and the
 * rendered note cards.
 *
 * Props: onAddFood, onAddWater, onAddWeight, onAddExercise,
 * onOpenNote, onClose.
 */
import { Plus, Droplets, Scale, Dumbbell, StickyNote, X } from 'lucide-react'
import { t } from '../i18n'

const ITEMS = [
  { id: 'addFood', labelKey: 'quickMenu.addFood', Icon: Plus, action: 'addFood', bg: 'var(--tint-green)', accent: 'var(--macro-protein)' },
  { id: 'addWater', labelKey: 'quickMenu.addWater', Icon: Droplets, action: 'addWater', bg: 'var(--tint-blue)', accent: 'var(--macro-fat)' },
  { id: 'addWeight', labelKey: 'quickMenu.addWeight', Icon: Scale, action: 'addWeight', bg: 'var(--tint-teal)', accent: 'var(--teal)' },
  { id: 'addExercise', labelKey: 'quickMenu.addExercise', Icon: Dumbbell, action: 'addExercise', bg: 'var(--tint-purple)', accent: 'var(--purple)' },
  { id: 'note', labelKey: 'quickMenu.note', Icon: StickyNote, action: 'note', bg: 'var(--tint-rose)', accent: 'var(--rose)', wide: true },
]

export default function QuickMenu({ onAddFood, onAddWater, onAddWeight, onAddExercise, onOpenNote, onClose }) {
  const handle = (item) => {
    if (item.action === 'addFood') onAddFood && onAddFood()
    else if (item.action === 'addWater') onAddWater && onAddWater()
    else if (item.action === 'addWeight') onAddWeight && onAddWeight()
    else if (item.action === 'addExercise') onAddExercise && onAddExercise()
    else if (item.action === 'note') onOpenNote && onOpenNote()
  }

  return (
    <div
      onTouchStart={(e) => e.stopPropagation()}
      style={{
        position: 'fixed', inset: 0, zIndex: 50, display: 'flex',
        alignItems: 'flex-end', justifyContent: 'center',
        background: 'rgba(0,0,0,0.45)',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 480, maxHeight: '88vh', overflowY: 'auto',
          background: 'var(--surface)', borderRadius: '24px 24px 0 0',
          padding: '16px 20px 28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{t('quickMenu.title')}</div>
          <button
            type="button" onClick={onClose} aria-label={t('quickMenu.close')}
            style={{ border: 'none', background: 'var(--surface-soft)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
          ><X size={18} /></button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {ITEMS.map((item) => {
            const Icon = item.Icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handle(item)}
                style={{
                  display: 'flex', flexDirection: item.wide ? 'row' : 'column', alignItems: 'center',
                  justifyContent: item.wide ? 'center' : 'flex-start', gap: 10,
                  gridColumn: item.wide ? '1 / -1' : 'auto',
                  padding: item.wide ? '14px 10px' : '18px 10px 16px', borderRadius: 16,
                  border: '1px solid var(--border-soft)',
                  background: item.bg, cursor: 'pointer',
                  color: 'var(--text)', font: 'inherit',
                }}
              >
                <span style={{
                  width: 46, height: 46, borderRadius: '50%', background: item.accent,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tile-icon)', flexShrink: 0,
                }}><Icon size={22} /></span>
                <span style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3, textAlign: 'center' }}>{t(item.labelKey)}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
