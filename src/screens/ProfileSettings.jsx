/**
 * ProfileSettings.jsx — goNutriTrack · Προφίλ (Profile hub, v3)
 *
 * Hub page (menu-style): user card + 5 grouped menu sections
 * (Λογαριασμός / Εργαλεία / Προτιμήσεις / Δεδομένα / Υποστήριξη).
 * Expanded content (goals detail, GLP-1 toggle, about rows) lives
 * in sub-pages (to be built incrementally).
 * The Γλώσσα, Εμφάνιση and Μονάδες rows open their bottom sheets
 * in place on the hub (same sheets as the Preferences page, same
 * App state) — they do not navigate. The "Γεύματα ανά ημέρα" row opens its
 * own bottom sheet in place on the hub too (4/5/6 options, same
 * App state as the Preferences pills) — it no longer navigates to
 * the Preferences page. When 5 or 6 meals are selected, the sheet
 * also shows a rename field for each extra slot (snack2 16:30,
 * snack3 21:00) so the user can name it freely; the 4 base meals
 * keep their fixed names. Custom names live in App state
 * (slotNames) and are shown on Home and GLP-1; switching back to
 * 4 meals keeps the names, so returning to 5/6 restores them.
 *
 * i18n path '../i18n' (flat preview; production uses '../../i18n').
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import {
  Home, BarChart3, ChefHat, Plus, UtensilsCrossed, Dumbbell,
  ChevronRight, ChevronLeft,
  Scale, Syringe, Sparkles, Calculator,
  Globe, Ruler, Palette, Bell,
  Download, Shield,
  HelpCircle, Info, Check, X,
} from 'lucide-react'
import { t } from '../i18n'
import { MEALS_PER_DAY_OPTIONS, MEAL_SLOTS } from '../data/mealSlots'

const USER = { name: 'Γιάννης', email: 'ikoft4@gmail.com', initial: 'Γ' }
const MEMBER_SINCE = 'Μάιο 2026'
const MEMBER_DAYS = 198
// Credits pill value comes from App (shared balance) — see the
// aiCredits prop below; default 108, the preview's canonical DATA.
const APP_VERSION = '1.7.0'

const ACCOUNT_ROWS = [
  { id: 'goalsMacros', labelKey: 'profile.account.goalsMacros', Icon: Scale, href: '/profile/goals-macros' },
  { id: 'glp1', labelKey: 'profile.account.glp1', Icon: Syringe, pill: 'glp1', href: '/glp1' },
  { id: 'credits', labelKey: 'profile.settings.aiCredits', Icon: Sparkles, pill: 'credits', href: '/profile/ai-credits' },
]

const PREFERENCE_ROWS = [
  { id: 'language', labelKey: 'profile.settings.language', Icon: Globe },
  { id: 'units', labelKey: 'profile.settings.units', Icon: Ruler },
  { id: 'appearance', labelKey: 'profile.settings.appearance', Icon: Palette },
  { id: 'notifications', labelKey: 'profile.settings.notifications', Icon: Bell, href: '/profile/notifications' },
]

// Tools section: the calculators hub is a full visible row —
// not an icon. The user already complained once about a hidden
// Coach entry, so tools get the same treatment as the Chef
// cards: visible, labelled, one tap away.
const TOOLS_ROWS = [
  { id: 'calculators', labelKey: 'calculators.hub.title', Icon: Calculator, href: '/calculators' },
]

// Language names are DATA (proper nouns in their native form),
// not i18n keys — the hub shows the selected language's native name.
const LANGUAGE_NAMES = {
  el: 'Ελληνικά',
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  ar: 'العربية',
}

// The hub sheets reuse the Preferences sheets exactly: same
// options, same checkmarks, same close behaviour (option tap, X,
// overlay click). Language names are DATA; appearance labels are
// i18n strings (preferences.appearance.*).
const LANGUAGES = [
  { id: 'el', name: 'Ελληνικά' },
  { id: 'en', name: 'English' },
  { id: 'de', name: 'Deutsch' },
  { id: 'fr', name: 'Français' },
  { id: 'es', name: 'Español' },
  { id: 'ar', name: 'العربية' },
]

const APPEARANCE_OPTIONS = [
  { id: 'auto', labelKey: 'preferences.appearance.auto' },
  { id: 'light', labelKey: 'preferences.appearance.light' },
  { id: 'dark', labelKey: 'preferences.appearance.dark' },
]

// Units options: labels are i18n strings (preferences.units.*),
// like the appearance options. The choice is stored and shown;
// no displayed value is converted (kg to lb, cm to in, ml to
// fl oz) — that conversion is a separate follow-up job, exactly
// like the language switch and the dark theme were separate
// steps after their pickers.
const UNITS_OPTIONS = [
  { id: 'metric', labelKey: 'preferences.units.metric' },
  { id: 'imperial', labelKey: 'preferences.units.imperial' },
]

const DATA_ROWS = [
  { id: 'exportData', labelKey: 'profile.settings.exportData', Icon: Download, href: '/profile/export' },
  { id: 'privacy', labelKey: 'profile.settings.privacy', Icon: Shield, href: '/profile/privacy' },
]

const SUPPORT_ROWS = [
  { id: 'help', labelKey: 'profile.support.helpContact', Icon: HelpCircle, href: '/profile/help' },
  { id: 'about', labelKey: 'profile.support.about', Icon: Info, value: `v${APP_VERSION}`, href: '/profile/about' },
]

const SECTIONS = [
  { id: 'account', titleKey: 'profile.sections.account', rows: ACCOUNT_ROWS },
  { id: 'tools', titleKey: 'profile.sections.tools', rows: TOOLS_ROWS },
  { id: 'preferences', titleKey: 'profile.sections.preferences', rows: PREFERENCE_ROWS },
  { id: 'data', titleKey: 'profile.sections.data', rows: DATA_ROWS },
  { id: 'support', titleKey: 'profile.sections.support', rows: SUPPORT_ROWS },
]

// Bottom nav: Σήμερα, Gym and Σεφ navigate to their
// routes; Πρόοδος navigates to /progress
// (hub + sub-pages).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'profile.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'profile.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'profile.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'profile.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function ProfileSettings({ glp1Enabled = false, onGlp1Change, mealsPerDay = 4, onMealsPerDayChange, slotNames = {}, onSlotNameChange, language = 'el', onLanguageChange, appearance = 'auto', onAppearanceChange, units = 'metric', onUnitsChange, waterRemindersOn = true, proteinReminderOn = true, aiCredits = 108, onOpenQuickMenu }) {
  const [activeTab, setActiveTab] = useState(null)
  const [deleteHover, setDeleteHover] = useState(false)
  const [openSheet, setOpenSheet] = useState(null)
  const navigate = useNavTransition()

  // The meals-per-day row opens its bottom sheet IN PLACE on the
  // hub (4/5/6, same App state as the Preferences pills) — it must
  // not navigate to the Preferences page (tapping it used to open
  // that page, which leads with the meal setting — that was the
  // bug). The Γλώσσα and Εμφάνιση rows open their bottom sheets
  // IN PLACE on the hub too. Ειδοποιήσεις navigates to
  // /profile/notifications; its value is derived from App state —
  // "Ενεργές" when any reminder is on, "Ανενεργές" when both are
  // off. Μονάδες opens its bottom sheet in place on the hub
  // now (same as Γλώσσα and Εμφάνιση), so no Προτιμήσεις row
  // is presentational for lack of a picker any more —
  // Ειδοποιήσεις navigates to its page instead.
  // Language, appearance and units values are live: the language
  // row shows the selected language's native name (DATA), the
  // appearance and units rows show the selected option's label
  // via t('preferences.appearance.*') / t('preferences.units.*')
  // — the same keys the Preferences sheets use.
  const preferenceRows = [
    { id: 'mealsPerDay', labelKey: 'profile.settings.mealsPerDay', Icon: UtensilsCrossed, value: mealsPerDay, sheet: 'meals' },
    ...PREFERENCE_ROWS.map((row) => {
      if (row.id === 'language') return { ...row, value: LANGUAGE_NAMES[language] || LANGUAGE_NAMES.el, sheet: 'language' }
      if (row.id === 'units') return { ...row, value: t(`preferences.units.${units}`), sheet: 'units' }
      if (row.id === 'appearance') return { ...row, value: t(`preferences.appearance.${appearance}`), sheet: 'appearance' }
      if (row.id === 'notifications') return { ...row, value: (waterRemindersOn || proteinReminderOn) ? t('profile.settings.notificationsValue') : t('profile.settings.notificationsValueOff') }
      return row
    }),
  ]
  const sections = SECTIONS.map((section) =>
    section.id === 'preferences' ? { ...section, rows: preferenceRows } : section
  )

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const renderRow = (row, index) => {
    const { labelKey, valueKey, value, pill, Icon, href, sheet } = row
    // The GLP-1 row opens /glp1 only while GLP-1 is ON. With the mode
    // off there is nothing to open, so the row must not navigate and
    // must not show a chevron (a chevron promises navigation).
    const isGlp1Row = pill === 'glp1'
    const rowHref = isGlp1Row ? (glp1Enabled ? href : undefined) : href
    const showChevron = !(isGlp1Row && !glp1Enabled)
    // Sheet rows (Γλώσσα, Μονάδες, Εμφάνιση) open their bottom
    // sheet in place on the hub; href rows navigate; the rest do
    // nothing.
    const onRowClick = sheet ? () => setOpenSheet(sheet) : rowHref ? () => navigate(rowHref) : undefined
    return (
      <button key={row.id} type="button"
        onClick={onRowClick}
        style={{ ...styles.row, ...(index > 0 ? styles.rowDivider : null) }}>
        <span style={styles.rowIcon}>
          <Icon size={19} strokeWidth={2} />
        </span>
        <span style={styles.rowMain}>
          <span style={styles.rowName}>{t(labelKey)}</span>
        </span>
        {pill === 'glp1' ? (
          <span
            role="switch"
            aria-checked={glp1Enabled}
            style={{ ...styles.switch, ...(glp1Enabled ? styles.switchOn : null) }}
            onClick={(e) => {
              e.stopPropagation()
              if (onGlp1Change) onGlp1Change(!glp1Enabled)
            }}
          >
            <span style={{ ...styles.switchKnob, transform: glp1Enabled ? 'translateX(18px)' : 'translateX(0)' }} />
          </span>
        ) : pill === 'credits' ? (
          <span style={styles.pill}>
            {t('profile.settings.creditsRemaining', { credits: aiCredits })}
          </span>
        ) : valueKey ? (
          <span style={styles.rowValue}>{t(valueKey)}</span>
        ) : value ? (
          <span style={styles.rowValue}>{value}</span>
        ) : null}
        {showChevron ? (
          <ForwardChevron size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        ) : (
          <span aria-hidden="true" style={styles.chevronSpacer} />
        )}
      </button>
    )
  }

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <h1 style={styles.title}>{t('profile.header.title')}</h1>
      </header>

      <button type="button" style={styles.userCard} aria-label={t('profile.user.openProfile')}
        onClick={() => navigate('/profile/personal-info')}>
        <span style={styles.avatar} aria-hidden="true">{USER.initial}</span>
        <span style={styles.userMain}>
          <span style={styles.userName}>{USER.name}</span>
          <span style={styles.userEmail}>{USER.email}</span>
        </span>
        <ForwardChevron size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
      </button>
      <p style={styles.memberLine}>
        {t('profile.memberSince', { since: MEMBER_SINCE, days: MEMBER_DAYS })}
      </p>

      {sections.map(({ id, titleKey, rows }) => (
        <section key={id}>
          <h2 style={styles.sectionTitle}>{t(titleKey)}</h2>
          <div style={styles.card}>
            {rows.map((row, index) => renderRow(row, index))}
          </div>
        </section>
      ))}

      <button type="button" style={styles.logout}>{t('profile.logout')}</button>

      <p style={styles.deleteWrap}>
        <a href="#" onClick={(e) => e.preventDefault()}
          onMouseEnter={() => setDeleteHover(true)}
          onMouseLeave={() => setDeleteHover(false)}
          style={{ ...styles.deleteLink, ...(deleteHover ? styles.deleteLinkHover : null) }}>
          {t('profile.deleteAccount')}
        </a>
      </p>

      <p style={styles.version}>{t('profile.version', { version: APP_VERSION })}</p>

      <nav style={styles.bottomNav} aria-label={t('profile.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button key={id} type="button" onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>
        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon, to }) => (
          <button key={id} type="button" onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
      </nav>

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

      {openSheet === 'meals' ? (
        <div style={styles.sheetOverlay} role="presentation" onClick={() => setOpenSheet(null)}>
          <div style={styles.sheet} role="dialog" aria-modal="true"
            aria-label={t('preferences.meals.label')}
            onClick={(e) => e.stopPropagation()}>
            <div style={styles.sheetHeader}>
              <h2 style={styles.sheetTitle}>{t('preferences.meals.label')}</h2>
              <button type="button" style={styles.sheetClose}
                onClick={() => setOpenSheet(null)}
                aria-label={t('preferences.sheet.close')}>
                <X size={20} strokeWidth={2.2} />
              </button>
            </div>
            <p style={styles.sheetHint}>{t('preferences.meals.hint')}</p>
            {MEALS_PER_DAY_OPTIONS.map((n, index) => (
              <button key={n} type="button"
                onClick={() => { if (onMealsPerDayChange) onMealsPerDayChange(n) }}
                style={{ ...styles.sheetRow, ...(index > 0 ? styles.rowDivider : null) }}
                aria-pressed={mealsPerDay === n}>
                <span style={styles.rowMain}>
                  <span style={styles.rowName}>{n}</span>
                </span>
                {mealsPerDay === n ? (
                  <Check size={20} strokeWidth={2.4} style={{ color: 'var(--green)', flexShrink: 0 }} />
                ) : null}
              </button>
            ))}
            {mealsPerDay >= 5 ? (
              <div style={styles.renameSection}>
                <p style={styles.renameLabel}>{t('preferences.meals.renameLabel')}</p>
                {MEAL_SLOTS.slice(4, mealsPerDay).map((slot) => (
                  <div key={slot.id} style={styles.renameRow}>
                    <span style={styles.renameTime}>{slot.time}</span>
                    <input type="text"
                      value={slotNames[slot.id] ?? slot.label}
                      onChange={(e) => { if (onSlotNameChange) onSlotNameChange(slot.id, e.target.value) }}
                      placeholder={t('preferences.meals.renamePlaceholder')}
                      aria-label={`${t('preferences.meals.renameLabel')} · ${slot.time}`}
                      style={styles.nameInput} />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    paddingTop: 20, paddingInlineStart: 20, paddingInlineEnd: 20, paddingBottom: 96,
    boxSizing: 'border-box', color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { marginBottom: 16 },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15 },
  userCard: {
    display: 'flex', alignItems: 'center', gap: 14, width: '100%',
    padding: 14, borderRadius: 12, cursor: 'pointer', textAlign: 'start',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', font: 'inherit',
  },
  avatar: {
    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--green)', color: '#fff', fontSize: 18, fontWeight: 700,
  },
  userMain: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  userName: { fontSize: 17, fontWeight: 700 },
  userEmail: { fontSize: 14, color: 'var(--muted)', overflowWrap: 'anywhere' },
  memberLine: { margin: '10px 0 0', fontSize: 13, color: 'var(--muted)' },
  sectionTitle: { margin: '24px 0 10px', fontSize: 17, fontWeight: 800 },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, overflow: 'hidden',
  },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    paddingBlock: 12, paddingInlineStart: 14, paddingInlineEnd: 14,
    minHeight: 52, boxSizing: 'border-box',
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
  // Keeps the switch aligned when a row has no chevron (GLP-1 off).
  chevronSpacer: { width: 18, height: 18, flexShrink: 0 },
  pill: {
    background: 'var(--tint-green)', color: 'var(--tint-green-text)', borderRadius: 999,
    padding: '6px 10px', fontSize: 12, fontWeight: 700,
    whiteSpace: 'nowrap', flexShrink: 0, lineHeight: 1, cursor: 'pointer',
  },
  switch: {
    width: 46, height: 28, borderRadius: 999, flexShrink: 0, cursor: 'pointer',
    background: 'var(--border-soft)', position: 'relative',
  },
  switchOn: { background: 'var(--green)' },
  switchKnob: {
    position: 'absolute', left: 3, top: 3, width: 22, height: 22, borderRadius: '50%',
    background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.25)',
    transition: 'transform 0.2s ease',
  },
  logout: {
    width: '100%', minHeight: 54, marginTop: 24, cursor: 'pointer',
    border: '1px solid var(--danger-text)', background: 'var(--surface)', color: 'var(--danger-text)',
    borderRadius: 12, font: 'inherit', fontSize: 15, fontWeight: 700,
  },
  deleteWrap: { margin: '16px 0 0', textAlign: 'center' },
  deleteLink: {
    fontSize: 13, color: 'var(--danger-text)', textDecoration: 'none',
    cursor: 'pointer',
  },
  deleteLinkHover: { textDecoration: 'underline' },
  version: {
    margin: '12px 0 0', textAlign: 'center',
    fontSize: 12, color: 'var(--muted)',
  },
  bottomNav: {
    position: 'fixed', insetInlineStart: 0, insetInlineEnd: 0,
    bottom: 0, width: '100%', maxWidth: 430, marginInlineStart: 'auto', marginInlineEnd: 'auto',
    boxSizing: 'border-box',
    display: 'grid', gridTemplateColumns: '1fr 1fr auto 1fr 1fr', alignItems: 'end', justifyItems: 'center',
    padding: '8px 8px 14px', background: 'var(--surface)',
    borderTop: '1px solid var(--border-soft)',
  },
  navItem: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
    padding: '4px 8px', color: 'var(--muted)', font: 'inherit', minWidth: 62,
  },
  navItemActive: { color: 'var(--green)' },
  navLabel: { fontSize: 11, fontWeight: 600 },
  fab: {
    width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'var(--green)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, marginTop: -22,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
  // Bottom sheets (Γλώσσα / Μονάδες / Εμφάνιση) — same pattern
  // as the Preferences sheets: overlay click / X close,
  // checkmark on the selected option, tap selects immediately.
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
  sheetHint: {
    margin: '2px 0 8px', paddingInlineStart: 14, paddingInlineEnd: 14,
    fontSize: 13, fontWeight: 500, color: 'var(--muted)', lineHeight: 1.45,
  },
  // Rename fields for the extra meal slots (snack2/snack3) in the
  // meals sheet. The input value uses ?? so clearing the field
  // does not snap back to the default while the user is typing;
  // the lists fall back to the default label when the name is empty.
  renameSection: { marginTop: 14, paddingInlineStart: 14, paddingInlineEnd: 14 },
  renameLabel: { margin: '0 0 8px', fontSize: 13, fontWeight: 700, color: 'var(--muted)' },
  renameRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 },
  renameTime: { fontSize: 13, fontWeight: 700, color: 'var(--muted)', width: 44, flexShrink: 0 },
  nameInput: {
    flex: 1, minHeight: 44, minWidth: 0, boxSizing: 'border-box',
    borderRadius: 10, border: '1px solid var(--border-soft)',
    background: 'var(--surface)', color: 'var(--text)',
    padding: '10px 12px', font: 'inherit', fontSize: 16,
  },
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
