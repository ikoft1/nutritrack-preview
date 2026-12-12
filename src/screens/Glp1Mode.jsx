/**
 * Glp1Mode.jsx — goNutriTrack · Λειτουργία GLP-1 (GLP-1 Mode, v1)
 *
 * Ported from the HTML mockup (glp-1-mode-screen): protein-first ring
 * 96/144g with calories line, dose card (next dose Friday 09:00,
 * "in 2 days" pill, cycle day 5 of 7), symptom chips (default 'good'),
 * tip card, meals with protein per meal (3 eaten + planned rows from
 * the shared slot table, sliced by the mealsPerDay prop — 4/5/6,
 * default 4 — from the Preferences setting), bottom nav Σήμερα active.
 * Back button returns (navigate(-1)).
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-protein: #1D9E75,
 *   --macro-carbs: #BA7517, --macro-fat: #2563eb (Decision A),
 *   --macro-fiber: #27500A, --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('glp1Mode.*'); dates, dose day/time and
 * numeric values are DATA, not i18n keys. Chevrons flip with
 * document direction (Arabic).
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import { slotsFor } from '../data/mealSlots'
import {
  Home,
  BarChart3, ChefHat,
  Plus,
  UtensilsCrossed,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  Syringe,
  Lightbulb,
  Smile,
  Waves,
  CircleDot,
  Battery,
  CircleOff,
  Sunrise,
  Apple,
} from 'lucide-react'

const PROTEIN_CURRENT = 96
const PROTEIN_TARGET = 144
const PROTEIN_REMAINING = PROTEIN_TARGET - PROTEIN_CURRENT // 48
const CALORIE_EATEN = 2030
const CALORIE_GOAL = 2370

// DATA — not translated: today's date, next dose day/time, cycle position
const HEADER_DATE = 'Σήμερα · Τετ, 9 Οκτ'
const DOSE_DAY = 'Παρασκευή'
const DOSE_TIME = '09:00'
const DOSE_IN_DAYS = 2
const CYCLE_DAY = 5
const CYCLE_TOTAL = 7

const SYMPTOMS = [
  { id: 'good', labelKey: 'glp1Mode.symptoms.good', Icon: Smile },
  { id: 'nausea', labelKey: 'glp1Mode.symptoms.nausea', Icon: Waves },
  { id: 'bloating', labelKey: 'glp1Mode.symptoms.bloating', Icon: CircleDot },
  { id: 'fatigue', labelKey: 'glp1Mode.symptoms.fatigue', Icon: Battery },
  { id: 'noAppetite', labelKey: 'glp1Mode.symptoms.noAppetite', Icon: CircleOff },
  { id: 'hunger', labelKey: 'glp1Mode.symptoms.hunger', Icon: UtensilsCrossed },
]

// Tile colour + icon per slot (presentation stays per-screen:
// Home uses different icons for the same slots). snack2/snack3
// are snacks, so they reuse the snack tile/icon; like dinner they
// are planned (protein null in the shared table) and render muted.
const MEAL_STYLE = {
  breakfast: { bg: 'var(--tint-food)', Icon: Sunrise },
  snack: { bg: 'var(--tint-purple)', Icon: Apple },
  lunch: { bg: 'var(--tint-mint)', Icon: UtensilsCrossed },
  dinner: { bg: 'var(--border-soft)', Icon: UtensilsCrossed },
  snack2: { bg: 'var(--border-soft)', Icon: Apple },
  snack3: { bg: 'var(--border-soft)', Icon: Apple },
}

// Bottom nav: Σήμερα, Gym and Σεφ navigate to their
// routes; Πρόοδος navigates to /progress
// (hub + sub-pages).
const NAV_ITEMS = [
  { id: 'home', labelKey: 'glp1Mode.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'glp1Mode.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'glp1Mode.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'glp1Mode.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function Glp1Mode({ mealsPerDay = 4, slotNames = {}, onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [activeSymptom, setActiveSymptom] = useState('good')
  const [activeTab, setActiveTab] = useState('home')

  // Meal rows come from the shared slot table, sliced to the
  // "Γεύματα ανά ημέρα" setting (4/5/6, default 4).
  const visibleMeals = slotsFor(mealsPerDay)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  const ForwardIcon = isRTL ? ChevronLeft : ChevronRight

  const ringSize = 240
  const strokeWidth = 14
  const radius = (ringSize - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const ringPercent = PROTEIN_CURRENT / PROTEIN_TARGET // ~0.67
  const dashOffset = circumference * (1 - ringPercent)
  const cyclePercent = (CYCLE_DAY / CYCLE_TOTAL) * 100 // ~71.4

  return (
    <div style={styles.screen}>
      {/* Header */}
      <header style={styles.header}>
        <button type="button" style={styles.backBtn} data-flick="back" aria-label={t('glp1Mode.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={24} strokeWidth={2} />
        </button>
        <div style={styles.headerText}>
          <h1 style={styles.title}>{t('glp1Mode.header.title')}</h1>
          <p style={styles.subtitle}>{HEADER_DATE}</p>
        </div>
        <span style={styles.glpPill}>
          <span style={styles.glpDot} aria-hidden="true" />
          {t('glp1Mode.header.pill')}
        </span>
      </header>

      {/* Protein ring */}
      <section style={styles.ringSection}>
        <div style={styles.ringWrap}>
          <svg width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`}>
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              style={{ stroke: 'var(--border-soft)' }}
              strokeWidth={strokeWidth}
            />
            <circle
              cx={ringSize / 2}
              cy={ringSize / 2}
              r={radius}
              fill="none"
              style={{ stroke: 'var(--green)' }}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`}
            />
          </svg>
          <div style={styles.ringCenter}>
            <div style={styles.ringValue}>
              <span style={styles.ringNum}>{PROTEIN_CURRENT}</span>
              <span style={styles.ringUnit}>/{PROTEIN_TARGET}g</span>
            </div>
            <div style={styles.ringLabel}>{t('glp1Mode.ring.proteinToday')}</div>
            <div style={styles.ringSub}>
              <span>{t('glp1Mode.ring.targetPerKg')} ·</span>
              <br />
              <span>{t('glp1Mode.ring.remaining', { grams: PROTEIN_REMAINING })}</span>
            </div>
          </div>
        </div>
        <p style={styles.calLine}>
          {t('glp1Mode.ring.calories', {
            eaten: CALORIE_EATEN.toLocaleString('el-GR'),
            goal: CALORIE_GOAL.toLocaleString('el-GR'),
          })}
        </p>
      </section>

      {/* Dose card */}
      <section style={styles.doseCard}>
        <div style={styles.doseTop}>
          <span style={styles.doseIcon}>
            <Syringe size={21} strokeWidth={2} />
          </span>
          <div style={styles.doseText}>
            <div style={styles.doseTitle}>{t('glp1Mode.dose.title')}</div>
            <div style={styles.doseWhen}>{DOSE_DAY} · {DOSE_TIME}</div>
          </div>
          <span style={styles.dosePill}>{t('glp1Mode.dose.inDays', { days: DOSE_IN_DAYS })}</span>
        </div>
        <div style={styles.cycle}>
          <div style={styles.cycleLabel}>
            {t('glp1Mode.dose.cycleLabel', { day: CYCLE_DAY, total: CYCLE_TOTAL })}
          </div>
          <div style={styles.cycleBar}>
            <div style={{ ...styles.cycleFill, width: `${cyclePercent}%` }} />
          </div>
        </div>
      </section>

      {/* Symptoms */}
      <h2 style={{ ...styles.sectionTitle, textAlign: 'center' }}>{t('glp1Mode.symptoms.title')}</h2>
      <div style={styles.chips}>
        {SYMPTOMS.map(({ id, labelKey, Icon }) => {
          const active = activeSymptom === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSymptom(id)}
              style={{ ...styles.chip, ...(active ? styles.chipActive : null) }}
            >
              <Icon size={15} strokeWidth={2} style={{ flexShrink: 0 }} />
              <span style={styles.chipLabel}>{t(labelKey)}</span>
            </button>
          )
        })}
      </div>
      <p style={styles.chipsNote}>{t('glp1Mode.symptoms.note')}</p>

      {/* Tip card */}
      <section style={styles.tipCard}>
        <span style={styles.tipIcon}>
          <Lightbulb size={21} strokeWidth={2} />
        </span>
        <div style={styles.tipText}>
          <div style={styles.tipTitle}>{t('glp1Mode.tip.title')}</div>
          <p style={styles.tipBody}>{t('glp1Mode.tip.text')}</p>
        </div>
      </section>

      {/* Meals */}
      <h2 style={styles.sectionTitle}>{t('glp1Mode.meals.title')}</h2>
      <div style={styles.meals}>
        {visibleMeals.map((slot) => {
          const { bg, Icon } = MEAL_STYLE[slot.id]
          // Planned = no protein eaten yet: muted row, meta line reads
          // "Προγραμματισμένο · {time}". The day's eaten protein stays
          // 75g of the 96g in the ring; the rest comes later in the day.
          const planned = slot.protein == null
          return (
            <button key={slot.id} type="button"
              style={{ ...styles.mealRow, ...(planned ? styles.mealRowPlanned : null) }}
              onClick={() => navigate(`/meal-detail/${slot.id}`)}>
              <span style={{ ...styles.mealTile, background: bg, ...(planned ? styles.mealTilePlanned : null) }}>
                <Icon size={19} strokeWidth={2} />
              </span>
              <span style={styles.mealText}>
                <span style={{ ...styles.mealName, ...(planned ? styles.mealNamePlanned : null) }}>{slotNames[slot.id] || t(slot.labelKey)}</span>
                <span style={styles.mealMeta}>
                  {planned
                    ? t('glp1Mode.meals.planned', { time: slot.time })
                    : t('glp1Mode.meals.proteinMeta', { protein: slot.protein, time: slot.time })}
                </span>
              </span>
              <ForwardIcon size={18} style={{ color: 'var(--muted)' }} />
            </button>
          )
        })}
      </div>

      {/* Bottom navigation */}
      <nav style={styles.bottomNav} aria-label={t('glp1Mode.nav.ariaLabel')}>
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
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
  },
  backBtn: {
    flexShrink: 0,
    width: 40,
    height: 40,
    marginInlineStart: -8,
    marginTop: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    borderRadius: '50%',
    color: 'var(--text)',
    cursor: 'pointer',
    padding: 0,
  },
  headerText: { flex: 1, minWidth: 0 },
  title: { margin: 0, fontSize: 24, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'nowrap' },
  subtitle: { margin: '3px 0 0', fontSize: 13.5, fontWeight: 500, color: 'var(--muted)' },
  glpPill: {
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    padding: '7px 10px',
    background: 'var(--green)',
    color: '#fff',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 0.4,
    whiteSpace: 'nowrap',
  },
  glpDot: { width: 7, height: 7, borderRadius: '50%', background: 'var(--surface)' },
  ringSection: { marginTop: 22, textAlign: 'center' },
  ringWrap: { position: 'relative', width: 240, height: 240, margin: '0 auto' },
  ringCenter: {
    position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', padding: '0 20px',
  },
  ringValue: { display: 'flex', alignItems: 'baseline', justifyContent: 'center' },
  ringNum: { fontSize: 68, fontWeight: 800, lineHeight: 1 },
  ringUnit: { fontSize: 20, fontWeight: 700, color: 'var(--muted)', marginLeft: 3 },
  ringLabel: { marginTop: 6, fontSize: 15, fontWeight: 600, color: 'var(--muted)' },
  ringSub: { marginTop: 3, fontSize: 12.5, fontWeight: 500, color: 'var(--muted)' },
  calLine: { margin: '14px 0 0', fontSize: 13, fontWeight: 500, color: 'var(--muted)' },
  doseCard: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: '14px 16px', marginTop: 22,
  },
  doseTop: { display: 'flex', alignItems: 'center', gap: 12 },
  doseIcon: {
    flexShrink: 0, width: 40, height: 40, borderRadius: 10,
    background: 'var(--tint-green)', color: 'var(--green)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  doseText: { flex: 1, minWidth: 0 },
  doseTitle: { fontSize: 15, fontWeight: 700 },
  doseWhen: { marginTop: 2, fontSize: 13, fontWeight: 500, color: 'var(--muted)' },
  dosePill: {
    flexShrink: 0, padding: '6px 11px', background: 'var(--green)', color: '#fff',
    borderRadius: 999, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
  },
  cycle: { marginTop: 13 },
  cycleLabel: { fontSize: 12.5, fontWeight: 500, color: 'var(--muted)', marginBottom: 7 },
  cycleBar: {
    height: 6, borderRadius: 999, background: 'var(--border-soft)', overflow: 'hidden',
  },
  cycleFill: { height: '100%', borderRadius: 999, background: 'var(--green)' },
  sectionTitle: { margin: '24px 0 0', fontSize: 16, fontWeight: 700 },
  chips: {
    marginTop: 13, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8,
  },
  chip: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4,
    minWidth: 0, overflow: 'hidden',
    minHeight: 38, padding: '8px 4px', background: 'var(--surface)',
    border: '1px solid var(--border-soft)', borderRadius: 999,
    fontSize: 12, fontWeight: 600, color: 'var(--text)', cursor: 'pointer',
    whiteSpace: 'nowrap', font: 'inherit',
  },
  chipLabel: { minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  chipActive: { background: 'var(--green)', borderColor: 'var(--green)', color: '#fff' },
  chipsNote: {
    margin: '11px 0 0', textAlign: 'center', fontSize: 12.5,
    fontWeight: 500, color: 'var(--muted)',
  },
  tipCard: {
    marginTop: 22, background: 'var(--tint-green)', borderRadius: 12,
    padding: '14px 16px', display: 'flex', gap: 12,
  },
  tipIcon: {
    flexShrink: 0, width: 40, height: 40, borderRadius: 10,
    background: '#fff', color: 'var(--green)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  tipText: { flex: 1, minWidth: 0 },
  tipTitle: { fontSize: 15, fontWeight: 700 },
  tipBody: { margin: '3px 0 0', fontSize: 13.5, fontWeight: 500, lineHeight: 1.5 },
  meals: { marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 },
  mealRow: {
    display: 'flex', alignItems: 'center', gap: 12, width: '100%',
    padding: '10px 14px 10px 12px', minHeight: 56,
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 12, cursor: 'pointer', textAlign: 'left',
    color: 'var(--text)', font: 'inherit',
  },
  mealTile: {
    flexShrink: 0, width: 36, height: 36, borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--text)',
  },
  mealText: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' },
  mealName: { fontSize: 14.5, fontWeight: 700 },
  mealMeta: { marginTop: 1, fontSize: 12.5, fontWeight: 500, color: 'var(--muted)', display: 'block' },
  mealRowPlanned: { opacity: 0.7 },
  mealTilePlanned: { color: 'var(--muted)' },
  mealNamePlanned: { color: 'var(--muted)' },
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
