/**
 * RecognizeScreen.jsx — goNutriTrack · AI Αναγνώριση (/recognize)
 *
 * React port of the AI Food Recognition prototype
 * (your_files/ai-food-recognition-screen/): a photographed plate
 * with detection boxes, the detected foods with calories/macros,
 * a meal picker and a save CTA. All content is EXAMPLE — the
 * photo is a stylised plate (no camera in the preview yet) and
 * the detected items are the example lunch.
 *
 * Saving writes the foods into the day's diary (App state, like
 * gymWorkouts) at the chosen meal and goes back. Grams are edited
 * with −/+ steppers (25g) — no free typing, so the draft-string
 * typing bug class cannot occur here. Items can be removed.
 *
 * Props: mealOptions [{id,label}], onAddFoods(mealId, foods),
 * onOpenQuickMenu.
 */
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Info, Minus, Plus, X } from 'lucide-react'
import { t } from '../i18n'
import { useNavTransition } from '../lib/navTransition'
import SubPageNav from '../components/SubPageNav'

// Example detected items (the prototype's plate): per-100g values
// from the example food data; grams are the AI estimate. The box
// positions sit over the stylised plate below.
const DETECTED = [
  { id: 'chicken', name: 'Κοτόπουλο ψητό (στήθος)', grams: 150, kcal: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, box: { left: '4%', top: '6%', width: '46%', height: '40%' } },
  { id: 'rice', name: 'Ρύζι βραστό', grams: 200, kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, box: { left: '6%', top: '54%', width: '40%', height: '38%' } },
  { id: 'salad', name: 'Σαλάτα πράσινη', grams: 100, kcal: 56, protein: 2, carbs: 6, fat: 3, fiber: 2.5, box: { left: '54%', top: '28%', width: '38%', height: '52%' } },
]

function macrosAt(item) {
  const s = item.grams / 100
  return {
    kcal: Math.round(item.kcal * s),
    protein: Math.round(item.protein * s * 10) / 10,
    carbs: Math.round(item.carbs * s * 10) / 10,
    fat: Math.round(item.fat * s * 10) / 10,
    fiber: Math.round(item.fiber * s * 10) / 10,
  }
}

