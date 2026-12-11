/**
 * ProgressSubHeader.jsx — goNutriTrack · shared sub-page header
 *
 * The header on the four Progress sub-pages (Στατιστικά,
 * Μετρήσεις, Βάρος, Χάρτης μυών): back button, centred title,
 * spacer. The back button navigates back and carries
 * data-flick="back" like every other back button in the app.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'

export default function ProgressSubHeader({ title }) {
  const navigate = useNavTransition()
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  return (
    <header style={styles.subHeader}>
      <button
        type="button"
        onClick={() => navigate(-1)}
        data-flick="back"
        style={styles.backBtn}
        aria-label={t('progress.back')}
      >
        <BackIcon size={26} />
      </button>
      <h1 style={styles.title}>{title}</h1>
      <span style={styles.headerSpacer} />
    </header>
  )
}

const styles = {
  subHeader: { display: 'flex', alignItems: 'center', gap: 4 },
  backBtn: {
    background: 'none', border: 'none', cursor: 'pointer', padding: 6, marginInlineStart: -6,
    color: 'var(--text)', display: 'flex', alignItems: 'center',
  },
  title: { margin: 0, fontSize: 20, fontWeight: 800, flex: 1, textAlign: 'center' },
  headerSpacer: { width: 38 },
}
