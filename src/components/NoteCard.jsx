/**
 * NoteCard.jsx — goNutriTrack · rendered note card (day + gym)
 *
 * Shows a saved note with edit + delete. Edit reopens the
 * composer prefilled; delete is the two-step arm (TwoTapDelete).
 * Creation lives ONLY in the [+] quick menu — this card never
 * offers to add a note.
 *
 * Design: the same coloured-frame language as the quick menu —
 * a tinted frame with a solid accent icon chip and an accent
 * left edge. tone 'day' is blue, tone 'gym' is purple.
 *
 * Props: text, tone ('day' | 'gym', default 'day'), onEdit, onDelete.
 */
import { StickyNote, Pencil } from 'lucide-react'
import { t } from '../i18n'
import TwoTapDelete from './TwoTapDelete'

const TONES = {
  day: { bg: 'var(--tint-blue)', accent: 'var(--macro-fat)' },
  gym: { bg: 'var(--tint-purple)', accent: 'var(--purple)' },
}

export default function NoteCard({ text, tone = 'day', onEdit, onDelete }) {
  const frame = TONES[tone] || TONES.day
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      background: frame.bg, borderRadius: 14, padding: 12, marginTop: 10,
      borderLeft: `4px solid ${frame.accent}`, boxSizing: 'border-box',
    }}>
      <span style={{
        width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: frame.accent, color: 'var(--tile-icon)',
      }}>
        <StickyNote size={18} strokeWidth={2.2} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: frame.accent, marginBottom: 2 }}>
          {t('quickMenu.note')}
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.45, whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}>
          {text}
        </div>
      </div>
      <button
        type="button" onClick={onEdit} aria-label={t('notes.edit')}
        style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-faint)', padding: 6, flexShrink: 0 }}
      ><Pencil size={16} /></button>
      <TwoTapDelete onDelete={onDelete} deleteLabel={t('notes.delete')} confirmLabel={t('notes.deleteConfirm')} />
    </div>
  )
}