export default function RecognizeScreen({ mealOptions = [], onAddFoods, onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const location = useLocation()
  const [items, setItems] = useState(DETECTED)
  const [editing, setEditing] = useState(false)
  const [meal, setMeal] = useState(location.state?.mealId || 'lunch')
  const [retakeNote, setRetakeNote] = useState(false)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackChevron = isRTL ? ChevronRight : ChevronLeft

  const totals = items.reduce(
    (acc, item) => {
      const m = macrosAt(item)
      return {
        kcal: acc.kcal + m.kcal,
        protein: Math.round((acc.protein + m.protein) * 10) / 10,
        carbs: Math.round((acc.carbs + m.carbs) * 10) / 10,
        fat: Math.round((acc.fat + m.fat) * 10) / 10,
      }
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  )

  const changeGrams = (id, delta) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, grams: Math.max(25, it.grams + delta) } : it)))
  }

  const save = () => {
    if (onAddFoods && items.length > 0) {
      const foods = items.map((it) => ({ name: it.name, grams: it.grams, ...macrosAt(it) }))
      onAddFoods(meal, foods)
    }
    navigate(-1)
  }

  return (
    <div style={styles.screen}>
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('foodDetail.header.back')}
          onClick={() => navigate(-1)}>
          <BackChevron size={22} strokeWidth={2.2} />
        </button>
        <div>
          <h1 style={styles.title}>{t('recognize.header.title')}</h1>
          <p style={styles.subtitle}>{t('recognize.header.subtitle')}</p>
        </div>
      </header>

      <div style={styles.photo} role="img" aria-label={t('recognize.photo.aria')}>
        <div style={styles.plate}>
          <div style={{ ...styles.blob, left: '18%', top: '20%', width: '34%', height: '26%', background: '#c98a4b', borderRadius: '40% 60% 55% 45%' }} />
          <div style={{ ...styles.blob, left: '16%', top: '56%', width: '36%', height: '22%', background: '#f4efe2', borderRadius: '50%' }} />
          <div style={{ ...styles.blob, left: '58%', top: '32%', width: '28%', height: '34%', background: '#7cb342', borderRadius: '50%' }} />
          <div style={{ ...styles.blob, left: '64%', top: '58%', width: '16%', height: '14%', background: '#d32f2f', borderRadius: '50%' }} />
        </div>
        {items.map((item) => {
          const m = macrosAt(item)
          return (
            <div key={item.id} style={{ ...styles.box, ...item.box }}>
              <span style={styles.boxTag}>{item.name} · {m.kcal} kcal</span>
            </div>
          )
        })}
      </div>

      <section style={styles.card}>
        <div style={styles.cardHead}>
          <h2 style={styles.cardTitle}>{t('recognize.foods.total')} · {totals.kcal} kcal</h2>
          <button type="button" onClick={() => setEditing((e) => !e)}
            style={{ ...styles.editButton, ...(editing ? styles.editButtonActive : null) }}>
            {editing ? t('recognize.editDone') : t('recognize.edit')}
          </button>
        </div>
        {items.map((item) => {
          const m = macrosAt(item)
          return (
            <div key={item.id} style={styles.foodRow}>
              <div style={styles.foodMain}>
                <div style={styles.foodName}>{item.name}</div>
                <div style={styles.foodMeta}>{item.grams}g · {m.kcal} kcal</div>
              </div>
              {editing ? (
                <div style={styles.stepper}>
                  <button type="button" style={styles.stepperButton} onClick={() => changeGrams(item.id, -25)} aria-label="−25g">
                    <Minus size={16} strokeWidth={2.4} />
                  </button>
                  <span style={styles.stepperValue}>{item.grams}g</span>
                  <button type="button" style={styles.stepperButton} onClick={() => changeGrams(item.id, 25)} aria-label="+25g">
                    <Plus size={16} strokeWidth={2.4} />
                  </button>
                  <button type="button" style={styles.removeButton}
                    onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))}
                    aria-label={t('gym.hub.delete')}>
                    <X size={16} strokeWidth={2.4} />
                  </button>
                </div>
              ) : (
                <span style={styles.foodKcal}>{m.kcal} kcal</span>
              )}
            </div>
          )
        })}
        <div style={styles.macroRow}>
          <span style={styles.macroCell}>{t('recognize.macros.protein')} <b>{totals.protein}g</b></span>
          <span style={styles.macroCell}>{t('recognize.macros.carbs')} <b>{totals.carbs}g</b></span>
          <span style={styles.macroCell}>{t('recognize.macros.fat')} <b>{totals.fat}g</b></span>
        </div>
        <div style={styles.disclaimer}>
          <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{t('recognize.disclaimer')}</span>
        </div>
      </section>

      <section style={{ marginTop: 16 }}>
        <h2 style={styles.sectionTitle}>{t('recognize.meals.title')}</h2>
        <div style={styles.mealChips}>
          {mealOptions.map((m) => (
            <button key={m.id} type="button" onClick={() => setMeal(m.id)}
              style={{ ...styles.mealChip, ...(meal === m.id ? styles.chipActive : null) }}>
              {m.label}
            </button>
          ))}
        </div>
      </section>

      <button type="button" style={styles.cta} onClick={save} disabled={items.length === 0}>
        {t('recognize.cta.save')}
      </button>
      <button type="button" style={styles.retake} onClick={() => setRetakeNote(true)}>
        {t('recognize.retake')}
      </button>
      {retakeNote && <p style={styles.retakeNote}>{t('recognize.retakeNote')}</p>}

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
  subtitle: { fontSize: 13, color: 'var(--muted)', margin: '2px 0 0' },
  photo: {
    position: 'relative', width: '100%', aspectRatio: '4 / 3', borderRadius: 16,
    overflow: 'hidden', background: 'linear-gradient(135deg, #e9dcc3, #d3bd93)',
  },
  plate: {
    position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
    width: '74%', aspectRatio: '1', borderRadius: '50%',
    background: '#fdfdf8', border: '1px solid #e2d9c2',
    boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
  },
  blob: { position: 'absolute' },
  box: {
    position: 'absolute', border: '2px dashed var(--green)', borderRadius: 10,
    background: 'rgba(29,158,117,0.06)',
  },
  boxTag: {
    position: 'absolute', top: -11, insetInlineStart: 6, whiteSpace: 'nowrap',
    background: 'var(--green)', color: '#fff', fontSize: 11, fontWeight: 700,
    padding: '3px 8px', borderRadius: 999,
  },
  card: {
    background: 'var(--surface)', border: '1px solid var(--border-soft)',
    borderRadius: 16, padding: 16, marginTop: 16,
  },
  cardHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: 700, margin: 0 },
  editButton: {
    border: '1.5px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', borderRadius: 999, padding: '6px 12px',
    fontSize: 13, fontWeight: 600, cursor: 'pointer',
  },
  editButtonActive: { borderColor: 'var(--green)', color: 'var(--green)', background: 'var(--tint-green)' },
  foodRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '10px 0', borderBottom: '1px solid var(--border-soft)',
  },
  foodMain: { flex: 1, minWidth: 0 },
  foodName: { fontSize: 15, fontWeight: 600 },
  foodMeta: { fontSize: 13, color: 'var(--muted)', marginTop: 2 },
  foodKcal: { fontSize: 15, fontWeight: 700, flexShrink: 0 },
  stepper: { display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 },
  stepperButton: {
    width: 30, height: 30, borderRadius: '50%', border: '1.5px solid var(--border-soft)',
    background: 'var(--surface)', color: 'var(--text)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  stepperValue: { fontSize: 14, fontWeight: 700, minWidth: 44, textAlign: 'center' },
  removeButton: {
    width: 30, height: 30, borderRadius: '50%', border: 'none',
    background: 'var(--tint-red)', color: 'var(--danger-text)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  macroRow: {
    display: 'flex', justifyContent: 'space-between', gap: 8,
    padding: '12px 0 4px', fontSize: 14, color: 'var(--muted)',
  },
  macroCell: { flex: 1, textAlign: 'center' },
  disclaimer: { display: 'flex', gap: 8, fontSize: 13, color: 'var(--muted)', lineHeight: 1.45, marginTop: 10 },
  sectionTitle: { fontSize: 15, fontWeight: 700, margin: '0 0 10px' },
  mealChips: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  mealChip: {
    padding: '8px 14px', borderRadius: 999, border: '1.5px solid var(--border-soft)',
    background: 'var(--surface)', color: 'var(--text)', fontSize: 14, fontWeight: 500, cursor: 'pointer',
  },
  chipActive: { borderColor: 'var(--green)', background: 'var(--tint-green)', color: 'var(--tint-green-text)', fontWeight: 700 },
  cta: {
    width: '100%', marginTop: 20, padding: '14px 16px', borderRadius: 14, border: 'none',
    background: 'var(--green)', color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer',
  },
  retake: {
    width: '100%', marginTop: 10, padding: '12px 16px', borderRadius: 14,
    border: '1.5px solid var(--border-soft)', background: 'var(--surface)',
    color: 'var(--text)', fontSize: 15, fontWeight: 600, cursor: 'pointer',
  },
  retakeNote: { fontSize: 13, color: 'var(--muted)', lineHeight: 1.45, textAlign: 'center', marginTop: 10 },
}
