/**
 * AddMealSheet.jsx — goNutriTrack · add-meal bottom sheet (Home FAB)
 *
 * Opens in place on Home (production LogPage «+» sheet pattern):
 * a meal picker, the same 4 add options (photo / barcode / search /
 * voice) and a recent-foods row. Barcode is a second view inside
 * the same sheet. Fixed overlay, swipe-safe (swipes starting
 * inside it are ignored — GymTemplates pattern), closes via X or
 * backdrop. No tab is highlighted while it is open.
 *
 * Props: selectedMeal, mealOptions [{id,label}], initialView
 * ('main' | 'barcode'), onPickMeal, onOption('photo'|'barcode'|
 * 'search'|'voice'), onAddFood(mealId, food, grams),
 * onAddCustomFood(values, mealId, queueForDb) — manual food from
 * an unknown barcode (ManualFoodForm + save-choice dialog:
 * diary-only, or queue for the future database), customFoods
 * (the session's manually added foods, for barcode lookup),
 * onClose, createReader (optional factory for the barcode scanner —
 * tests inject a mock; default builds the real zxing reader).
 */
import { useState } from 'react'
import { Camera, Barcode, Search, Mic, X, ChevronLeft, Plus, ScanLine } from 'lucide-react'
import { t } from '../i18n'
import { RECENT_FOODS, findByBarcode } from '../data/foodsExample'
import BarcodeScanner from './BarcodeScanner'
import ManualFoodForm from './ManualFoodForm'


const EXAMPLE_CODE = '5201001001234'

function MealChips({ mealOptions, selectedMeal, onPickMeal }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {mealOptions.map((m) => {
        const active = m.id === selectedMeal
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onPickMeal(m.id)}
            style={{
              padding: '8px 14px', borderRadius: 999,
              border: active ? '1.5px solid var(--green)' : '1.5px solid var(--border-soft)',
              background: active ? 'var(--tint-green)' : 'var(--surface)',
              color: active ? 'var(--tint-green-text)' : 'var(--text)',
              fontSize: 14, fontWeight: active ? 700 : 500, cursor: 'pointer',
            }}
          >{m.label}</button>
        )
      })}
    </div>
  )
}

