/**
 * ProgressWeight.jsx — goNutriTrack · Βάρος (sub-page)
 *
 * Production's WeightPage (src/pages/WeightPage.jsx), same
 * sections in the same order: the 270° gauge (bare, no card),
 * the current / program / target status card, the 3-column meta
 * grid (start · total loss · target), the goal banner with the
 * weeks estimate, the weekly progress section, the goal form,
 * the add-entry row, the trend chart with the target line, and
 * the history with Share + PDF. The PDF button is presentational
 * — the preview has no PDF library (deps are only lucide-react,
 * react, react-dom, react-router-dom) and adding one was not
 * approved, so it says so instead of pretending to export.
 *
 * Values are the preview's example data (frozen December 2026):
 * the start weight is the first weighing, the expected weight
 * comes from the weekly rate since the goal was set, and the
 * weekly section is computed against the example "today" —
 * production computes all of these from the live profile and
 * the real today; the real values arrive when the preview
 * connects to Supabase. The formulas are production's
 * (src/lib/weightProgress.js). Number inputs use the draft-string
 * pattern (typing 105 stays 105; rounding/clamping on blur).
 * After a new entry, production asks whether the goals should
 * update to the new weight — the preview asks the same and "Ναι"
 * opens Στόχοι & Macros, where the goals live.
 *
 * The gauge is components/WeightGauge.jsx, the status card,
 * meta grid, goal banner and weekly section are their own small
 * components, the history is components/WeightHistory.jsx; the
 * sub-page header and bottom nav are the shared ProgressSubHeader
 * and ProgressNav.
 *
 * Bottom nav: Σήμερα · Πρόοδος · [+] · Gym · Σεφ — Πρόοδος active.
 */
import { useState, useEffect, useRef } from 'react'
import { Calendar, Save, TrendingUp } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import WeightLineChart from '../components/WeightLineChart'
import ProgressNav from '../components/ProgressNav'
import ProgressSubHeader from '../components/ProgressSubHeader'
import WeightGauge from '../components/WeightGauge'
import WeightStatusCard from '../components/WeightStatusCard'
import WeightMetaGrid from '../components/WeightMetaGrid'
import WeightGoalBanner from '../components/WeightGoalBanner'
import WeightWeekly from '../components/WeightWeekly'
import WeightHistory from '../components/WeightHistory'
import { clampExpected, expectedWeight, progressStatus, weeklyProgress, weeksToGoal } from '../lib/weightProgress'
import { langTag, fmtNum } from '../lib/progressFormat'

