/**
 * LowCreditsPopup.jsx — goNutriTrack · the app-wide low-credits warning
 *
 * ONE consistent warning everywhere an AI action costs credits:
 * the same Sparkles icon (the credits icon — same as the
 * AiCredits balance), the same popup card as InfoNote (dimmed
 * overlay, radius 14, FAB shadow) and the same close behaviour
 * (tap outside, X, or the dismiss button). Screens reuse it
 * with their own strings — do not copy this popup into a screen.
 * Ships on MealPlan (the Δημιούργησε πλάνο CTA) and FridgeScan
 * (the Φωτογράφισε / Ανέβασε φωτογραφία buttons); Recipes and
 * the Coach reuse this exact component later.
 *
 * Two states of the same popup. The caller opens it when the
 * user taps an AI action — never on navigation, never randomly:
 * - 'low' (1 to LOW_CREDITS_THRESHOLD credits left): a warning.
 *   After the user dismisses it, the caller does not show it
 *   again in the same visit (once per visit); the action itself
 *   still runs (in this preview the AI call is presentational).
 * - 'empty' (0 credits): the action does NOT run. Tapping the
 *   action again re-shows the popup — the block is the point,
 *   it must not silently do nothing.
 *
 * Props: variant ('low' | 'empty' | null — null renders
 * nothing), remaining (credits left, DATA), cost (credits the
 * action costs, DATA), labels (raw strings from the caller's
 * dict: title, body, cost, viewPackages, dismiss, close —
 * title/body/cost are templates with {n} for the remaining
 * balance and {cost} for the action cost, filled in here, so
 * the component needs no i18n dependency), onViewPackages
 * (primary CTA), onClose (X, overlay, dismiss button).
 * Tap only — no hover anywhere (mobile).
 *
 * Production tokens (globals.css): --card-bg, --border-soft,
 * --muted, --text, --tint-amber, --warning-text, --danger-text,
 * --surface-soft, --green. Popup shadow matches the FAB's.
 */
import { Sparkles, X } from 'lucide-react'

// Low means 1 to 10 credits remaining; 0 is empty. Named so
// the threshold is one obvious place to change it.
export const LOW_CREDITS_THRESHOLD = 10

export default function LowCreditsPopup({ variant, remaining, cost, labels, onViewPackages, onClose }) {
  if (!variant) return null
  const isEmpty = variant === 'empty'

  // The caller passes raw dict strings; {n} and {cost} are
  // filled in here — the component itself imports no i18n.
  const fill = (str) => (str || '')
    .replace('{n}', String(remaining))
    .replace('{cost}', String(cost))

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.card} role="dialog" aria-label={fill(labels.title)}
        onClick={(e) => e.stopPropagation()}>
        <div style={styles.closeRow}>
          <button type="button" style={styles.closeBtn}
            aria-label={labels.close}
            onClick={onClose}>
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <span style={{ ...styles.iconCircle, ...(isEmpty ? styles.iconCircleEmpty : styles.iconCircleLow) }}>
          <Sparkles size={22} strokeWidth={2} />
        </span>
        <h2 style={styles.title}>{fill(labels.title)}</h2>
        <p style={styles.body}>{fill(labels.body)}</p>
        <p style={styles.cost}>{fill(labels.cost)}</p>
        <button type="button" style={styles.primary} onClick={onViewPackages}>
          {labels.viewPackages}
        </button>
        <button type="button" style={styles.dismiss} onClick={onClose}>
          {labels.dismiss}
        </button>
      </div>
    </div>
  )
}

const styles = {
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
    alignItems: 'center',
    padding: '12px 20px 20px',
    boxSizing: 'border-box',
    background: 'var(--card-bg)',
    border: '1px solid var(--border-soft)',
    borderRadius: 14,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
    textAlign: 'center',
  },
  closeRow: { display: 'flex', justifyContent: 'flex-end', alignSelf: 'stretch' },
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
  iconCircle: {
    width: 52,
    height: 52,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    marginBottom: 12,
  },
  iconCircleLow: { background: 'var(--tint-amber)', color: 'var(--warning-text)' },
  iconCircleEmpty: { background: 'var(--surface-soft)', color: 'var(--danger-text)' },
  title: { margin: '0 0 8px', fontSize: 17, fontWeight: 800, lineHeight: 1.3, color: 'var(--text)' },
  body: { margin: '0 0 4px', fontSize: 14, fontWeight: 500, color: 'var(--text)', lineHeight: 1.5 },
  cost: { margin: '0 0 16px', fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.5 },
  primary: {
    width: '100%',
    minHeight: 52,
    borderRadius: 12,
    border: 'none',
    background: 'var(--green)',
    color: '#fff',
    font: 'inherit',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  dismiss: {
    marginTop: 8,
    background: 'transparent',
    border: 'none',
    padding: '8px 12px',
    color: 'var(--muted)',
    font: 'inherit',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
}
