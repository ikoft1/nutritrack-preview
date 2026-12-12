/**
 * WeightSheet.jsx — goNutriTrack · quick weight add sheet
 *
 * Opened ONLY from the [+] quick menu («Προσθήκη βάρους»). The
 * + is a quick action: after adding, the user is back on the
 * page they were on — so this sheet does NOT navigate anywhere.
 * One weight input (kg), Save writes the entry to the App-level
 * weight log (the same store the Weight page reads) and closes.
 * Same overlay pattern as the water sheet (swipe-safe, X/backdrop
 * close). Same input rules as the Weight page add-entry form:
 * draft string while typing, Greek comma decimals, valid
 * 30–300 kg, round to 1 decimal + clamp on blur, Save disabled
 * unless valid. The entry is stamped with today's date, exactly
 * like the Weight page submit.
 *
 * Props: currentWeightKg (latest log entry, or null), onSave(entry), onClose.
 * Entry shape: { date: 'YYYY-MM-DD', weight: number }.
 */
import { useState } from 'react'
import { X, Scale } from 'lucide-react'
import { t } from '../i18n'

const fmtKg = (w) => String(Number(w).toFixed(1)).replace('.', ',')

export default function WeightSheet({ currentWeightKg = null, onSave, onClose }) {
  const [draft, setDraft] = useState('')
  const [focused, setFocused] = useState(false)
  const draftNum = () => {
    const n = parseFloat((draft || '').replace(',', '.'))
    return Number.isNaN(n) ? null : n
  }
  const draftValid = draftNum() != null && draftNum() >= 30 && draftNum() <= 300

  const commitDraft = () => {
    const n = draftNum()
    if (n == null) { setDraft(''); return }
    const clamped = Math.min(300, Math.max(30, Math.round(n * 10) / 10))
    setDraft(String(clamped).replace('.', ','))
  }

  const save = () => {
    if (!draftValid) return
    const w = Math.round(draftNum() * 10) / 10
    onSave && onSave({ date: new Date().toISOString().slice(0, 10), weight: w })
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 36, height: 36, borderRadius: '50%', background: 'var(--teal)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tile-icon)', flexShrink: 0,
            }}><Scale size={18} /></span>
            <div style={{ fontSize: 17, fontWeight: 700 }}>{t('quickMenu.addWeight')}</div>
          </div>
          <button
            type="button" onClick={onClose} aria-label={t('quickMenu.close')}
            style={{ border: 'none', background: 'var(--surface-soft)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
          ><X size={18} /></button>
        </div>
        {currentWeightKg != null ? (
          <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 14 }}>
            {t('quickMenu.weight.last', { weight: fmtKg(currentWeightKg) })}
          </div>
        ) : null}

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            inputMode="decimal"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => { setFocused(false); commitDraft() }}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => { if (e.key === 'Enter') save() }}
            placeholder={t('quickMenu.weight.placeholder')}
            aria-label={t('quickMenu.addWeight')}
            style={{
              flex: 1, minWidth: 0, padding: '12px 14px', borderRadius: 12, fontSize: 16,
              border: focused ? '1.5px solid var(--macro-protein)' : '1.5px solid var(--border-soft)',
              background: 'var(--surface)', color: 'var(--text)',
              outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
            }}
          />
          <span style={{ alignSelf: 'center', fontSize: 14, color: 'var(--muted)', flexShrink: 0 }}>kg</span>
          <button
            type="button" onClick={save} disabled={!draftValid}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '12px 16px', borderRadius: 12, border: 'none',
              background: draftValid ? 'var(--teal)' : 'var(--border-soft)',
              color: draftValid ? 'var(--tile-icon)' : '#fff', fontSize: 15, fontWeight: 700, cursor: draftValid ? 'pointer' : 'default', flexShrink: 0,
            }}
          >{t('quickMenu.weight.save')}</button>
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 10 }}>
          {t('quickMenu.weight.range')}
        </div>
      </div>
    </div>
  )
}
