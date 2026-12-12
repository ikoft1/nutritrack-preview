/**
 * BarcodeScanner.jsx — goNutriTrack · live barcode camera scanner
 *
 * Opens the rear camera (facingMode 'environment') and decodes
 * barcodes from the video stream with @zxing/library
 * (BrowserMultiFormatReader, 1D formats only: EAN-13/8, UPC-A/E,
 * Code 128/39). iPhone Safari has no built-in BarcodeDetector,
 * so the library is what makes this work on his phone.
 *
 * On a successful decode the stream stops at once and onCode gets
 * the raw code string; the parent runs the food lookup. The
 * stream also stops when the component unmounts (sheet closed,
 * view switched back, scan cancelled) — reader.reset() stops all
 * tracks. Permission denied / no camera / no camera API each get
 * a plain message; the manual code entry stays available below
 * the scanner in the sheet.
 *
 * Props: onCode(code), onClose(), createReader (optional factory,
 * default builds the real zxing reader — tests inject a mock).
 */
import { useEffect, useRef, useState } from 'react'
import { t } from '../i18n'

// Lazily imported: the decoder is ~1 MB and only the camera flow
// needs it, so it stays out of the main bundle until the scanner
// opens (vite splits the dynamic import into its own chunk).
async function defaultCreateReader() {
  const { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } = await import('@zxing/library')
  const hints = new Map([[DecodeHintType.POSSIBLE_FORMATS, [
    BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A,
    BarcodeFormat.UPC_E, BarcodeFormat.CODE_128, BarcodeFormat.CODE_39,
  ]]])
  return new BrowserMultiFormatReader(hints)
}

function classifyError(e) {
  const name = e && e.name
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied'
  return 'noCamera'
}

export default function BarcodeScanner({ onCode, onClose, createReader }) {
  const videoRef = useRef(null)
  const [status, setStatus] = useState('opening') // opening | scanning | denied | noCamera | unsupported
  const doneRef = useRef(false)

  useEffect(() => {
    let cancelled = false
    let reader = null
    const mediaDevices = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined
    const hasCameraApi = !!(mediaDevices && typeof mediaDevices.getUserMedia === 'function')
    // An injected factory (tests) stands in for the whole camera
    // stack, so it skips the support check; the real factory
    // always goes through getUserMedia below.
    if (!hasCameraApi && !createReader) {
      setStatus('unsupported')
      return undefined
    }
    const onResult = (result) => {
      if (cancelled || doneRef.current || !result) return
      doneRef.current = true
      try { reader.reset() } catch (e) { /* already stopped */ }
      onCode(result.getText())
    }
    const start = async () => {
      reader = createReader ? createReader() : await defaultCreateReader()
      if (cancelled) {
        // Unmounted while the decoder chunk was loading: stop it.
        try { reader.reset() } catch (e) { /* already stopped */ }
        return
      }
      try {
        await reader.decodeFromConstraints(
          { video: { facingMode: 'environment' } },
          videoRef.current,
          onResult
        )
      } catch (e) {
        if (cancelled) return
        // No rear camera (or the browser cannot honour facingMode):
        // retry with any camera instead of giving up.
        if (e && e.name === 'OverconstrainedError') {
          try {
            await reader.decodeFromConstraints({ video: true }, videoRef.current, onResult)
          } catch (e2) {
            if (!cancelled) setStatus(classifyError(e2))
            return
          }
        } else {
          setStatus(classifyError(e))
          return
        }
      }
      if (!cancelled) setStatus('scanning')
    }
    start()
    return () => {
      cancelled = true
      if (reader) { try { reader.reset() } catch (e) { /* already stopped */ } }
    }
    // Runs once on mount: the reader owns the camera for its lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const errored = status === 'denied' || status === 'noCamera' || status === 'unsupported'

  return (
    <div>
      <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: '#000', aspectRatio: '4 / 3' }}>
        <video
          ref={videoRef}
          playsInline muted autoPlay
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {status === 'scanning' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <div style={{ position: 'relative', width: '78%', aspectRatio: '2.4', border: '2px solid rgba(255,255,255,0.9)', borderRadius: 12, overflow: 'hidden' }}>
              <div className="barcode-scanline" />
            </div>
          </div>
        )}
        {status === 'opening' && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, background: 'rgba(0,0,0,0.45)' }}>
            {t('addFood.barcode.opening')}
          </div>
        )}
        {errored && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, background: 'var(--card-bg)', color: 'var(--text)', fontSize: 14, lineHeight: 1.5, textAlign: 'center' }}>
            {status === 'denied' && t('addFood.barcode.denied')}
            {status === 'noCamera' && t('addFood.barcode.noCamera')}
            {status === 'unsupported' && t('addFood.barcode.unsupported')}
          </div>
        )}
      </div>

      <div style={{ marginTop: 8, fontSize: 13, color: 'var(--muted)', lineHeight: 1.45, textAlign: 'center' }}>
        {status === 'opening' && t('addFood.barcode.opening')}
        {status === 'scanning' && t('addFood.barcode.scanning')}
        {status === 'denied' && t('addFood.barcode.denied')}
        {status === 'noCamera' && t('addFood.barcode.noCamera')}
        {status === 'unsupported' && t('addFood.barcode.unsupported')}
      </div>

      <button
        type="button" onClick={onClose}
        style={{
          width: '100%', marginTop: 10, padding: '12px 16px', borderRadius: 12,
          border: '1.5px solid var(--border-soft)', background: 'var(--surface)',
          color: 'var(--text)', fontSize: 15, fontWeight: 600, cursor: 'pointer',
        }}
      >{t('addFood.barcode.closeCamera')}</button>
    </div>
  )
}
