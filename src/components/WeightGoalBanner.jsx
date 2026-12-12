/**
 * WeightGoalBanner.jsx — goNutriTrack · the goal banner
 *
 * Production's goal banner (WeightPage.jsx): a green-bordered
 * card — "Στόχος βάρους: 90 kg" and below it "9,1 kg ακόμα ·
 * Εκτιμώμενος χρόνος: 13 εβδομάδες" — with a pencil that opens
 * the goal form. When the goal is reached, production shows a
 * different banner instead ("Έφτασες τον στόχο σου!" + a button
 * for a new goal). Icons are lucide (Target / Pencil);
 * production uses emojis there.
 */
import { Target, Pencil } from 'lucide-react'
import { t } from '../i18n'
import { fmtNum } from '../lib/progressFormat'

export default function WeightGoalBanner({ targetWeight, kgToGo, weeks, onEdit, goalReached, onNewGoal, lang }) {
  if (goalReached) {
    return (
      <section style={styles.reachedCard}>
        <div style={styles.reachedTitle}>{t('progress.weight.goalReached')}</div>
        <button type="button" onClick={onNewGoal} style={styles.reachedBtn}>{t('progress.weight.setNewGoal')}</button>
      </section>
    )
  }
  if (targetWeight == null) return null
  return (
    <section style={styles.card}>
      <div style={styles.body}>
        <div>
          <div style={styles.title}>
            <Target size={14} /> {t('progress.weight.goalTitle')}: {fmtNum(targetWeight, lang)} kg
          </div>
          <div style={styles.sub}>
            {kgToGo != null && t('progress.weight.goalLeft', { n: fmtNum(kgToGo, lang) })}
            {weeks != null && weeks > 0 && ` · ${t('progress.weight.weeksToGoal', { n: weeks })}`}
          </div>
        </div>
        <button type="button" onClick={onEdit} aria-label={t('progress.weight.editGoal')} style={styles.editBtn}>
          <Pencil size={16} />
        </button>
      </div>
    </section>
  )
}

const styles = {
  card: {
    border: '1px solid var(--gauge-ontrack)', borderRadius: 14,
    padding: 14, background: 'var(--card-bg)',
  },
  body: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  title: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--gauge-deep)' },
  sub: { fontSize: 11, color: 'var(--green)', marginTop: 2 },
  editBtn: { background: 'none', border: 'none', color: 'var(--green)', cursor: 'pointer', padding: 4, lineHeight: 0 },
  reachedCard: {
    border: '1px solid var(--green)', borderRadius: 14, padding: 14,
    background: 'var(--green-light)', textAlign: 'center',
  },
  reachedTitle: { fontSize: 16, fontWeight: 600, color: 'var(--gauge-deep)' },
  reachedBtn: {
    background: 'none', border: 'none', color: 'var(--green)',
    fontSize: 12, cursor: 'pointer', marginTop: 4,
  },
}
