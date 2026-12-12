/**
 * MealNoteLine.jsx — goNutriTrack · small note line under a meal row
 *
 * Renders a saved meal note (one per slot) below the meal's row
 * on Home and in MealsList, with edit + delete. It is a plain
 * div, never nested inside the row button. Edit reopens the
 * composer prefilled; delete is the two-step arm (TwoTapDelete).
 * Creation lives ONLY in the [+] quick menu — this line never
 * offers to add a note.
 *
 * Design: the same coloured-frame language as the quick menu —
 * a green tinted frame (the meal hue) with a solid accent icon
 * and an accent left edge.
 *
 * Props: text, onEdit, onDelete.
 */
import { StickyNote, Pencil } from 'lucide-react'
import { t } from '../i18n'
import TwoTapDelete from './TwoTapDelete'

export default function MealNoteLine({ text, onEdit, onDelete }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '8px 12px', marginTop: -4, marginBottom: 6,
      background: 'var(--tint-green)', borderRadius: 12,
      borderLeft: '3px solid var(--macro-protein)', boxSizing: 'border-box',
    }}>
      <span style={{
        width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--macro-protein)', color: 'var(--tile-icon)',
      }}>
        <StickyNote size={14} strokeWidth={2.2} />
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.4, overflowWrap: 'break-word' }}>
        {text}
      </span>
      <button
        type="button" onClick={onEdit} aria-label={t('notes.edit')}
        style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-faint)', padding: 4, flexShrink: 0 }}
      ><Pencil size={14} /></button>
      <TwoTapDelete onDelete={onDelete} deleteLabel={t('notes.delete')} confirmLabel={t('notes.deleteConfirm')} />
    </div>
  )
}
