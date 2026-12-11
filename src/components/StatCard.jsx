/**
 * StatCard.jsx — goNutriTrack · one statistics summary card
 *
 * The summary card of the Στατιστικά page: label, big value
 * with its unit, and the goal line below (" / 1.899"). Six of
 * them sit in the page's 2-column grid; the card itself is the
 * same shape whichever number it carries.
 */
export default function StatCard({ label, value, unit, goal }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardLabel}>{label}</div>
      <div style={styles.cardValue}>{value} <span style={styles.cardUnit}>{unit}</span></div>
      {goal && <div style={styles.cardGoal}>/ {goal}</div>}
    </div>
  )
}

const styles = {
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: '12px 12px 10px',
  },
  cardLabel: { fontSize: 12, color: 'var(--text-soft)', lineHeight: 1.3 },
  cardValue: { fontSize: 20, fontWeight: 700, marginTop: 4, fontVariantNumeric: 'tabular-nums' },
  cardUnit: { fontSize: 12, fontWeight: 500, color: 'var(--text-soft)' },
  cardGoal: { fontSize: 11, color: 'var(--text-faint)', marginTop: 2 },
}
