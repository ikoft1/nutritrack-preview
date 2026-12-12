/**
 * WeightHistory.jsx — goNutriTrack · the Weight page's history
 *
 * Production's history (WeightPage.jsx): a header row — "Ιστορικό"
 * with Share and PDF buttons — and below it the bordered list:
 * Ημερομηνία / Βάρος / Αλλαγή, newest first, each row with the
 * change vs the previous weighing as a coloured pill and a
 * single-tap delete, as in production. Share draws the same
 * progress card production shares (a 600×320 canvas) and uses
 * navigator.share with a download fallback; PDF stays
 * presentational — the preview has no PDF library, so the button
 * says so instead of pretending to export.
 */
import { useState } from 'react'
import { Share2, FileText, Trash2 } from 'lucide-react'
import { t } from '../i18n'
import { fmtDate, fmtNum } from '../lib/progressFormat'

export default function WeightHistory({ logs = [], onDeleteWeight, startWeight, currentWeight, totalChange, targetWeight, lang }) {
  const [pdfNote, setPdfNote] = useState(false)

  const shareProgress = async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 600
    canvas.height = 320
    const ctx = canvas.getContext('2d')
    ctx.beginPath()
    ctx.fillStyle = '#1a1a2e'
    ctx.roundRect(0, 0, 600, 320, 20)
    ctx.fill()
    ctx.fillStyle = '#1D9E75'
    ctx.fillRect(0, 0, 600, 6)
    ctx.font = 'bold 22px system-ui'
    ctx.fillStyle = '#ffffff'
    ctx.fillText('goNutriTrack', 30, 52)
    ctx.font = '14px system-ui'
    ctx.fillStyle = '#aaaaaa'
    ctx.fillText(t('progress.weight.shareTitle'), 30, 80)
    const stats = [
      { label: t('progress.weight.shareStart'), value: startWeight != null ? `${fmtNum(startWeight, lang)} kg` : '—' },
      { label: t('progress.weight.shareNow'), value: currentWeight != null ? `${fmtNum(currentWeight, lang)} kg` : '—' },
      { label: t('progress.weight.shareLoss'), value: totalChange != null ? `${totalChange > 0 ? '-' : '+'}${fmtNum(Math.abs(totalChange), lang)} kg` : '—' },
      { label: t('progress.weight.shareTarget'), value: targetWeight != null ? `${fmtNum(targetWeight, lang)} kg` : '—' },
    ]
    stats.forEach((s, i) => {
      const x = 30 + i * 140
      ctx.beginPath()
      ctx.fillStyle = '#2a2a3e'
      ctx.roundRect(x, 110, 125, 90, 12)
      ctx.fill()
      ctx.font = 'bold 26px system-ui'
      ctx.fillStyle = i === 2 && totalChange > 0 ? '#1D9E75' : '#ffffff'
      ctx.textAlign = 'center'
      ctx.fillText(s.value, x + 62, 155)
      ctx.font = '12px system-ui'
      ctx.fillStyle = '#888888'
      ctx.fillText(s.label, x + 62, 178)
      ctx.textAlign = 'left'
    })
    ctx.font = '11px system-ui'
    ctx.fillStyle = '#555555'
    ctx.fillText('gonutritrack.com', 30, 290)
    ctx.textAlign = 'right'
    ctx.fillText(new Date().toLocaleDateString(), 570, 290)
    ctx.textAlign = 'left'
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'))
    const file = new File([blob], 'gonutritrack-progress.png', { type: 'image/png' })
    if (navigator.share && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'goNutriTrack Progress' })
    } else {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'gonutritrack-progress.png'
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const rows = [...logs].reverse()
  return (
    <section>
      <div style={styles.head}>
        <span style={styles.headTitle}>{t('progress.weight.history')}</span>
        <div style={styles.headBtns}>
          {(currentWeight != null || startWeight != null) && (
            <button type="button" onClick={shareProgress} style={{ ...styles.headBtn, color: 'var(--purple)' }}>
              <Share2 size={13} /> {t('progress.weight.share')}
            </button>
          )}
          <button type="button" onClick={() => setPdfNote((v) => !v)} aria-expanded={pdfNote} style={{ ...styles.headBtn, color: 'var(--text-soft)' }}>
            <FileText size={13} /> {t('progress.weight.pdf')}
          </button>
        </div>
      </div>
      {pdfNote && <div style={styles.pdfNote}>{t('progress.weight.pdfSoon')}</div>}
      <div style={styles.list}>
        <div style={styles.listHead}>
          <span>{t('progress.weight.date')}</span>
          <span style={{ textAlign: 'center' }}>{t('progress.weight.weight')}</span>
          <span style={{ textAlign: 'end' }}>{t('progress.weight.change')}</span>
        </div>
        {rows.map((log, idx) => {
          const prev = rows[idx + 1]
          const delta = prev ? parseFloat((log.weight - prev.weight).toFixed(1)) : null
          return (
            <div key={log.date} style={styles.row}>
              <span style={styles.date}>{fmtDate(log.date, lang)}</span>
              <span style={styles.weight}>{fmtNum(log.weight, lang)} kg</span>
              <span style={styles.changeCell}>
                {delta !== null && (
                  <span style={{
                    ...styles.delta,
                    background: delta > 0 ? 'var(--delta-gain-bg)' : delta < 0 ? 'var(--green-light)' : 'var(--surface-soft)',
                    color: delta > 0 ? 'var(--delta-gain-text)' : delta < 0 ? 'var(--gauge-deep)' : 'var(--text-soft)',
                  }}>
                    {delta > 0 ? '+' : ''}{fmtNum(delta, lang)} kg
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteWeight(log.date)}
                  aria-label={t('progress.weight.delete')}
                  style={styles.deleteBtn}
                >
                  <Trash2 size={14} />
                </button>
              </span>
            </div>
          )
        })}
        {rows.length === 0 && <div style={styles.empty}>{t('progress.weight.noLogs')}</div>}
      </div>
    </section>
  )
}

const styles = {
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headTitle: { fontWeight: 500, fontSize: 14 },
  headBtns: { display: 'flex', gap: 6 },
  headBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 5,
    background: 'none', border: '1px solid var(--border)', borderRadius: 8,
    padding: '5px 10px', fontSize: 12, cursor: 'pointer',
  },
  pdfNote: {
    fontSize: 12.5, color: 'var(--text-soft)', lineHeight: 1.5, textAlign: 'center',
    background: 'var(--surface-soft)', borderRadius: 10, padding: '9px 12px', marginBottom: 8,
  },
  list: { border: '1px solid var(--border-soft)', borderRadius: 12, overflow: 'hidden' },
  listHead: {
    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '8px 13px',
    background: 'var(--surface-soft)', fontSize: 12, fontWeight: 500,
  },
  row: {
    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', padding: '8px 13px',
    borderTop: '1px solid var(--border-faint)', fontSize: 13, background: 'var(--card-bg)',
  },
  date: { color: 'var(--text-soft)' },
  weight: { textAlign: 'center', fontWeight: 500, fontVariantNumeric: 'tabular-nums' },
  changeCell: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  delta: { fontSize: 11, padding: '2px 6px', borderRadius: 4, fontVariantNumeric: 'tabular-nums' },
  deleteBtn: {
    background: 'none', border: 'none', color: 'var(--text-faint)',
    cursor: 'pointer', padding: '0 2px', lineHeight: 1, display: 'inline-flex',
  },
  empty: { padding: 20, textAlign: 'center', color: 'var(--text-faint)', fontSize: 13, background: 'var(--card-bg)' },
}
