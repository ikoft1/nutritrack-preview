/**
 * Preferences.jsx — goNutriTrack · Προτιμήσεις (Profile sub-page, v2)
 *
 * Sub-page of the Profile hub — no bottom nav; back button returns
 * (navigate(-1)). Two sections:
 *   "Γεύματα" — the "Γεύματα ανά ημέρα" setting (4/5/6, default 4):
 *   tapping a pill changes the value immediately; App holds the
 *   state so Home and GLP-1 lists adapt from the shared slot table.
 *   This is what makes the GLP-1 "μικρά & συχνά" title real instead
 *   of decorative — the day was a fixed 4 meals before this setting.
 *   "Γενικά" — the 4 preference rows from the hub. Γλώσσα,
 *   Μονάδες and Εμφάνιση open bottom sheets (same pattern as
 *   the PersonalInfo activity picker); tapping an option selects
 *   it immediately (App-level state in the repo). Ειδοποιήσεις
 *   navigates to /profile/notifications; its value is derived
 *   from App state ("Ενεργές" when any reminder is on,
 *   "Ανενεργές" when both are off). Language names are DATA
 *   (native names), not i18n keys. The appearance choice
 *   applies through the dark theme (globals.css
 *   :root[data-theme="dark"], resolved in App.jsx).
 *   The units choice is stored and shown only — no displayed
 *   value is converted (kg to lb, cm to in, ml to fl oz); that
 *   conversion is a separate follow-up job, exactly like the
 *   language switch and the dark theme were separate steps
 *   after their pickers. Preview state resets on reload
 *   (App state, like GLP-1 and meals-per-day).
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('preferences.*'). Chevrons flip with
 * document direction (Arabic).
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { ChevronLeft, ChevronRight, Globe, Ruler, Palette, Bell, Check, X } from 'lucide-react'
import { t } from '../i18n'
import { MEALS_PER_DAY_OPTIONS } from '../data/mealSlots'

// Language names are DATA (proper nouns in their native form),
// not i18n keys — a language picker always shows native names.
const LANGUAGES = [
  { id: 'el', name: 'Ελληνικά' },
  { id: 'en', name: 'English' },
  { id: 'de', name: 'Deutsch' },
  { id: 'fr', name: 'Français' },
  { id: 'es', name: 'Español' },
  { id: 'ar', name: 'العربية' },
]

// Appearance options: labels are i18n strings (preferences.appearance.*).
// The choice applies through the dark theme (see header).
const APPEARANCE_OPTIONS = [
  { id: 'auto', labelKey: 'preferences.appearance.auto' },
  { id: 'light', labelKey: 'preferences.appearance.light' },
  { id: 'dark', labelKey: 'preferences.appearance.dark' },
]

// Units options: labels are i18n strings (preferences.units.*),
// like the appearance options. The choice is stored and shown
// only — no displayed value is converted (see header).
const UNITS_OPTIONS = [
  { id: 'metric', labelKey: 'preferences.units.metric' },
  { id: 'imperial', labelKey: 'preferences.units.imperial' },
]

// Γλώσσα, Μονάδες and Εμφάνιση open a bottom sheet
// (sheet: 'language' / 'units' / 'appearance'). Ειδοποιήσεις
// navigates to /profile/notifications.
const GENERAL_ROWS = [
  { id: 'language', labelKey: 'preferences.general.language', Icon: Globe, sheet: 'language' },
  { id: 'units', labelKey: 'preferences.general.units', Icon: Ruler, sheet: 'units' },
  { id: 'appearance', labelKey: 'preferences.general.appearance', Icon: Palette, sheet: 'appearance' },
  { id: 'notifications', labelKey: 'preferences.general.notifications', Icon: Bell, href: '/profile/notifications' },
]

export default function Preferences({ mealsPerDay = 4, onMealsPerDayChange, language = 'el', onLanguageChange, appearance = 'auto', onAppearanceChange, units = 'metric', onUnitsChange, waterRemindersOn = true, proteinReminderOn = true }) {
  const [openSheet, setOpenSheet] = useState(null)
  const navigate = useNavTransition()

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  const languageName = (LANGUAGES.find((l) => l.id === language) || LANGUAGES[0]).name

  const renderGeneralRow = ({ id, labelKey, valueKey, Icon, sheet, href }, index) => {
    const value = id === 'language'
      ? languageName
      : id === 'units'
        ? t(`preferences.units.${units}`)
      : id === 'appearance'
        ? t(`preferences.appearance.${appearance}`)
        : id === 'notifications'
          ? (waterRemindersOn || proteinReminderOn) ? t('preferences.general.notificationsValue') : t('preferences.general.notificationsValueOff')
          : valueKey ? t(valueKey) : null
    const rowInner = (
      <>
        <span style={styles.rowIcon}>
          <Icon size={19} strokeWidth={2} />
        </span>
        <span style={styles.rowMain}>
          <span style={styles.rowName}>{t(labelKey)}</span>
        </span>
        {value ? <span style={styles.rowValue}>{value}</span> : null}
        <ForwardIcon size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
      </>
    )
    if (sheet) {
      return (
        <button key={id} type="button" onClick={() => setOpenSheet(sheet)}
          style={{ ...styles.row, ...styles.rowButton, ...(index > 0 ? styles.rowDivider : null) }}>
          {rowInner}
        </button>
      )
    }
    if (href) {
      return (
        <button key={id} type="button" onClick={() => navigate(href)}
          style={{ ...styles.row, ...styles.rowButton, ...(index > 0 ? styles.rowDivider : null) }}>
          {rowInner}
        </button>
      )
    }
    return (
      <div key={id} style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
        {rowInner}
      </div>
    )
  }

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('preferences.header.back')}
          onClick={() => navigate(-1)}>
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
          {GENERAL_ROWS.map((row, index) => renderGeneralRow(row, index))}
        </div>
      </section>

      {openSheet === 'language' ? (
        <div style={styles.sheetOverlay} role="presentation" onClick={() => setOpenSheet(null)}>
          <div style={styles.sheet} role="dialog" aria-modal="true"
            aria-label={t('preferences.language.sheetTitle')}
            onClick={(e) => e.stopPropagation()}>
            <div style={styles.sheetHeader}>
              <h2 style={styles.sheetTitle}>{t('preferences.language.sheetTitle')}</h2>
              <button type="button" style={styles.sheetClose}
                onClick={() => setOpenSheet(null)}
                aria-label={t('preferences.sheet.close')}>
                <X size={20} strokeWidth={2.2} />
              </button>
            </div>
            {LANGUAGES.map((lang, index) => (
              <button key={lang.id} type="button"
                onClick={() => { if (onLanguageChange) onLanguageChange(lang.id); setOpenSheet(null) }}
                style={{ ...styles.sheetRow, ...(index > 0 ? styles.rowDivider : null) }}
                aria-pressed={language === lang.id}>
                <span style={styles.rowMain}>
                  <span style={styles.rowName}>{lang.name}</span>
                </span>
                {language === lang.id ? (
                  <Check size={20} strokeWidth={2.4} style={{ color: 'var(--green)', flexShrink: 0 }} />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {openSheet === 'appearance' ? (
        <div style={styles.sheetOverlay} role="presentation" onClick={() => setOpenSheet(null)}>
          <div style={styles.sheet} role="dialog" aria-modal="true"
            aria-label={t('preferences.appearance.sheetTitle')}
            onClick={(e) => e.stopPropagation()}>
            <div style={styles.sheetHeader}>
              <h2 style={styles.sheetTitle}>{t('preferences.appearance.sheetTitle')}</h2>
              <button type="button" style={styles.sheetClose}
                onClick={() => setOpenSheet(null)}
                aria-label={t('preferences.sheet.close')}>
                <X size={20} strokeWidth={2.2} />
              </button>
            </div>
            {APPEARANCE_OPTIONS.map((option, index) => (
              <button key={option.id} type="button"
                onClick={() => { if (onAppearanceChange) onAppearanceChange(option.id); setOpenSheet(null) }}
                style={{ ...styles.sheetRow, ...(index > 0 ? styles.rowDivider : null) }}
                aria-pressed={appearance === option.id}>
                <span style={styles.rowMain}>
                  <span style={styles.rowName}>{t(option.labelKey)}</span>
                </span>
                {appearance === option.id ? (
                  <Check size={20} strokeWidth={2.4} style={{ color: 'var(--green)', flexShrink: 0 }} />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {openSheet === 'units' ? (
        <div style={styles.sheetOverlay} role="presentation" onClick={() => setOpenSheet(null)}>
          <div style={styles.sheet} role="dialog" aria-modal="true"
            aria-label={t('preferences.units.sheetTitle')}
            onClick={(e) => e.stopPropagation()}>
            <div style={styles.sheetHeader}>
              <h2 style={styles.sheetTitle}>{t('preferences.units.sheetTitle')}</h2>
              <button type="button" style={styles.sheetClose}
                onClick={() => setOpenSheet(null)}
                aria-label={t('preferences.sheet.close')}>
                <X size={20} strokeWidth={2.2} />
              </button>
            </div>
            {UNITS_OPTIONS.map((option, index) => (
              <button key={option.id} type="button"
                onClick={() => { if (onUnitsChange) onUnitsChange(option.id); setOpenSheet(null) }}
                style={{ ...styles.sheetRow, ...(index > 0 ? styles.rowDivider : null) }}
                aria-pressed={units === option.id}>
                <span style={styles.rowMain}>
                  <span style={styles.rowName}>{t(option.labelKey)}</span>
                </span>
                {units === option.id ? (
                  <Check size={20} strokeWidth={2.4} style={{ color: 'var(--green)', flexShrink: 0 }} />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    paddingTop: 20, paddingInlineStart: 20, paddingInlineEnd: 20, paddingBottom: 110,
    boxSizing: 'border-box', color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  backButton: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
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
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', font: 'inherit', fontSize: 15, fontWeight: 700,
  },
  pillActive: { background: 'var(--green)', border: '1px solid var(--green)', color: '#fff' },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 0, paddingInlineEnd: 0,
    minHeight: 52, boxSizing: 'border-box',
  },
  rowButton: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    textAlign: 'start', color: 'var(--text)', font: 'inherit',
  },
  rowDivider: { borderTop: '1px solid var(--border-soft)' },
  rowIcon: {
    width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--tint-green)', color: 'var(--green)',
  },
  rowMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowValue: {
    fontSize: 14, fontWeight: 600, color: 'var(--muted)',
    whiteSpace: 'nowrap', flexShrink: 0,
  },
  sheetOverlay: {
    position: 'fixed', inset: 0, zIndex: 30,
    background: 'rgba(0,0,0,.45)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
    padding: 0, boxSizing: 'border-box',
  },
  sheet: {
    width: '100%', maxWidth: 430, boxSizing: 'border-box',
    background: 'var(--surface)', borderTopLeftRadius: 16, borderTopRightRadius: 16,
    paddingBlockStart: 8, paddingBlockEnd: 24,
    paddingInlineStart: 0, paddingInlineEnd: 0,
    maxHeight: '85vh', overflowY: 'auto',
  },
  sheetHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingBlock: 8, paddingInlineStart: 14, paddingInlineEnd: 14,
  },
  sheetTitle: { margin: 0, fontSize: 18, fontWeight: 800 },
  sheetClose: {
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', cursor: 'pointer', font: 'inherit', padding: 0,
  },
  sheetRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14,
    minHeight: 52, boxSizing: 'border-box',
    border: 'none', background: 'transparent', cursor: 'pointer',
    textAlign: 'start', color: 'var(--text)', font: 'inherit',
  },
}