function BarcodeView({ onBack, onClose, selectedMeal, onAddFood, onAddCustomFood, customFoods = [], pendingDbFoods = [], createReader }) {
  const [code, setCode] = useState('')
  const [searched, setSearched] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [showManual, setShowManual] = useState(false)
  const [choice, setChoice] = useState(null)
  const found = searched ? findByBarcode(code, customFoods) : null

  const search = () => { if (code.trim()) setSearched(true) }
  const handleScanned = (decoded) => {
    setCode(decoded)
    setSearched(true)
    setScanning(false)
  }
  const choose = (queueForDb) => {
    onAddCustomFood(choice, selectedMeal, queueForDb)
    onClose()
  }

  if (showManual) {
    return (
      <div>
        <ManualFoodForm
          barcode={code}
          onContinue={(values) => setChoice(values)}
          onCancel={() => setShowManual(false)}
        />
        {choice && (
          <div
            role="dialog" aria-label={t('addFood.choice.title')}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed', inset: 0, zIndex: 60, display: 'flex',
              alignItems: 'center', justifyContent: 'center', padding: 20,
              background: 'rgba(0,0,0,0.5)',
            }}
          >
            <div style={{
              width: '100%', maxWidth: 400, background: 'var(--surface)', borderRadius: 16,
              padding: '20px', boxSizing: 'border-box',
            }}>
              <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{t('addFood.choice.title')}</div>
              <div style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 16 }}>
                {t('addFood.choice.question')}
              </div>
              <button
                type="button" onClick={() => choose(false)}
                style={{
                  width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4,
                  padding: '13px 14px', borderRadius: 12, border: '1.5px solid var(--border-soft)',
                  background: 'var(--card-bg)', cursor: 'pointer', textAlign: 'start', marginBottom: 10,
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{t('addFood.choice.diary')}</span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t('addFood.choice.diaryHint')}</span>
              </button>
              <button
                type="button" onClick={() => choose(true)}
                style={{
                  width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4,
                  padding: '13px 14px', borderRadius: 12, border: '1.5px solid var(--green)',
                  background: 'var(--tint-green)', cursor: 'pointer', textAlign: 'start',
                }}
              >
                <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{t('addFood.choice.database')}</span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{t('addFood.choice.databaseHint')}</span>
              </button>
              <button
                type="button" onClick={() => setChoice(null)}
                style={{
                  width: '100%', marginTop: 12, padding: '10px', border: 'none', background: 'none',
                  color: 'var(--muted)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                }}
              >{t('addFood.manual.cancel')}</button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <button
          type="button" onClick={onBack} aria-label={t('addFood.sheet.back')}
          style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text)', display: 'flex', padding: 4 }}
        ><ChevronLeft size={22} /></button>
        <div style={{ fontSize: 17, fontWeight: 700 }}>{t('addFood.barcode.title')}</div>
      </div>

      {scanning ? (
        <BarcodeScanner onCode={handleScanned} onClose={() => setScanning(false)} createReader={createReader} />
      ) : (
        <button
          type="button" onClick={() => setScanning(true)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '12px 16px', borderRadius: 12, border: '1.5px dashed var(--border-soft)',
            background: 'var(--surface)', color: 'var(--text)', fontSize: 15, fontWeight: 600, cursor: 'pointer',
          }}
        ><ScanLine size={20} />{t('addFood.barcode.camera')}</button>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <input
          value={code}
          onChange={(e) => { setCode(e.target.value); setSearched(false) }}
          onKeyDown={(e) => { if (e.key === 'Enter') search() }}
          placeholder={t('addFood.barcode.placeholder')}
          inputMode="numeric"
          style={{
            flex: 1, minWidth: 0, padding: '12px 14px', borderRadius: 12, fontSize: 16,
            border: '1.5px solid var(--border-soft)', background: 'var(--surface)', color: 'var(--text)',
            outline: 'none',
          }}
        />
        <button
          type="button" onClick={search}
          style={{
            padding: '12px 18px', borderRadius: 12, border: 'none', background: 'var(--green)',
            color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', flexShrink: 0,
          }}
        >{t('addFood.barcode.search')}</button>
      </div>

      {searched && !found && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 14, color: 'var(--danger-text)' }}>{t('addFood.barcode.notFound')}</div>
          <button
            type="button" onClick={() => setShowManual(true)}
            style={{
              display: 'block', marginTop: 12, padding: '11px 16px', borderRadius: 12, border: 'none',
              background: 'var(--green)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
            }}
          >{t('addFood.manual.title')}</button>
          <button
            type="button" onClick={() => { setCode(EXAMPLE_CODE); setSearched(false) }}
            style={{ marginTop: 10, border: 'none', background: 'none', padding: 0, fontSize: 14, color: 'var(--green)', fontWeight: 600, cursor: 'pointer' }}
          >{t('addFood.barcode.tryHint', { code: EXAMPLE_CODE })}</button>
        </div>
      )}

      {found && (
        <div style={{
          marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, padding: 12,
          borderRadius: 12, background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{found.name}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{found.kcal} kcal / 100g</div>
            {found.custom && pendingDbFoods.some((f) => f.id === found.id) && (
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{t('addFood.custom.pending')}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => { onAddFood(selectedMeal, found, 100); onClose() }}
            style={{
              width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'var(--green)',
              color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
            }}
            aria-label={t('foodDetail.nav.addMeal')}
          ><Plus size={20} /></button>
        </div>
      )}
    </div>
  )
}

export default function AddMealSheet({ selectedMeal, mealOptions, initialView = 'main', onPickMeal, onOption, onAddFood, onAddCustomFood, customFoods = [], pendingDbFoods = [], onClose, createReader }) {
  const [view, setView] = useState(initialView)

  const options = [
    { id: 'photo', icon: Camera, label: t('addFood.options.photo'), hint: t('addFood.options.photoHint') },
    { id: 'barcode', icon: Barcode, label: t('addFood.options.barcode'), hint: t('addFood.options.barcodeHint') },
    { id: 'search', icon: Search, label: t('addFood.options.search'), hint: t('addFood.options.searchHint') },
    { id: 'voice', icon: Mic, label: t('addFood.options.voice'), hint: t('addFood.options.voiceHint') },
  ]

  return (
    <div
      onTouchStart={(e) => e.stopPropagation()}
      style={{
        position: 'fixed', inset: 0, zIndex: 50, display: 'flex',
        alignItems: 'flex-end', justifyContent: 'center',
        background: 'rgba(0,0,0,0.45)',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 480, maxHeight: '88vh', overflowY: 'auto',
          background: 'var(--surface)', borderRadius: '24px 24px 0 0',
          padding: '16px 20px 28px',
        }}
      >
        {view === 'barcode' ? (
          <BarcodeView onBack={() => setView('main')} onClose={onClose} selectedMeal={selectedMeal} onAddFood={onAddFood} onAddCustomFood={onAddCustomFood} customFoods={customFoods} pendingDbFoods={pendingDbFoods} createReader={createReader} />
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{t('addFood.sheet.title')}</div>
              <button
                type="button" onClick={onClose} aria-label={t('addFood.sheet.close')}
                style={{ border: 'none', background: 'var(--surface-soft)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
              ><X size={18} /></button>
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 8 }}>
              {t('addFood.sheet.mealTitle')}
            </div>
            <MealChips mealOptions={mealOptions} selectedMeal={selectedMeal} onPickMeal={onPickMeal} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 18 }}>
              {options.map((opt) => {
                const Icon = opt.icon
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => (opt.id === 'barcode' ? setView('barcode') : onOption(opt.id))}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6,
                      padding: 14, borderRadius: 14, border: '1px solid var(--border-soft)',
                      background: 'var(--card-bg)', cursor: 'pointer', textAlign: 'start',
                    }}
                  >
                    <span style={{
                      width: 38, height: 38, borderRadius: '50%', background: 'var(--tint-green)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green)',
                    }}><Icon size={20} /></span>
                    <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{opt.label}</span>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>{opt.hint}</span>
                  </button>
                )
              })}
            </div>

            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginTop: 20, marginBottom: 8 }}>
              {t('addFood.recent.title')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {RECENT_FOODS.map((food) => (
                <div
                  key={food.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 4px', borderBottom: '1px solid var(--border-soft)' }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{food.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>{food.kcal} kcal / 100g</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { onAddFood(selectedMeal, food, 100); onClose() }}
                    style={{
                      width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'var(--green)',
                      color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
                    }}
                    aria-label={t('foodDetail.nav.addMeal')}
                  ><Plus size={20} /></button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
