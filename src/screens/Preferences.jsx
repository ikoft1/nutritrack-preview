/**
 * Preferences.jsx — goNutriTrack · Προτιμήσεις (Profile sub-page, v1)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (window.history.back()). Two sections:
 *   "Γεύματα" — the "Γεύματα ανά ημέρα" setting (4/5/6, default 4):
 *   tapping a pill changes the value immediately; App holds the
 *   state so Home and GLP-1 lists adapt from the shared slot table.
 *   This is what makes the GLP-1 "μικρά & συχνά" title real instead
 *   of decorative — the day was a fixed 4 meals before this setting.
 *   "Γενικά" — the 4 existing preference rows from the hub (Γλώσσα,
 *   Μονάδες, Εμφάνιση, Ειδοποιήσεις) as PRESENTATIONAL rows: they
 *   are placeholders for future sub-pages, with no navigation yet.
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('preferences.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { ChevronLeft, ChevronRight, Globe, Ruler, Palette, Bell } from 'lucide-react'
import { t } from '../i18n'
import { MEALS_PER_DAY_OPTIONS } from '../data/mealSlots'

// The 4 "Γενικά" rows are presentational placeholders for future
// sub-pages (language picker, units, appearance, notifications):
// chevron, no navigation, no interaction yet.
const GENERAL_ROWS = [
  { id: 'language', labelKey: 'preferences.general.language', valueKey: 'preferences.general.languageValue', Icon: Globe },
  { id: 'units', labelKey: 'preferences.general.units', valueKey: 'preferences.general.unitsValue', Icon: Ruler },
  { id: 'appearance', labelKey: 'preferences.general.appearance', valueKey: 'preferences.general.appearanceValue', Icon: Palette },
  { id: 'notifications', labelKey: 'preferences.general.notifications', valueKey: 'preferences.general.notificationsValue', Icon: Bell },
]

export default function Preferences({ mealsPerDay = 4, onMealsPerDayChange }) {
  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} aria-label={t('preferences.header.back')}
          onClick={() => window.history.back()}>
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('preferences.header.title')}</h1>
      </header>

      <section>
        <h2 style={styles.sectionTitle}>{t('preferences.meals.title')}</h2>
        <div style={styles.card}>
          <p style={styles.settingLabel}>{t('preferences.meals.label')}</p>
          <p style={styles.hint}>{t('preferences.meals.hint')}</p>
          <div style={styles.pillRow}>
            {MEALS_PER_DAY_OPTIONS.map((n) => (
              <button key={n} type="button"
                onClick={() => { if (onMealsPerDayChange) onMealsPerDayChange(n) }}
                style={{ ...styles.pill, ...(mealsPerDay === n ? styles.pillActive : null) }}
                aria-pressed={mealsPerDay === n}>
                {n}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 style={styles.sectionTitle}>{t('preferences.general.title')}</h2>
        <div style={styles.card}>
          {GENERAL_ROWS.map(({ id, labelKey, valueKey, Icon }, index) => (
            <div key={id} style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
              <span style={styles.rowIcon}>
                <Icon size={19} strokeWidth={2} />
              </span>
              <span style={styles.rowMain}>
                <span style={styles.rowName}>{t(labelKey)}</span>
              </span>
              <span style={styles.rowValue}>{t(valueKey)}</span>
              <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    paddingTop: 20, paddingInlineStart: 20, paddingInlineEnd: 20, paddingBottom: 110,
    boxSizing: 'border-box', color: 'var(--text)',
    background: 'linear-gradient(180deg, #e7f2ea 0, #ffffff 160px)',
  },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  backButton: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: '#fff',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden', padding: 16,
  },
  settingLabel: { margin: 0, fontSize: 15, fontWeight: 700 },
  hint: { margin: '6px 0 0', fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45 },
  pillRow: { display: 'flex', gap: 8, marginTop: 14 },
  pill: {
    flex: 1, minHeight: 44, borderRadius: 999, cursor: 'pointer',
    border: '1px solid var(--border-soft)', background: '#fff',
    color: 'var(--text)', font: 'inherit', fontSize: 15, fontWeight: 700,
  },
  pillActive: { background: 'var(--green)', border: '1px solid var(--green)', color: '#fff' },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 0, paddingInlineEnd: 0,
    minHeight: 52, boxSizing: 'border-box',
  },
  rowDivider: { borderTop: '1px solid var(--border-soft)' },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#dff2e6', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowValue: {
    fontSize: 14, fontWeight: 600, color: 'var(--muted)',
    whiteSpace: 'nowrap', flexShrink: 0,
  },
}