export default function ProgressWeight({
  weightLogs = [],
  onAddWeight,
  onDeleteWeight,
  targetWeight = 90,
  onSetTargetWeight,
  kgPerWeek = -0.5,
  heightCm = 175,
  goalStartDate,
  exampleToday,
  onOpenQuickMenu,
}) {
  const navigate = useNavTransition()
  const location = useLocation()
  const [draft, setDraft] = useState('')
  // Add-entry focus: the [+] quick menu's «Προσθήκη βάρους»
  // navigates here with { state: { focusAdd: true } } — the
  // entry form is scrolled into view and its input focused, so
  // the flow ends IN the form, not just on the page. Runs on
  // every navigation while on the page (location.key), so it
  // also fires when the menu is tapped while already here.
  const addEntryRef = useRef(null)
  useEffect(() => {
    if (!(location.state && location.state.focusAdd)) return
    const card = addEntryRef.current
    if (!card) return
    if (typeof card.scrollIntoView === 'function') {
      try { card.scrollIntoView({ behavior: 'smooth', block: 'center' }) } catch (e) { /* jsdom / old browsers */ }
    }
    const input = card.querySelector('input')
    if (input) input.focus()
  }, [location.key])
  const [targetDraft, setTargetDraft] = useState('')
  const [targetOpen, setTargetOpen] = useState(false)
  const [targetSaved, setTargetSaved] = useState(false)
  const [updatePrompt, setUpdatePrompt] = useState(null)
  // Focus highlight — the app's pattern (WHR, Measurements,
  // GoalsMacros, PersonalInfo): the focused field's wrapper
  // border turns green. The weight inputs had no focus state
  // at all (outline: none on the input, static border on the
  // wrap), so tapping the field showed nothing.
  const [focusedField, setFocusedField] = useState(null)

  const lang = langTag()

  const sorted = [...weightLogs].sort((a, b) => (a.date < b.date ? -1 : 1))
  const latest = sorted[sorted.length - 1]
  const first = sorted[0]
  const current = latest ? latest.weight : null
  const start = first ? first.weight : null
  const goalStart = goalStartDate || (first ? first.date : null)
  const today = exampleToday || (latest ? latest.date : null)
  const bmi = current != null && heightCm ? current / ((heightCm / 100) ** 2) : null
  const rawExpected = expectedWeight(start, kgPerWeek, goalStart, today)
  const expected = clampExpected(rawExpected, targetWeight, kgPerWeek)
  // Production shows the program only once it has moved off the start.
  const showExpected = expected != null && start != null && Math.abs(expected - start) > 0.1
  const status = progressStatus(current, expected, start, kgPerWeek)
  const weeks = weeksToGoal(current, targetWeight, kgPerWeek)
  const kgToGo = current != null && targetWeight != null ? Math.abs(current - targetWeight).toFixed(1) : null
  const totalChange = start != null && current != null ? parseFloat((start - current).toFixed(1)) : null
  const reached = current != null && targetWeight != null && Math.abs(current - targetWeight) < 0.5
  const week = weeklyProgress(sorted, kgPerWeek, today, lang)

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

  const submit = () => {
    if (!draftValid) return
    const w = Math.round(draftNum() * 10) / 10
    onAddWeight({ date: new Date().toISOString().slice(0, 10), weight: w })
    setDraft('')
    // Production asks only when the weight moved by 1 kg or more.
    if (current != null && Math.abs(w - current) >= 1) setUpdatePrompt(w)
  }

  const commitTarget = () => {
    const n = parseFloat((targetDraft || '').replace(',', '.'))
    if (Number.isNaN(n)) { setTargetDraft(''); return }
    const clamped = Math.min(300, Math.max(30, Math.round(n * 10) / 10))
    setTargetDraft(String(clamped).replace('.', ','))
  }

  const targetNum = () => {
    const n = parseFloat((targetDraft || '').replace(',', '.'))
    return Number.isNaN(n) ? null : n
  }

  const saveTarget = () => {
    const n = targetNum()
    if (n == null || n < 30 || n > 300) return
    onSetTargetWeight(Math.round(n * 10) / 10)
    setTargetSaved(true)
    setTargetOpen(false)
  }

  const goalWeeksPreview = targetNum() != null && current != null
    ? weeksToGoal(current, targetNum(), kgPerWeek)
    : null

  return (
    <div style={styles.screen}>
      <ProgressSubHeader title={t('progress.weight.title')} />

      {current != null && (
        <WeightGauge current={current} start={start} target={targetWeight} expected={expected} bmi={bmi} lang={lang} />
      )}

      {updatePrompt != null && (
        <section style={styles.promptCard}>
          <div style={styles.promptText}>{t('progress.weight.updatePrompt', { kg: fmtNum(updatePrompt, lang) })}</div>
          <div style={styles.promptActions}>
            <button type="button" onClick={() => { setUpdatePrompt(null); navigate('/profile/goals-macros') }} style={styles.promptYes}>{t('progress.weight.updateYes')}</button>
            <button type="button" onClick={() => setUpdatePrompt(null)} style={styles.promptNo}>{t('progress.weight.updateNo')}</button>
          </div>
        </section>
      )}

      <WeightStatusCard current={current} expected={showExpected ? expected : null} target={targetWeight} status={status} lang={lang} />

      <WeightMetaGrid start={start} totalChange={totalChange} target={targetWeight} lang={lang} />

      {targetWeight != null && !targetOpen && (
        <WeightGoalBanner
          targetWeight={targetWeight}
          kgToGo={kgToGo != null ? parseFloat(kgToGo) : null}
          weeks={weeks}
          onEdit={() => { setTargetDraft(String(targetWeight).replace('.', ',')); setTargetSaved(false); setTargetOpen(true) }}
          goalReached={reached}
          onNewGoal={() => { setTargetDraft(String(targetWeight).replace('.', ',')); setTargetSaved(false); setTargetOpen(true) }}
          lang={lang}
        />
      )}

      {kgPerWeek !== 0 && <WeightWeekly week={week} lang={lang} />}

      {(targetOpen || targetWeight == null) && kgPerWeek !== 0 && (
        <section style={styles.card}>
          <div style={styles.goalTitle}>{t('progress.weight.goalTitle')}</div>
          <label style={styles.targetLabel}>{t('progress.weight.goalLabel')}</label>
          <span style={{ ...styles.inputWrap, ...(focusedField === 'target' ? styles.inputWrapFocused : null) }}>
            <input
              type="text"
              inputMode="decimal"
              value={targetDraft}
              onChange={(e) => setTargetDraft(e.target.value)}
              onFocus={() => setFocusedField('target')}
              onBlur={() => { commitTarget(); setFocusedField(null) }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.target.blur(); saveTarget() } }}
              placeholder="75"
              aria-label={t('progress.weight.goalLabel')}
              style={styles.input}
            />
            <span style={styles.inputUnit}>kg</span>
          </span>
          {goalWeeksPreview != null && (
            <div style={styles.weeksPreview}>
              <Calendar size={12} /> {t('progress.weight.weeksToGoal', { n: goalWeeksPreview })}
              {' '}({kgPerWeek > 0 ? '+' : ''}{fmtNum(kgPerWeek, lang)} kg/{t('progress.weight.perWeek')})
            </div>
          )}
          <div style={styles.goalActions}>
            {targetOpen && (
              <button type="button" onClick={() => setTargetOpen(false)} style={styles.cancelBtn}>{t('progress.weight.cancel')}</button>
            )}
            <button type="button" onClick={saveTarget} disabled={targetNum() == null} style={{ ...styles.saveBtn, ...(targetNum() == null ? styles.saveBtnDisabled : null) }}>
              <Save size={15} /> {t('progress.weight.saveGoal')}
            </button>
          </div>
        </section>
      )}

      {targetSaved && !targetOpen && (
        <div style={styles.savedNote}>{t('progress.weight.goalSaved')}</div>
      )}

      <section style={styles.card} ref={addEntryRef}>
        <div style={styles.addRow}>
          <span style={{ ...styles.inputWrap, ...(focusedField === 'weight' ? styles.inputWrapFocused : null) }}>
            <input
              type="text"
              inputMode="decimal"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={() => setFocusedField('weight')}
              onBlur={() => { commitDraft(); setFocusedField(null) }}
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

      {sorted.length >= 2 && (
        <section style={styles.chartCard}>
          <div style={styles.chartTitle}>
            <TrendingUp size={13} /> {t('progress.weight.chartTitle')}
          </div>
          <div style={styles.legend}>
            <span style={styles.legendItem}><span style={{ ...styles.legendSwatch, background: 'var(--purple)' }} />{t('progress.weight.chartWeight')}</span>
            <span style={styles.legendItem}><span style={{ ...styles.legendDash, background: 'var(--green)' }} />{t('progress.weight.chartTarget')}</span>
          </div>
          <WeightLineChart logs={sorted} targetWeight={targetWeight} lang={lang} height={200} />
        </section>
      )}

      <WeightHistory
        logs={sorted}
        onDeleteWeight={onDeleteWeight}
        startWeight={start}
        currentWeight={current}
        totalChange={totalChange}
        targetWeight={targetWeight}
        lang={lang}
      />

      <ProgressNav onFab={onOpenQuickMenu} />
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
  chartCard: {
    border: '1px solid var(--border-soft)', borderRadius: 14,
    padding: '14px 12px', background: 'var(--card-bg)',
  },
  chartTitle: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: 12, fontWeight: 500, color: 'var(--text-soft)', marginBottom: 8,
  },
  legend: { display: 'flex', gap: 12, marginBottom: 8, fontSize: 11, color: 'var(--text-soft)' },
  legendItem: { display: 'flex', alignItems: 'center', gap: 4 },
  legendSwatch: { width: 10, height: 3, borderRadius: 2, display: 'inline-block' },
  legendDash: { width: 10, height: 2, display: 'inline-block' },
  goalTitle: { fontSize: 13, fontWeight: 500, marginBottom: 10 },
  targetLabel: { display: 'block', fontSize: 11, color: 'var(--text-soft)', marginBottom: 3 },
  weeksPreview: {
    display: 'flex', alignItems: 'center', gap: 5,
    fontSize: 12, color: 'var(--green)', marginTop: 8, padding: '8px 10px',
    background: 'var(--green-light)', borderRadius: 8,
  },
  goalActions: { display: 'flex', gap: 8, marginTop: 10 },
  cancelBtn: {
    flex: 1, minHeight: 40, borderRadius: 10, border: '1px solid var(--border-soft)',
    background: 'none', color: 'var(--text)', fontSize: 13, cursor: 'pointer',
  },
  saveBtn: {
    flex: 1, minHeight: 40, borderRadius: 10, border: 'none',
    background: 'var(--green)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  saveBtnDisabled: { opacity: 0.45, cursor: 'default' },
  savedNote: { textAlign: 'center', color: 'var(--green)', fontSize: 12, marginTop: 8 },
  addRow: { display: 'flex', gap: 10 },
  inputWrap: {
    flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6,
    border: '1px solid var(--border-soft)', borderRadius: 10, padding: '0 12px',
    background: 'var(--surface)',
  },
  // Focused field — green border, the app's pattern. minWidth: 0
  // on the wrap is load-bearing: without it the wrap's automatic
  // minimum (the text input's default ~20-char width) made the
  // add-entry row wider than its card, so the «Καταχώρηση»
  // button stuck out 86px past the card's right edge at 390px
  // (and past the viewport). With minWidth: 0 the wrap shrinks
  // and the whole row fits inside the card at 360/390px.
  inputWrapFocused: { borderColor: 'var(--green)' },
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
}
