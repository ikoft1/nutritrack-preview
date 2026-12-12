/**
 * WeightStatusCard.jsx — goNutriTrack · current / program / target card
 *
 * Production's status card (WeightPage.jsx): one bordered card,
 * the three positions on one wrapping centred row — current in
 * purple, program in ochre, target in green — and the schedule
 * status centred below it. Icons are lucide (MapPin / MapPin /
 * Flag / status icon); production uses emojis there.
 */
import { MapPin, Flag, CheckCircle2, Rocket, AlertTriangle } from 'lucide-react'
import { t } from '../i18n'
import { fmtNum } from '../lib/progressFormat'

export default function WeightStatusCard({ current, expected, target, status, lang }) {
  if (current == null && target == null && expected == null) return null
  const statusColor = status == null ? 'var(--text-soft)'
    : status.key === 'behind' ? 'var(--danger)'
    : status.key === 'ahead' ? 'var(--gauge-deep)' : 'var(--green)'
  return (
    <section style={styles.card}>
      <div style={{ ...styles.row, marginBottom: status != null ? 8 : 0 }}>
        {current != null && (
          <span style={{ ...styles.item, color: 'var(--purple)' }}>
            <MapPin size={13} /> {t('progress.weight.current')}: <strong>{fmtNum(current, lang)} kg</strong>
          </span>
        )}
        {expected != null && (
          <span style={{ ...styles.item, color: 'var(--macro-carbs)' }}>
            <MapPin size={13} /> {t('progress.weight.schedule')}: <strong>{fmtNum(expected, lang)} kg</strong>
          </span>
        )}
        {target != null && (
          <span style={{ ...styles.item, color: 'var(--green)' }}>
            <Flag size={13} /> {t('progress.weight.target')}: <strong>{fmtNum(target, lang)} kg</strong>
          </span>
        )}
      </div>
      {status != null && (
        <div style={{ ...styles.status, color: statusColor }}>
          {status.key === 'onTrack' && <CheckCircle2 size={13} />}
          {status.key === 'ahead' && <Rocket size={13} />}
          {status.key === 'behind' && <AlertTriangle size={13} />}
          <span>
            {status.key === 'behind'
              ? t('progress.weight.behind', { n: fmtNum(status.diff, lang) })
              : t(`progress.weight.${status.key}`)}
          </span>
        </div>
      )}
    </section>
  )
}

const styles = {
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: '12px 16px',
  },
  row: {
    display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap',
    fontSize: 12,
  },
  item: { display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 500 },
  status: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
    fontSize: 12, fontWeight: 600, textAlign: 'center',
  },
}
