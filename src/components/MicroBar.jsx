/**
 * MicroBar.jsx — goNutriTrack · one micronutrient % bar row
 *
 * The % bar row of the Progress hub's micronutrient panel: name,
 * value (percent, or an amount like "168 µg") and a thin bar on
 * one consistent 3-band scale — ≥80% green, 50–79% amber,
 * <50% red — where production's status colours vary by nutrient.
 * Amount-only rows (no target — the amino acids, folate
 * sub-values, sugars) show the amount with no bar at all: an
 * empty grey track would read as 0%.
 */
import { t } from '../i18n'
import { fmtAmount, langTag } from '../lib/progressFormat'

// Bar colour on one 3-band scale (see the header comment).
function microColor(pct) {
  if (pct == null) return null
  if (pct >= 80) return 'var(--green)'
  if (pct >= 50) return 'var(--warning)'
  return 'var(--danger)'
}

export default function MicroBar({ row }) {
  const pct = row.pct
  const right = pct != null ? `${pct}%` : row.amount != null ? `${fmtAmount(row.amount, langTag())} ${row.unit}` : '—'
  const color = microColor(pct)
  const textColor = pct == null || pct >= 80 ? 'var(--text)' : color
  return (
    <div style={styles.microRow}>
      <span style={styles.microLabel}>
        <span style={styles.microName}>{t(`progress.micros.name.${row.code}`)}</span>
        <span style={{ ...styles.microValue, color: textColor }}>{right}</span>
      </span>
      {/* Amount-only rows (no target, e.g. the amino acids) have no
          bar to fill — an empty grey track would read as 0%. */}
      {pct != null && (
        <span style={styles.microTrack}>
          <span style={{ display: 'block', height: 4, borderRadius: 2, background: color || 'transparent', width: `${Math.min(pct, 100)}%` }} />
        </span>
      )}
    </div>
  )
}

const styles = {
  microRow: { display: 'block', padding: '5px 0', minHeight: 32 },
  microLabel: { display: 'flex', justifyContent: 'space-between', fontSize: 12, gap: 4 },
  microName: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  microValue: { fontWeight: 600, whiteSpace: 'nowrap' },
  microTrack: { display: 'block', height: 4, borderRadius: 2, background: 'var(--border-soft)', marginTop: 3, overflow: 'hidden' },
}
