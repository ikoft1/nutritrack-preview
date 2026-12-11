/**
 * TwoTapDelete.jsx — goNutriTrack · two-tap delete button
 *
 * The delete control on the Weight and Measurements history
 * rows: first tap arms the row (the button turns red and reads
 * "Σίγουρα;"), second tap deletes. Moving focus away disarms
 * it, so a stray tap can never delete a row.
 */
import { useState } from 'react'
import { Trash2 } from 'lucide-react'

export default function TwoTapDelete({ onDelete, deleteLabel, confirmLabel }) {
  const [armed, setArmed] = useState(false)

  return (
    <button
      type="button"
      onClick={() => {
        if (armed) { onDelete(); setArmed(false) }
        else setArmed(true)
      }}
      onBlur={() => setArmed(false)}
      style={{ ...styles.deleteBtn, ...(armed ? styles.deleteArmed : null) }}
      aria-label={armed ? confirmLabel : deleteLabel}
    >
      {armed ? (
        <span style={styles.deleteConfirmText}>{confirmLabel}</span>
      ) : (
        <Trash2 size={16} />
      )}
    </button>
  )
}

const styles = {
  deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-faint)', padding: 6 },
  deleteArmed: { color: 'var(--danger)' },
  deleteConfirmText: { fontSize: 12.5, fontWeight: 700, color: 'var(--danger)', whiteSpace: 'nowrap' },
}
