/**
 * WeightHistory.jsx — goNutriTrack · the Weight page's history
 *
 * The weight log list, newest first: date + weight, with the
 * two-tap delete on each row. Takes the sorted logs and the
 * delete callback; the arming state lives in the delete button
 * itself (see TwoTapDelete).
 */
import { t } from '../i18n'
import { fmtDate, fmtNum } from '../lib/progressFormat'
import TwoTapDelete from './TwoTapDelete'

export default function WeightHistory({ logs = [], onDeleteWeight, lang }) {
  return (
    <section style={styles.card}>
      <div style={styles.cardTitle}>{t('progress.weight.history')}</div>
      {logs.length === 0 && <div style={styles.empty}>{t('progress.weight.noLogs')}</div>}
      {logs.length > 0 && (
        <div style={styles.historyHead}>
          <span style={{ flex: 1 }}>{t('progress.weight.date')}</span>
          <span>{t('progress.weight.weight')}</span>
          <span style={{ width: 28 }} />
        </div>
      )}
      {[...logs].reverse().map((l, i) => (
        <div key={l.date} style={{ ...styles.historyRow, borderTop: i === 0 ? 'none' : '1px solid var(--border-faint)' }}>
          <div style={{ flex: 1 }}>
            <div style={styles.historyDate}>{fmtDate(l.date, lang)}</div>
          </div>
          <div style={styles.historyWeight}>{fmtNum(l.weight, lang)} kg</div>
          <TwoTapDelete
            onDelete={() => onDeleteWeight(l.date)}
            deleteLabel={t('progress.weight.delete')}
            confirmLabel={t('progress.weight.deleteConfirm')}
          />
        </div>
      ))}
    </section>
  )
}

const styles = {
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: 700, marginBottom: 10 },
  empty: { fontSize: 13, color: 'var(--text-soft)', textAlign: 'center', padding: 12 },
  historyHead: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0 8px',
    fontSize: 11, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--text-faint)',
  },
  historyRow: { display: 'flex', alignItems: 'center', gap: 8, padding: '9px 0' },
  historyDate: { fontSize: 13.5, fontWeight: 600 },
  historyWeight: { fontSize: 15, fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
}
