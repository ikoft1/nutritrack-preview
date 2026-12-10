/**
 * InfoNote.jsx — goNutriTrack · the app-wide info-note pattern
 *
 * ONE consistent pattern everywhere it is needed: the same Info
 * icon, the same muted trigger style, the same popup card and
 * the same close behaviour. Screens reuse it with their own
 * text — do not copy this trigger/popup into a screen.
 * Ships on the Chef screen only (disclaimer); other screens
 * (meal plan, recipes, ...) reuse this exact component later.
 *
 * Props: label (trigger text), text (popup body), closeLabel
 * (aria-label for the X). Tap opens the popup; tap outside or
 * the X closes it. Tap only — no hover anywhere (mobile).
 *
 * Production tokens (globals.css): --card-bg, --border-soft,
 * --muted, --text. Popup shadow matches the FAB's.
 */
import { useState } from 'react'
import { Info, X } from 'lucide-react'

export default function InfoNote({ label, text, closeLabel }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" style={styles.trigger}
        onClick={() => setOpen(true)}
        aria-expanded={open} aria-haspopup="dialog">
        <Info size={16} strokeWidth={2} />
        <span>{label}</span>
      </button>

      {open && (
        <div style={styles.overlay} onClick={() => setOpen(false)}>
          <div style={styles.card} role="dialog" aria-label={label}
            onClick={(e) => e.stopPropagation()}>
            <div style={styles.closeRow}>
              <button type="button" style={styles.closeBtn}
                aria-label={closeLabel}
                onClick={() => setOpen(false)}>
                <X size={18} strokeWidth={2} />
              </button>
            </div>
            <p style={styles.text}>{text}</p>
          </div>
        </div>
      )}
    </>
  )
}

const styles = {
  trigger: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    margin: '18px auto 0',
    padding: '4px 6px',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: 'var(--muted)',
    font: 'inherit',
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.4,
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    zIndex: 50,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    boxSizing: 'border-box',
    background: 'rgba(0,0,0,0.45)',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    padding: '12px 12px 18px',
    boxSizing: 'border-box',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 14,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
  closeRow: { display: 'flex', justifyContent: 'flex-end' },
  closeBtn: {
    width: 32,
    height: 32,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    borderRadius: '50%',
    color: 'var(--muted)',
    cursor: 'pointer',
    padding: 0,
  },
  text: {
    margin: 0,
    padding: '0 8px',
    fontSize: 13,
    fontWeight: 500,
    color: 'var(--text)',
    lineHeight: 1.55,
  },
}
