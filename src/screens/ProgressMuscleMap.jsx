/**
 * ProgressMuscleMap.jsx — goNutriTrack · Χάρτης μυών (sub-page)
 *
 * The full 7-day muscle map from the production screenshot: the
 * front/back body map with the volume scale, the total sets, the
 * 0 → 20+ legend, the per-region chips and the missing/low
 * warning box. Tap a muscle (or a chip) to see that region's
 * sets; tap again to clear. The map itself is the shared
 * MuscleMap component — it lives ONLY here now (the hub has no
 * inline muscle card, Giannis 2026-12-12).
 *
 * Bottom nav: Σήμερα · Πρόοδος · [+] · Gym · Σεφ — Πρόοδος active.
 */
import { t } from '../i18n'
import MuscleMap from '../components/MuscleMap'
import ProgressNav from '../components/ProgressNav'
import ProgressSubHeader from '../components/ProgressSubHeader'

export default function ProgressMuscleMap({ muscleVolume = {}, onOpenQuickMenu }) {
  return (
    <div style={styles.screen}>
      <ProgressSubHeader title={t('progress.muscleMap.title')} />

      <section style={styles.card}>
        <MuscleMap volume={muscleVolume} />
      </section>

      <ProgressNav onFab={onOpenQuickMenu} />
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    padding: '20px 20px 96px', boxSizing: 'border-box',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
}
