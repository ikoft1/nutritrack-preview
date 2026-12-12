/**
 * VoiceModal.jsx — goNutriTrack · voice logging modal (Home Φωνή)
 *
 * Production pattern: dictation, then the parsed words fill the
 * search. Uses browser SpeechRecognition where available; where
 * unsupported it shows a plain message (no fake listening). The
 * matched foods are added to the chosen meal (default 100g each);
 * the amounts stay editable afterwards in the diary flow.
 *
 * Props: mealId, mealLabel, onAddFood(mealId, food, grams),
 * onClose.
 */
import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, X } from 'lucide-react'
import { t } from '../i18n'
import { FOODS } from '../data/foodsExample'
import { parseVoiceFoods } from '../lib/voiceFoods'

const LANG_MAP = { el: 'el-GR', en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', ar: 'ar-SA' }

function currentLang() {
  if (typeof window === 'undefined') return 'el'
  const l = new URLSearchParams(window.location.search).get('lang')
  return l && LANG_MAP[l] ? l : 'el'
}

export default function VoiceModal({ mealId, mealLabel, onAddFood, onClose }) {
  const supported =
    typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [matched, setMatched] = useState([])
  const recognitionRef = useRef(null)

  useEffect(() => {
    return () => {
      try { recognitionRef.current && recognitionRef.current.stop() } catch (e) { /* already stopped */ }
    }
  }, [])

  const startListening = () => {
    if (!supported || listening) return
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new Ctor()
    recognitionRef.current = rec
    rec.lang = LANG_MAP[currentLang()]
    rec.continuous = false
    rec.interimResults = false
    rec.onresult = (event) => {
      const text = event.results[0][0].transcript || ''
      setTranscript(text)
      setMatched(parseVoiceFoods(text, FOODS))
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    try {
      rec.start()
      setListening(true)
    } catch (e) {
      setListening(false)
    }
  }

  const stopListening = () => {
    try { recognitionRef.current && recognitionRef.current.stop() } catch (e) { /* already stopped */ }
    setListening(false)
  }

  return (
    <div
      onTouchStart={(e) => e.stopPropagation()}
      style={{
        position: 'fixed', inset: 0, zIndex: 50, display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: 20,
        background: 'rgba(0,0,0,0.45)',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 420, background: 'var(--surface)',
          borderRadius: 20, padding: '20px 20px 24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{t('addFood.voice.title')}</div>
          <button
            type="button" onClick={onClose} aria-label={t('addFood.sheet.close')}
            style={{ border: 'none', background: 'var(--surface-soft)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
          ><X size={18} /></button>
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>
          {mealLabel}
        </div>

        {!supported ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
            padding: '24px 12px', textAlign: 'center',
          }}>
            <span style={{
              width: 64, height: 64, borderRadius: '50%', background: 'var(--surface-soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)',
            }}><MicOff size={28} /></span>
            <div style={{ fontSize: 15, lineHeight: 1.5 }}>{t('addFood.voice.unsupported')}</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <button
              type="button"
              onClick={listening ? stopListening : startListening}
              aria-label={listening ? t('addFood.voice.stop') : t('addFood.voice.tapToSpeak')}
              style={{
                width: 76, height: 76, borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: listening ? 'var(--danger)' : 'var(--green)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            ><Mic size={32} /></button>
            <div style={{ marginTop: 14, fontSize: 15, fontWeight: 600, textAlign: 'center' }}>
              {listening ? t('addFood.voice.listening') : t('addFood.voice.tapToSpeak')}
            </div>

            {transcript && (
              <div style={{ marginTop: 18, width: '100%' }}>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>
                  {t('addFood.voice.heard', { text: transcript })}
                </div>
                {matched.length === 0 ? (
                  <div style={{ fontSize: 14, color: 'var(--danger-text)' }}>
                    {t('addFood.voice.noMatch')}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {matched.map((food) => (
                      <div
                        key={food.id}
                        style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 4px', borderBottom: '1px solid var(--border-soft)', fontSize: 15 }}
                      >
                        <span style={{ fontWeight: 600 }}>{food.name}</span>
                        <span style={{ color: 'var(--muted)' }}>{food.kcal} kcal / 100g</span>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                  <button
                    type="button" onClick={() => { setTranscript(''); setMatched([]) }}
                    style={{
                      flex: 1, padding: '12px 16px', borderRadius: 12, border: '1.5px solid var(--border-soft)',
                      background: 'var(--surface)', color: 'var(--text)', fontSize: 15, fontWeight: 700, cursor: 'pointer',
                    }}
                  >{t('addFood.voice.retry')}</button>
                  <button
                    type="button"
                    disabled={matched.length === 0}
                    onClick={() => { matched.forEach((f) => onAddFood(mealId, f, 100)); onClose() }}
                    style={{
                      flex: 1, padding: '12px 16px', borderRadius: 12, border: 'none',
                      background: matched.length === 0 ? 'var(--surface-soft)' : 'var(--green)',
                      color: matched.length === 0 ? 'var(--muted)' : '#fff',
                      fontSize: 15, fontWeight: 700, cursor: matched.length === 0 ? 'default' : 'pointer',
                    }}
                  >{t('addFood.voice.add')}</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
