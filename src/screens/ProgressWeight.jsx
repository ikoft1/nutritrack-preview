/**
 * ProgressWeight.jsx — goNutriTrack · Βάρος (sub-page)
 *
 * Ported from production src/pages/WeightPage.jsx: the 270° gauge
 * (progress toward the target, the expected-weight pin from the
 * weekly rate, the BMI), the trend chart with the target line,
 * add-entry with history and delete, the target-weight setting,
 * and the PDF export button. Adapted to the preview: the chart
 * is the shared SVG WeightLineChart (production loads Chart.js
 * from a CDN at runtime); the gauge is drawn inline as SVG with
 * the same geometry (270° arc, progress fill, expected pin);
 * the PDF button is presentational — the preview has no PDF
 * library (deps are only lucide-react, react, react-dom,
 * react-router-dom) and adding one was not approved, so it says
 * so instead of pretending to export. The share-progress canvas
 * from production is left out for the same reason. Number
 * inputs use the draft-string pattern (typing 105 stays 105;
 * rounding/clamping on blur). After a new entry, production
 * asks whether the goals should update to the new weight — the
 * preview asks the same and "Ναι" opens Στόχοι & Macros, where
 * the goals live. The schedule status (on track / ahead /
 * behind) compares the current weight with the expected weight
 * from the weekly rate.
 *
 * The gauge card is components/WeightGauge.jsx and the history
 * components/WeightHistory.jsx (two-tap delete: the shared
 * TwoTapDelete); the sub-page header and bottom nav are the
 * shared ProgressSubHeader and ProgressNav.
 *
 * Bottom nav: Αρχική · Πρόοδος · [+] · Gym · Σεφ — Πρόοδος active.
 */
import { useState } from 'react'
import { FileText } from 'lucide-react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import WeightLineChart from '../components/WeightLineChart'
import ProgressNav from '../components/ProgressNav'
import ProgressSubHeader from '../components/ProgressSubHeader'
import WeightGauge from '../components/WeightGauge'
import WeightHistory from '../components/WeightHistory'
import { langTag, fmtNum } from '../lib/progressFormat'

