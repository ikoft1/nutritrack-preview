/**
 * NoteComposer.jsx — goNutriTrack · note composer sheet
 *
 * The note entry point lives ONLY in the [+] quick menu. The
 * composer asks where the note goes: Ημέρα (shows on Home),
 * Γεύμα (meal picker; shows on that meal's row on Home and in
 * MealsList) or Προπόνηση (shows on the Gym hub). One note per
 * destination slot — saving a new note for the same slot
 * replaces the old one. Session-only App state, no backend call.
 *
 * Design: the destination picker is three coloured tiles in the
 * same frame language as the quick menu (blue day, green meal,
 * purple workout); the selected tile carries its accent border
 * and its hint shows below the grid. Meal chips stay green.
 *
 * Props: mealOptions [{id,label}], initial {destination, mealId,
 * text} | null (null = new note, defaults to Ημέρα), onSave
 * ({destination, mealId, text}), onClose.
 */
import { useState } from 'react'
import { X, CalendarDays, UtensilsCrossed, Dumbbell } from 'lucide-react'
import { t } from '../i18n'

const DESTINATIONS = [
  { id: 'day', labelKey: 'notes.destination.day', hintKey: 'notes.destination.dayHint', Icon: CalendarDays, bg: 'var(--tint-blue)', accent: 'var(--macro-fat)' },
  { id: 'meal', labelKey: 'notes.destination.meal', hintKey: 'notes.destination.mealHint', Icon: UtensilsCrossed, bg: 'var(--tint-green)', accent: 'var(--macro-protein)' },
  { id: 'gym', labelKey: 'notes.destination.gym', hintKey: 'notes.destination.gymHint', Icon: Dumbbell, bg: 'var(--tint-purple)', accent: 'var(--purple)' },
]

export default function NoteComposer({ mealOptions = [], initial, onSave, onClose }) {
  const [text, setText] = useState(initial?.text || '')
  const [destination, setDestination] = useState(initial?.destination || 'day')
  const [mealId, setMealId] = useState(initial?.mealId || (mealOptions[0] ? mealOptions[0].id : 'lunch'))
  const isEdit = !!(initial && initial.text)
  const canSave = text.trim().length > 0

  const save = () => {
    if (!canSave) return
    onSave({ destination, mealId: destination === 'meal' ? mealId : undefined, text: text.trim() })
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>
            {isEdit ? t('notes.composer.editTitle') : t('notes.composer.title')}
          </div>
          <button
            type="button" onClick={onClose} aria-label={t('quickMenu.close')}
            style={{ border: 'none', background: 'var(--surface-soft)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
          ><X size={18} /></button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('notes.composer.placeholder')}
          rows={4}
          style={{
            width: '100%', minHeight: 96, padding: '12px 14px', borderRadius: 12, fontSize: 16,
            border: '1.5px solid var(--border-soft)', background: 'var(--surface)', color: 'var(--text)',
            outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical',
          }}
        />

        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', margin: '18px 0 8px' }}>
          {t('notes.destination.label')}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {DESTINATIONS.map((dest) => {
            const active = destination === dest.id
            const Icon = dest.Icon
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => setDestination(dest.id)}
                aria-pressed={active}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  padding: '14px 6px 12px', borderRadius: 14, boxSizing: 'border-box',
                  border: active ? `2px solid ${dest.accent}` : '2px solid var(--border-soft)',
                  background: dest.bg, cursor: 'pointer',
                }}
              >
                <span style={{
                  width: 40, height: 40, borderRadius: '50%', background: dest.accent,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tile-icon)', flexShrink: 0,
                }}><Icon size={20} /></span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', lineHeight: 1.25, textAlign: 'center' }}>{t(dest.labelKey)}</span>
              </button>
            )
          })}
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8, lineHeight: 1.4 }}>
          {t(DESTINATIONS.find((d) => d.id === destination).hintKey)}
        </div>

        {destination === 'meal' && mealOptions.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
            {mealOptions.map((m) => {
              const active = m.id === mealId
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMealId(m.id)}
                  style={{
                    padding: '8px 14px', borderRadius: 999,
                    border: active ? '1.5px solid var(--green)' : '1.5px solid var(--border-soft)',
                    background: active ? 'var(--tint-green)' : 'var(--surface)',
                    color: active ? 'var(--tint-green-text)' : 'var(--text)',
                    fontSize: 14, fontWeight: active ? 700 : 500, cursor: 'pointer',
                  }}
                >{m.label}</button>
              )
            })}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button
            type="button" onClick={onClose}
            style={{
              flex: 1, padding: '13px', borderRadius: 12, border: '1.5px solid var(--border-soft)',
              background: 'var(--card-bg)', color: 'var(--text)', fontSize: 15, fontWeight: 700, cursor: 'pointer',
            }}
          >{t('notes.cancel')}</button>
          <button
            type="button" onClick={save} disabled={!canSave}
            style={{
              flex: 1, padding: '13px', borderRadius: 12, border: 'none',
              background: canSave ? 'var(--green)' : 'var(--border-soft)',
              color: '#fff', fontSize: 15, fontWeight: 700, cursor: canSave ? 'pointer' : 'default',
            }}
          >{t('notes.save')}</button>
        </div>
      </div>
    </div>
  )
}
