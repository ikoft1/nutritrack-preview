/**
 * WaterSheet.jsx — goNutriTrack · quick water add sheet
 *
 * Opened ONLY from the [+] quick menu («Προσθήκη νερού»). Three
 * preset amounts (200 / 250 / 500 ml) add immediately and close;
 * a custom amount (ml) adds on tap. Writes to the day's water
 * total in App state — the same total the Home water row shows.
 * Same overlay pattern as the add sheet (swipe-safe, X/backdrop
 * close). Preset amounts are metric bottle sizes by design; the
 * today line converts to the user's units (ml / fl oz).
 *
 * Props: waterMl, waterTargetMl, units, onAdd(ml), onClose.
 */
import { useState } from 'react'
import { X, Droplets, Plus } from 'lucide-react'
import { t } from '../i18n'
import { formatWaterValue, formatWaterUnit } from '../lib/units'

const PRESETS_ML = [200, 250, 500]

export default function WaterSheet({ waterMl = 0, waterTargetMl = 3500, units = 'metric', onAdd, onClose }) {
  const [draft, setDraft] = useState('')
  const customNum = parseInt((draft || '').replace(',', '.'), 10)
  const customValid = Number.isFinite(customNum) && customNum >= 1 && customNum <= 2000

  const addCustom = () => {
    if (!customValid) return
    onAdd && onAdd(customNum)
  }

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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{t('quickMenu.addWater')}</div>
          <button
            type="button" onClick={onClose} aria-label={t('quickMenu.close')}
            style={{ border: 'none', background: 'var(--surface-soft)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
          ><X size={18} /></button>
        </div>
        <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 14 }}>
          {t('quickMenu.water.today', {
            current: formatWaterValue(waterMl, units),
            target: formatWaterValue(waterTargetMl, units),
            unit: formatWaterUnit(units),
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {PRESETS_ML.map((ml) => (
            <button
              key={ml}
              type="button"
              onClick={() => onAdd && onAdd(ml)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                padding: '14px 6px 12px', borderRadius: 14,
                border: '1px solid var(--border-soft)',
                background: 'var(--tint-blue)', cursor: 'pointer',
                color: 'var(--text)', font: 'inherit',
              }}
            >
              <span style={{
                width: 40, height: 40, borderRadius: '50%', background: 'var(--macro-fat)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tile-icon)', flexShrink: 0,
              }}><Droplets size={20} /></span>
              <span style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.25, textAlign: 'center' }}>{ml} ml</span>
            </button>
          ))}
        </div>

        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', margin: '18px 0 8px' }}>
          {t('quickMenu.water.custom')}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            inputMode="decimal"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addCustom() }}
            placeholder="250"
            aria-label={t('quickMenu.water.custom')}
            style={{
              flex: 1, minWidth: 0, padding: '12px 14px', borderRadius: 12, fontSize: 16,
              border: '1.5px solid var(--border-soft)', background: 'var(--surface)', color: 'var(--text)',
              outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
            }}
          />
          <span style={{ alignSelf: 'center', fontSize: 14, color: 'var(--muted)', flexShrink: 0 }}>ml</span>
          <button
            type="button" onClick={addCustom} disabled={!customValid}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '12px 16px', borderRadius: 12, border: 'none',
              background: customValid ? 'var(--macro-fat)' : 'var(--border-soft)',
              color: customValid ? 'var(--tile-icon)' : '#fff', fontSize: 15, fontWeight: 700, cursor: customValid ? 'pointer' : 'default', flexShrink: 0,
            }}
          ><Plus size={16} /> {t('quickMenu.water.add')}</button>
        </div>
      </div>
    </div>
  )
}