export default function ProgressWeight({
  weightLogs = [],
  onAddWeight,
  onDeleteWeight,
  targetWeight = 90,
  onSetTargetWeight,
  kgPerWeek = -0.5,
  heightCm = 175,
}) {
  const navigate = useNavTransition()
  const [draft, setDraft] = useState('')
  const [targetDraft, setTargetDraft] = useState('')
  const [targetOpen, setTargetOpen] = useState(false)
  const [targetSaved, setTargetSaved] = useState(false)
  const [pdfNote, setPdfNote] = useState(false)
  const [updatePrompt, setUpdatePrompt] = useState(null)

  const lang = langTag()

  const sorted = [...weightLogs].sort((a, b) => (a.date < b.date ? -1 : 1))
  const latest = sorted[sorted.length - 1]
  const current = latest ? latest.weight : null
  const reached = current != null && current <= targetWeight

  // Weekly progress: the change since the log ~7 days before the latest.
  const latestMs = latest ? new Date(`${latest.date}T00:00:00`).getTime() : 0
  const weekAgo = sorted.filter((l) => latestMs - new Date(`${l.date}T00:00:00`).getTime() <= 7 * 86400000 && l.date !== latest.date)
  const prevWeek = weekAgo.length ? weekAgo[weekAgo.length - 1] : null
  const weeklyChange = prevWeek && latest ? latest.weight - prevWeek.weight : null

  const draftNum = () => {
    const n = parseFloat((draft || '').replace(',', '.'))
    return Number.isNaN(n) ? null : n
  }
  const draftValid = draftNum() != null && draftNum() >= 40 && draftNum() <= 300

  const commitDraft = () => {
    const n = draftNum()
    if (n == null) { setDraft(''); return }
    const clamped = Math.min(300, Math.max(40, Math.round(n * 10) / 10))
    setDraft(String(clamped).replace('.', ','))
  }

  const submit = () => {
    if (!draftValid) return
    const w = Math.round(draftNum() * 10) / 10
    onAddWeight({ date: new Date().toISOString().slice(0, 10), weight: w })
    setDraft('')
    setUpdatePrompt(w)
  }

  const commitTarget = () => {
    const n = parseFloat((targetDraft || '').replace(',', '.'))
    if (Number.isNaN(n)) { setTargetDraft(''); return }
    const clamped = Math.min(200, Math.max(40, Math.round(n * 10) / 10))
    setTargetDraft(String(clamped).replace('.', ','))
  }

  const targetNum = () => {
    const n = parseFloat((targetDraft || '').replace(',', '.'))
    return Number.isNaN(n) ? null : n
  }

  const saveTarget = () => {
    const n = targetNum()
    if (n == null || n < 40 || n > 200) return
    onSetTargetWeight(Math.round(n * 10) / 10)
    setTargetSaved(true)
    setTargetOpen(false)
  }

  return (
    <div style={styles.screen}>
      <ProgressSubHeader title={t('progress.weight.title')} />

      {current != null && (
        <>
          <WeightGauge logs={sorted} targetWeight={targetWeight} kgPerWeek={kgPerWeek} heightCm={heightCm} lang={lang} />

          <section style={styles.card}>
            <div style={styles.cardTitle}>{t('progress.weight.weeklyProgress')}</div>
            {weeklyChange != null ? (
              <div style={styles.weeklyValue}>
                <span style={{ color: weeklyChange < 0 ? 'var(--green)' : weeklyChange > 0 ? 'var(--danger)' : 'var(--text)' }}>
                  {weeklyChange > 0 ? '+' : ''}{fmtNum(weeklyChange, lang)} kg
                </span>
                <span style={styles.weeklySub}>{t('progress.weight.change')}</span>
              </div>
            ) : (
              <div style={styles.weeklyPrompt}>{t('progress.weight.logPrompt')}</div>
            )}
          </section>

          <section style={styles.card}>
            <div style={styles.cardTitle}>{t('progress.weight.chartTitle')}</div>
            <WeightLineChart logs={sorted} targetWeight={targetWeight} lang={lang} height={190} />
            <div style={styles.legend}>
              <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: 'var(--green)' }} />{t('progress.weight.chartWeight')}</span>
              <span style={styles.legendItem}><span style={{ ...styles.legendDash }} />{t('progress.weight.chartTarget')}</span>
            </div>
          </section>
        </>
      )}

      <section style={styles.card}>
        <div style={styles.addRow}>
          <span style={styles.inputWrap}>
            <input
              type="text"
              inputMode="decimal"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitDraft}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.target.blur(); submit() } }}
              placeholder={t('progress.weight.weightPlaceholder')}
              aria-label={t('progress.weight.weight')}
              style={styles.input}
            />
            <span style={styles.inputUnit}>kg</span>
          </span>
          <button type="button" onClick={submit} disabled={!draftValid} style={{ ...styles.recordBtn, ...(draftValid ? null : styles.recordBtnDisabled) }}>{t('progress.weight.record')}</button>
        </div>
      </section>

      {updatePrompt != null && (
        <section style={styles.promptCard}>
          <div style={styles.promptText}>{t('progress.weight.updatePrompt', { kg: fmtNum(updatePrompt, lang) })}</div>
          <div style={styles.promptActions}>
            <button type="button" onClick={() => { setUpdatePrompt(null); navigate('/profile/goals-macros') }} style={styles.promptYes}>{t('progress.weight.updateYes')}</button>
            <button type="button" onClick={() => setUpdatePrompt(null)} style={styles.promptNo}>{t('progress.weight.updateNo')}</button>
          </div>
        </section>
      )}

      <section style={styles.card}>
        <div style={styles.targetRow}>
          <div>
            <div style={styles.cardTitle}>{t('progress.weight.targetWeight')}</div>
            <div style={styles.targetValue}>{fmtNum(targetWeight, lang)} kg</div>
            {targetSaved && <div style={styles.savedNote}>{t('progress.weight.goalSaved')}</div>}
          </div>
          <button type="button" onClick={() => { setTargetDraft(String(targetWeight).replace('.', ',')); setTargetSaved(false); setTargetOpen((o) => !o) }} style={styles.editBtn}>
            {reached ? t('progress.weight.setNewGoal') : t('progress.weight.editGoal')}
          </button>
        </div>
        {targetOpen && (
          <div style={styles.targetForm}>
            <label style={styles.targetLabel}>{t('progress.weight.goalLabel')}</label>
            <div style={styles.addRow}>
              <span style={styles.inputWrap}>
                <input
                  type="text"
                  inputMode="decimal"
                  value={targetDraft}
                  onChange={(e) => setTargetDraft(e.target.value)}
                  onBlur={commitTarget}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.target.blur(); saveTarget() } }}
                  aria-label={t('progress.weight.goalLabel')}
                  style={styles.input}
                />
                <span style={styles.inputUnit}>kg</span>
              </span>
              <button type="button" onClick={saveTarget} style={styles.saveBtn}>{t('progress.weight.saveGoal')}</button>
            </div>
            <button type="button" onClick={() => setTargetOpen(false)} style={styles.cancelBtn}>{t('progress.weight.cancel')}</button>
          </div>
        )}
      </section>

      <button type="button" onClick={() => setPdfNote((v) => !v)} style={styles.pdfBtn} aria-expanded={pdfNote}>
        <FileText size={18} /> {t('progress.weight.pdf')}
      </button>
      {pdfNote && <div style={styles.pdfNote}>{t('progress.weight.pdfSoon')}</div>}

      <WeightHistory logs={sorted} onDeleteWeight={onDeleteWeight} lang={lang} />

      <ProgressNav />
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430, margin: '0 auto', minHeight: '100vh',
    padding: '20px 20px 96px', boxSizing: 'border-box',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: 700, marginBottom: 10 },
  weeklyValue: { display: 'flex', alignItems: 'baseline', gap: 8, fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
  weeklySub: { fontSize: 12, fontWeight: 500, color: 'var(--text-soft)' },
  weeklyPrompt: { fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.5 },
  legend: { display: 'flex', gap: 16, justifyContent: 'center', marginTop: 6, fontSize: 12, color: 'var(--text-soft)' },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  legendDash: { width: 16, borderTop: '1.5px dashed var(--purple)' },
  addRow: { display: 'flex', gap: 10 },
  inputWrap: {
    flex: 1, display: 'flex', alignItems: 'center', gap: 6,
    border: '1px solid var(--border-soft)', borderRadius: 10, padding: '0 12px',
    background: 'var(--surface)',
  },
  input: {
    flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'none',
    fontSize: 16, padding: '11px 0', color: 'var(--text)', fontFamily: 'inherit',
  },
  inputUnit: { fontSize: 12, color: 'var(--text-faint)' },
  recordBtn: {
    minHeight: 46, borderRadius: 10, border: 'none', padding: '0 20px',
    background: 'var(--green)', color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer',
  },
  recordBtnDisabled: { opacity: 0.45, cursor: 'default' },
  saveBtn: {
    minHeight: 46, borderRadius: 10, border: 'none', padding: '0 20px',
    background: 'var(--green)', color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer',
  },
  promptCard: {
    background: 'var(--tint-amber)', border: '1px solid var(--border-soft)',
    borderRadius: 12, padding: '12px 14px',
  },
  promptText: { fontSize: 13.5, lineHeight: 1.5 },
  promptActions: { display: 'flex', gap: 10, marginTop: 10 },
  promptYes: {
    flex: 1, minHeight: 40, borderRadius: 10, border: 'none',
    background: 'var(--green)', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer',
  },
  promptNo: {
    flex: 1, minHeight: 40, borderRadius: 10, border: '1px solid var(--border-soft)',
    background: 'none', color: 'var(--text)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
  },
  targetRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  targetValue: { fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' },
  savedNote: { fontSize: 12, color: 'var(--green)', marginTop: 4 },
  editBtn: {
    background: 'var(--surface-soft)', border: '1px solid var(--border-soft)', borderRadius: 10,
    padding: '8px 14px', fontSize: 13, fontWeight: 600, color: 'var(--text)', cursor: 'pointer',
  },
  targetForm: { marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-faint)' },
  targetLabel: { display: 'block', fontSize: 12, color: 'var(--text-soft)', marginBottom: 6 },
  cancelBtn: {
    width: '100%', background: 'none', border: 'none', cursor: 'pointer',
    color: 'var(--text-soft)', fontSize: 13, fontWeight: 600, padding: '10px 0 0',
  },
  pdfBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    width: '100%', minHeight: 48, borderRadius: 12, cursor: 'pointer',
    background: 'var(--surface-soft)', border: '1px solid var(--border-soft)',
    color: 'var(--text)', fontSize: 15, fontWeight: 600,
  },
  pdfNote: {
    fontSize: 12.5, color: 'var(--text-soft)', lineHeight: 1.5, textAlign: 'center',
    background: 'var(--surface-soft)', borderRadius: 10, padding: '9px 12px',
  },
}
