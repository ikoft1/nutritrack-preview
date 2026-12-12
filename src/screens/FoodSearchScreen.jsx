/**
 * FoodSearchScreen.jsx — goNutriTrack · Αναζήτηση τροφίμου (/food-search)
 *
 * React port of the Food Search Results prototype
 * (your_files/food-search-results-screen/): search box, result
 * rows from the example food data (Greek-aware, accent-insensitive
 * — "κοτοπουλο" matches "Κοτόπουλο"), recent searches, and the
 * preparation-colour legend (grilled green, boiled blue, fried
 * red, spit-roasted orange). Tapping a result opens FoodDetail
 * (/food-detail) in add mode, with the food and the chosen meal
 * in the navigation state.
 *
 * Props: customFoods (the session's manually added foods — searched
 * alongside the example database), pendingDbFoods (the subset queued
 * for the future database — shown with the «σε αναμονή για τη βάση»
 * note), onOpenQuickMenu (the nav [+]).
 */
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'
import SubPageNav from '../components/SubPageNav'
import { FOODS, RECENT_SEARCHES, searchFoods } from '../data/foodsExample'

const PREP_STYLE = {
  grilled: { dot: '#1D9E75', tile: '#1D9E7522', legendKey: 'foodSearch.legend.grilled' },
  boiled: { dot: '#2563eb', tile: '#2563eb22', legendKey: 'foodSearch.legend.boiled' },
  fried: { dot: '#dc2626', tile: '#dc262622', legendKey: 'foodSearch.legend.fried' },
  spit: { dot: '#ea580c', tile: '#ea580c22', legendKey: 'foodSearch.legend.spit' },
  other: { dot: '#aaa', tile: '#aaa2', legendKey: null },
}

export default function FoodSearchScreen({ customFoods = [], pendingDbFoods = [], onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const location = useLocation()
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState(RECENT_SEARCHES)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackChevron = isRTL ? ChevronRight : ChevronLeft
  const ForwardChevron = isRTL ? ChevronLeft : ChevronRight

  const results = searchFoods(query, customFoods)
  const mealId = location.state?.mealId || 'lunch'
  // Origin route the [+] menu was opened from (null when the
  // search was reached from a screen button, not from [+]) —
  // forwarded to FoodDetail so its save can return there.
  const origin = location.state?.origin || null

  const openFood = (food) => {
    setRecent((prev) => [food.name, ...prev.filter((r) => r !== food.name)].slice(0, 5))
    navigate('/food-detail', { state: { food, mode: 'add', mealId, origin } })
  }

  const legendItems = ['grilled', 'boiled', 'fried', 'spit'].map((prep) => ({
    prep, dot: PREP_STYLE[prep].dot, label: t(PREP_STYLE[prep].legendKey),
  }))

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('foodDetail.header.back')}
          onClick={() => navigate(-1)}>
          <BackChevron size={22} strokeWidth={2.2} />
        </button>
        <h1 style={styles.title}>{t('foodSearch.header.title')}</h1>
      </header>

      <div style={styles.searchBar}>
        <span style={styles.searchIcon}><Search size={20} strokeWidth={2} /></span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('foodSearch.search.placeholder')}
          style={styles.searchInput}
        />
        {query && (
          <button type="button" style={styles.clearButton} onClick={() => setQuery('')}
            aria-label={t('foodSearch.search.clear')}>
            <X size={18} strokeWidth={2.2} />
          </button>
        )}
      </div>

      {query === '' && recent.length > 0 && (
        <section>
          <h2 style={styles.sectionTitle}>{t('foodSearch.recent.title')}</h2>
          <div style={styles.recentChips}>
            {recent.map((r) => (
              <button key={r} type="button" style={styles.recentChip} onClick={() => setQuery(r)}>
                {r}
              </button>
            ))}
          </div>
        </section>
      )}

      {query !== '' && (
        <section style={{ marginTop: 4 }}>
          <h2 style={styles.sectionTitle}>{t('foodSearch.results.title', { count: results.length })}</h2>
          {results.length === 0 ? (
            <p style={styles.empty}>{t('foodSearch.results.empty', { query })}</p>
          ) : (
            <div style={styles.resultList}>
              {results.map((food) => {
                const prep = PREP_STYLE[food.prep] || PREP_STYLE.other
                return (
                  <button key={food.id} type="button" style={styles.resultRow} onClick={() => openFood(food)}>
                    <span style={{ ...styles.prepTile, background: prep.tile }}>
                      <span style={{ ...styles.prepDot, background: prep.dot }} />
                    </span>
                    <span style={styles.resultMain}>
                      <span style={styles.resultName}>{food.name}</span>
                      <span style={styles.resultMeta}>{food.kcal} {t('foodSearch.kcalPer100g')}</span>
                      {food.custom && pendingDbFoods.some((f) => f.id === food.id) && (
                        <span style={{ ...styles.resultMeta, marginTop: 0 }}>{t('addFood.custom.pending')}</span>
                      )}
                    </span>
                    <ForwardChevron size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}

      {query === '' && (
        <p style={styles.hint}>{t('foodSearch.results.start')}</p>
      )}

      <div style={styles.legend}>
        {legendItems.map(({ prep, dot, label }) => (
          <span key={prep} style={styles.legendItem}>
            <span style={{ ...styles.legendDot, background: dot }} />
            {label}
          </span>
        ))}
      </div>

      <p style={styles.hint}>{t('foodSearch.hint')}</p>

      <SubPageNav onFab={onOpenQuickMenu} />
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
  header: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 },
  backButton: {
    border: 'none', background: 'var(--surface)', borderRadius: '50%',
    width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: 'var(--text)', flexShrink: 0,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  title: { fontSize: 20, fontWeight: 800, margin: 0 },
  searchBar: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'var(--surface)', border: '1.5px solid var(--border-soft)',
    borderRadius: 14, padding: '4px 6px 4px 14px', marginBottom: 20,
  },
  searchIcon: { color: 'var(--muted)', display: 'flex', flexShrink: 0 },
  searchInput: {
    flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent',
    fontSize: 16, color: 'var(--text)', padding: '10px 0',
  },
  clearButton: {
    border: 'none', background: 'var(--surface-soft)', borderRadius: '50%',
    width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', color: 'var(--muted)', flexShrink: 0,
  },
  sectionTitle: { fontSize: 15, fontWeight: 700, margin: '0 0 10px' },
  recentChips: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 },
  recentChip: {
    padding: '8px 14px', borderRadius: 999, border: '1.5px solid var(--border-soft)',
    background: 'var(--surface)', color: 'var(--text)', fontSize: 14, cursor: 'pointer',
  },
  resultList: { display: 'flex', flexDirection: 'column' },
  resultRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '12px 4px', border: 'none', borderBottom: '1px solid var(--border-soft)',
    background: 'none', cursor: 'pointer', textAlign: 'start',
  },
  prepTile: {
    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  prepDot: { width: 12, height: 12, borderRadius: '50%' },
  resultMain: { flex: 1, minWidth: 0 },
  resultName: { display: 'block', fontSize: 15, fontWeight: 600, color: 'var(--text)' },
  resultMeta: { display: 'block', fontSize: 13, color: 'var(--muted)', marginTop: 2 },
  empty: { fontSize: 15, color: 'var(--muted)', lineHeight: 1.5 },
  hint: { fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 },
  legend: {
    display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 20,
    paddingTop: 14, borderTop: '1px solid var(--border-soft)',
  },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)' },
  legendDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
}
