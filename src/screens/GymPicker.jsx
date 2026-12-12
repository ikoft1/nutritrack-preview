/**
 * GymPicker.jsx — goNutriTrack · exercise picker (v1)
 *
 * Mirrors production's GymPage 'pick' view (src/pages/GymPage.jsx):
 * search box, exercise rows, custom-exercise entry. Extended
 * with the two things the user asked for: a training-type filter
 * (weights, bands, bodyweight, aerobic, anaerobic, warm-up,
 * cool-down) and
 * the exercise's own equipment icon next to its name, with the
 * body-part label as text (the production pattern). Organisation (the user's call was
 * "do it your best way"): the list is grouped into sections by
 * body part — chest, back, legs, shoulders, arms, core, cardio,
 * warm-up, cool-down — because that is how a workout is planned ("what do
 * I train today"), with the type chips as the cross-cutting
 * filter and search for direct lookup. Sections are collapsible
 * and hide entirely when the active filter/search leaves them
 * empty, so all 156 exercises stay reachable without scrolling
 * a flat list. Production's rows show the MuscleBadge (the
 * body-with-muscles icon) next to the name with the body-part
 * label as text; the preview does the same with the refined
 * MuscleBadge (see src/components/MuscleBadge.jsx) — the icon
 * is the trained muscle itself, cropped around the primary
 * muscle, plus the body-part and training-type labels as text,
 * so the icon is never the only signal. Warm-up / cool-down /
 * cardio rows have no trained muscle, so they fall back to the
 * equipment icon (ExerciseIcon) — production's own fallback
 * chain.
 * Exercise names are DATA (production's
 * exercisesDB names) — not i18n keys. The picker is a sub-page
 * of /gym: back goes to the hub, swipe right goes back too.
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('gym.*').
 */
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import {
  EXERCISES,
  EXERCISE_CATEGORIES,
  searchExercises,
  matchesTrainingType,
  trainingTypeOf,
} from '../lib/exercisesDB'
import { muscleOf } from '../lib/muscleOf'
import MuscleBadge from '../components/MuscleBadge'
import ExerciseIcon from '../components/ExerciseIcon'
import {
  Home,
  BarChart3,
  Plus,
  Dumbbell,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Timer,
} from 'lucide-react'

// Row icons are the refined MuscleBadge (trained muscle,
// cropped around the primary muscle); warm-up / cool-down /
// cardio rows fall back to the ExerciseIcon equipment illustration.
// Section headers carry no icon.

// Quoted key lookups (not template literals) so the parity
// check sees every key as a literal string.
const TYPE_LABEL_KEYS = {
  all: 'gym.type.all',
  weights: 'gym.type.weights',
  bands: 'gym.type.bands',
  bodyweight: 'gym.type.bodyweight',
  aerobic: 'gym.type.aerobic',
  anaerobic: 'gym.type.anaerobic',
  warmup: 'gym.type.warmup',
  cooldown: 'gym.type.cooldown',
}
const TYPE_FILTERS = ['all', 'weights', 'bands', 'bodyweight', 'aerobic', 'anaerobic', 'warmup', 'cooldown']

const BODY_LABEL_KEYS = {
  warmup: 'gym.type.warmup',
  cooldown: 'gym.type.cooldown',
  chest: 'gym.body.chest',
  back: 'gym.body.back',
  legs: 'gym.body.legs',
  shoulders: 'gym.body.shoulders',
  arms: 'gym.body.arms',
  core: 'gym.body.core',
  cardio: 'gym.body.cardio',
}

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — Gym active.
// Πρόοδος navigates to /progress (hub + sub-pages).
// No Προφίλ tab: Profile opens from the Γ avatar in the header.
const NAV_ITEMS = [
  { id: 'home', labelKey: 'gym.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'gym.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'gym.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'gym.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function GymPicker({ onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const location = useLocation()
  // Origin route the [+] menu was opened from (null when the
  // picker was reached from the Gym hub) — forwarded to the form
  // so its save can return there.
  const origin = location.state?.origin || null
  const [activeTab, setActiveTab] = useState('gym')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  // Collapsed sections, by category. All open by default.
  const [collapsed, setCollapsed] = useState({})

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  const base = query.trim() ? searchExercises(query) : EXERCISES
  const filtered = base.filter((ex) => matchesTrainingType(ex, typeFilter))
  const sections = EXERCISE_CATEGORIES
    .map((cat) => ({ cat, items: filtered.filter((ex) => ex.category === cat) }))
    .filter((s) => s.items.length > 0)

  const toggleSection = (cat) =>
    setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }))

  return (
    <div style={styles.screen}>
      {/* Header — back to the hub + title. */}
      <div style={styles.header}>
        <button
          type="button"
          style={styles.backButton} data-flick="back"
          onClick={() => navigate(-1)}
          aria-label={t('gym.back')}
        >
          <BackIcon size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('gym.pick.title')}</h1>
      </div>

      {/* Search — 16px so iOS never zooms into the field. */}
      <div style={styles.searchRow}>
        <Search size={18} strokeWidth={2.2} style={{ color: 'var(--muted)', flexShrink: 0 }} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('gym.pick.search')}
          style={styles.searchInput}
        />
      </div>

      {/* Training-type filter chips (horizontal scroll). */}
      <div style={styles.chipsRow}>
        {TYPE_FILTERS.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setTypeFilter(type)}
            style={{ ...styles.chip, ...(typeFilter === type ? styles.chipActive : null) }}
            aria-pressed={typeFilter === type}
          >
            {t(TYPE_LABEL_KEYS[type])}
          </button>
        ))}
      </div>

      {/* Sections by body part, collapsible, hidden when empty. */}
      <div style={styles.sections}>
        {sections.map(({ cat, items }) => {
          const isCollapsed = !!collapsed[cat]
          return (
            <section key={cat}>
              <button
                type="button"
                style={styles.sectionHeader}
                onClick={() => toggleSection(cat)}
                aria-expanded={!isCollapsed}
              >
                <span style={styles.sectionTitle}>{t(BODY_LABEL_KEYS[cat])}</span>
                <span style={styles.sectionCount}>{items.length}</span>
                <ChevronDown
                  size={17}
                  strokeWidth={2.2}
                  style={{ color: 'var(--muted)', flexShrink: 0, transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                />
              </button>
              {!isCollapsed && (
                <div style={styles.rows}>
                  {items.map((ex) => {
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        style={styles.row}
                        onClick={() => navigate(`/gym/log/${ex.id}`, origin ? { state: { origin } } : undefined)}
                      >
                        {muscleOf(ex).length ? (
                          <MuscleBadge slugs={muscleOf(ex)} size={32} />
                        ) : (
                          <ExerciseIcon icon={ex.icon} size={32} />
                        )}
                        <span style={styles.rowMain}>
                          <span style={styles.rowName}>{ex.name}</span>
                          <span style={styles.rowSub}>
                            {t(BODY_LABEL_KEYS[ex.category])} · {t(TYPE_LABEL_KEYS[trainingTypeOf(ex)])}
                          </span>
                        </span>
                        <span style={styles.rowBadges}>
                          {ex.timed && (
                            <span style={styles.badgeTimed}>
                              <Timer size={11} strokeWidth={2.4} />
                              {t('gym.log.timed')}
                            </span>
                          )}
                          {ex.bilateral && <span style={styles.badgeSide}>L/R</span>}
                          {ex.bilateralSync && <span style={styles.badgeSide}>L+R</span>}
                          {ex.gps && <span style={styles.badgeGps}>{t('gym.pick.gps')}</span>}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div style={styles.empty}>{t('gym.pick.empty')}</div>
      )}

      {/* Custom exercise — dashed, like production. */}
      <button
        type="button"
        style={styles.customButton}
        onClick={() => navigate('/gym/log/custom', origin ? { state: { origin } } : undefined)}
      >
        + {t('gym.pick.custom')}
      </button>

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('gym.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}

        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>

        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430,
    margin: '0 auto',
    minHeight: '100vh',
    padding: '20px 20px 96px',
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: {
    display: 'flex', alignItems: 'center', gap: 10,
  },
  backButton: {
    background: 'none', border: 'none', cursor: 'pointer', padding: 4,
    color: 'var(--text)', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  title: { margin: 0, fontSize: 20, fontWeight: 800, lineHeight: 1.15 },
  searchRow: {
    display: 'flex', alignItems: 'center', gap: 8, marginTop: 14,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 10, padding: '10px 12px',
  },
  searchInput: {
    flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent',
    fontSize: 16, color: 'var(--text)', fontFamily: 'inherit', padding: 0,
  },
  chipsRow: {
    display: 'flex', gap: 6, marginTop: 12,
    overflowX: 'auto', paddingBottom: 4,
    scrollbarWidth: 'none',
  },
  chip: {
    padding: '5px 12px', borderRadius: 16, fontSize: 12, fontWeight: 600,
    whiteSpace: 'nowrap', cursor: 'pointer', fontFamily: 'inherit',
    border: '1px solid var(--border-soft)', background: 'var(--surface)', color: 'var(--text)',
  },
  chipActive: {
    background: 'var(--green)', border: '1px solid var(--green)', color: '#fff',
  },
  sections: { display: 'flex', flexDirection: 'column', gap: 18, marginTop: 14 },
  sectionHeader: {
    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
    padding: '2px 0', border: 'none', background: 'transparent',
    cursor: 'pointer', textAlign: 'start', color: 'var(--text)', font: 'inherit',
  },
  sectionTitle: { flex: 1, fontSize: 16, fontWeight: 800 },
  sectionCount: {
    fontSize: 12, fontWeight: 700, color: 'var(--muted)',
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 10, padding: '2px 8px',
  },
  rows: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '10px 12px', borderRadius: 12, cursor: 'pointer', textAlign: 'start',
    border: '1px solid var(--border-soft)', background: 'var(--card-bg)',
    color: 'var(--text)', font: 'inherit',
  },
  rowMain: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
  rowName: { fontSize: 15, fontWeight: 700 },
  rowSub: { fontSize: 12, color: 'var(--muted)' },
  rowBadges: { display: 'flex', gap: 4, alignItems: 'center', flexShrink: 0 },
  badgeTimed: {
    display: 'flex', alignItems: 'center', gap: 3,
    fontSize: 10, fontWeight: 600, color: 'var(--macro-kcal)',
    background: 'var(--tint-purple)', borderRadius: 6, padding: '2px 6px',
  },
  badgeSide: {
    fontSize: 10, fontWeight: 600, color: 'var(--danger)',
    background: 'var(--tint-amber)', borderRadius: 6, padding: '2px 6px',
  },
  badgeGps: {
    fontSize: 10, fontWeight: 600, color: 'var(--macro-fat)',
    background: 'var(--tint-blue)', borderRadius: 6, padding: '2px 6px',
  },
  empty: {
    textAlign: 'center', color: 'var(--muted)', fontSize: 14, padding: 20,
  },
  customButton: {
    width: '100%', marginTop: 16, padding: '12px 0', borderRadius: 12,
    fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
    border: '1px dashed var(--border)', background: 'transparent', color: 'var(--macro-kcal)',
  },
  bottomNav: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 0, width: '100%', maxWidth: 430, boxSizing: 'border-box',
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
}
