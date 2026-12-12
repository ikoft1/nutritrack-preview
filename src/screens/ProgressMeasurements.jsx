/**
 * ProgressMeasurements.jsx — goNutriTrack · Μετρήσεις (sub-page)
 *
 * Ported from production src/pages/MeasurementsPage.jsx: waist and
 * hips are the primary fields, the WHR box shows the ratio with its
 * WHO risk zone and links to the WHR calculator, entries are added
 * and deleted, and the history shows the waist delta against the
 * previous entry. Adapted to the preview: the chart is a small
 * inline SVG with two lines (waist green, hips purple) instead
 * of production's Chart.js chart with a second WHR axis — the
 * WHR lives in its own box with the zone badge, which reads
 * better at 360px; the big ⓘ portal modal becomes a bottom
 * sheet with the same WHO zones and doctor caveat.
 *
 * The entry form (components/MeasurementForm.jsx) reuses the WHR
 * calculator's form pattern (src/screens/WhrCalculator.jsx —
 * Giannis: "έχουμε ήδη ωραία φόρμα στους υπολογιστές"): waist and
 * hips are stepper rows (− input + in 0.5 cm steps), chest/arm/thigh
 * are plain typed rows with their how-to hint under the label, all
 * five fields always visible in one card — nothing behind a toggle
 * or an "add" button. The old layout hid chest/arm/thigh behind a
 * collapsed "Περισσότερες μετρήσεις" toggle and the form behind
 * a "Καταχώρηση" button that shared its label with the save
 * button (and toggled the form closed, discarding edits): the
 * save worked, but nothing on screen showed the arm value, so
 * the numbers looked fixed. Now the latest card shows all five
 * values, the history rows show chest/arm/thigh too, and the
 * save button reads "Αποθήκευση μέτρησης".
 *
 * Number inputs use the draft-string pattern: typing stays
 * literal (105 stays 105 while typing), rounding and clamping
 * happen on blur — the typing bug class from the calculators
 * must not come back. The save button stays disabled until
 * waist and hips parse, so no error text is needed.
 *
 * The trend chart is components/MeasurementsChart.jsx and the
 * history delete is the shared TwoTapDelete button; the sub-page
 * header and bottom nav are the shared ProgressSubHeader and
 * ProgressNav.
 *
 * Bottom nav: Σήμερα · Πρόοδος · [+] · Gym · Σεφ — Πρόοδος active.
 */
import { useState } from 'react'
import {
  ChevronLeft, ChevronRight, Info, X,
  TrendingDown, TrendingUp,
} from 'lucide-react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import ProgressNav from '../components/ProgressNav'
import ProgressSubHeader from '../components/ProgressSubHeader'
import MeasurementsChart from '../components/MeasurementsChart'
import MeasurementForm from '../components/MeasurementForm'
import TwoTapDelete from '../components/TwoTapDelete'
import { langTag, fmtNum, fmtDate } from '../lib/progressFormat'

const FIELDS = ['waist', 'hips', 'chest', 'arm', 'thigh']
const MIN_CM = 30
const MAX_CM = 250
const STEP_CM = 0.5

// WHO risk zones for the waist-to-hip ratio.
export function whrZone(ratio, sex) {
  if (ratio == null || Number.isNaN(ratio)) return null
  if (sex === 'female') {
    if (ratio < 0.8) return 'low'
    if (ratio < 0.85) return 'mod'
    return 'high'
  }
  if (ratio < 0.9) return 'low'
  if (ratio < 1.0) return 'mod'
  return 'high'
}

function zoneColor(zone) {
  if (zone === 'low') return 'var(--green)'
  if (zone === 'mod') return 'var(--warning)'
  return 'var(--danger)'
}

// Parse typed text leniently: digits with an optional single
// decimal separator (',' or '.'). Returns null when the text
// holds no number yet (empty, or a lone separator). Same helper
// as the WHR calculator — the form pattern is shared.
function parseTypedNumber(text) {
  const cleaned = String(text).trim().replace(',', '.')
  if (cleaned === '' || cleaned === '.') return null
  if (!/^\d*\.?\d*$/.test(cleaned)) return null
  const n = parseFloat(cleaned)
  return Number.isNaN(n) ? null : n
}

// Plain editable text for a metric value: "88,5", not "88,5 cm".
const plainMetric = (value) => (value == null ? '' : String(value).replace('.', ','))
const round1 = (n) => Math.round(n * 10) / 10

function initialDrafts(latest) {
  const out = {}
  for (const f of FIELDS) out[f] = latest && latest[f] != null ? plainMetric(latest[f]) : ''
  return out
}

export default function ProgressMeasurements({ measurementLogs = [], onAddMeasurement, onDeleteMeasurement, sex = 'male', onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [whrInfoOpen, setWhrInfoOpen] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const lang = langTag()

  const sorted = [...measurementLogs].sort((a, b) => (a.date < b.date ? -1 : 1))
  const latest = sorted[sorted.length - 1]
  const whr = latest && latest.hips ? latest.waist / latest.hips : null
  const zone = whrZone(whr, sex)

  // Draft-string typing, WHR-calculator pattern: the draft is the
  // literal keystrokes; on blur we round to 1 decimal and clamp
  // to 30–250 cm. The form is prefilled from the latest entry so
  // changing a single value (e.g. arm 36 → 37) keeps the rest.
  const [drafts, setDrafts] = useState(() => initialDrafts(latest))
  const setDraft = (field, value) => setDrafts((d) => ({ ...d, [field]: value }))

  const numOf = (field) => parseTypedNumber(drafts[field] || '')
  const formValid = numOf('waist') != null && numOf('hips') != null
    && numOf('waist') > 0 && numOf('hips') > 0

  const handleStep = (field, direction) => {
    const base = numOf(field) ?? 0
    const next = Math.min(MAX_CM, Math.max(MIN_CM, round1(base + direction * STEP_CM)))
    setDraft(field, plainMetric(next))
  }

  const handleBlur = (field) => {
    setFocusedField(null)
    const n = numOf(field)
    if (n == null) { setDraft(field, ''); return }
    setDraft(field, plainMetric(Math.min(MAX_CM, Math.max(MIN_CM, round1(n)))))
  }

  const submit = () => {
    if (!formValid) return
    const entry = { date: new Date().toISOString().slice(0, 10), waist: numOf('waist'), hips: numOf('hips') }
    for (const f of ['chest', 'arm', 'thigh']) {
      const v = numOf(f)
      if (v != null && v > 0) entry[f] = round1(v)
    }
    onAddMeasurement(entry)
  }

  return (
    <div style={styles.screen}>
      <ProgressSubHeader title={t('progress.measurements.title')} />

      {latest ? (
        <>
          <section style={styles.card}>
            <div style={styles.latestGrid}>
              <div style={styles.latestCell}>
                <div style={styles.latestLabel}>{t('progress.measurements.field.waist')}</div>
                <div style={styles.latestValue}>{fmtNum(latest.waist, lang)} <span style={styles.unit}>cm</span></div>
              </div>
              <div style={styles.latestCell}>
                <div style={styles.latestLabel}>{t('progress.measurements.field.hips')}</div>
                <div style={styles.latestValue}>{fmtNum(latest.hips, lang)} <span style={styles.unit}>cm</span></div>
              </div>
            </div>
            <div style={styles.extraGrid}>
              {['chest', 'arm', 'thigh'].map((f) => (
                <div key={f} style={styles.extraCell}>
                  <div style={styles.latestLabel}>{t(`progress.measurements.field.${f}`)}</div>
                  <div style={styles.extraValue}>{latest[f] != null ? `${fmtNum(latest[f], lang)} cm` : '—'}</div>
                </div>
              ))}
            </div>
          </section>

          <section style={styles.card}>
            <div style={styles.whrRow}>
              <div style={{ flex: 1 }}>
                <div style={styles.whrLabel}>{t('progress.measurements.whrTitle')}</div>
                {whr != null ? (
                  <>
                    <div style={styles.whrValue}>{whr.toFixed(2).replace('.', ',')}</div>
                    <span style={{ ...styles.zoneBadge, background: zoneColor(zone) }}>
                      {t(`progress.measurements.risk.${zone}`)}
                    </span>
                  </>
                ) : (
                  <div style={styles.whrEmpty}>{t('progress.measurements.whrEmpty')}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setWhrInfoOpen(true)}
                style={styles.infoBtn}
                aria-label={t('progress.measurements.whrTitle')}
              >
                <Info size={18} />
              </button>
            </div>
            <button type="button" onClick={() => navigate('/calculators/whr')} style={styles.whrLink}>
              {t('progress.measurements.openCalculator')}
              {isRTL ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </button>
          </section>

          <MeasurementsChart logs={sorted} lang={lang} />
        </>
      ) : (
        <section style={styles.card}>
          <div style={styles.whrEmpty}>{t('progress.measurements.whrEmpty')}</div>
          <div style={styles.whrHint}>{t('progress.measurements.whrHint')}</div>
        </section>
      )}

      <MeasurementForm
        drafts={drafts}
        focusedField={focusedField}
        formValid={formValid}
        onFocus={setFocusedField}
        onStep={handleStep}
        onTyped={setDraft}
        onBlur={handleBlur}
        onSubmit={submit}
      />

      <section style={styles.card}>
        <div style={styles.cardTitle}>{t('progress.measurements.history')}</div>
        {sorted.length === 0 && <div style={styles.empty}>{t('progress.measurements.noMeasurements')}</div>}
        {[...sorted].reverse().map((l, revIdx) => {
          const prev = sorted[sorted.length - 2 - revIdx]
          const delta = prev ? l.waist - prev.waist : null
          const entryWhr = l.hips ? l.waist / l.hips : null
          const DeltaIcon = delta != null && delta < 0 ? TrendingDown : TrendingUp
          const extras = ['chest', 'arm', 'thigh'].filter((f) => l[f] != null)
          return (
            <div key={l.date} style={{ ...styles.historyRow, borderTop: revIdx === 0 ? 'none' : '1px solid var(--border-faint)' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={styles.historyDate}>{fmtDate(l.date, lang)}</div>
                <div style={styles.historyValues}>
                  {t('progress.measurements.waistShort')} {fmtNum(l.waist, lang)} · {t('progress.measurements.hipsShort')} {fmtNum(l.hips, lang)}
                  {entryWhr != null && ` · WHR ${entryWhr.toFixed(2).replace('.', ',')}`}
                </div>
                {extras.length > 0 && (
                  <div style={styles.historyValues}>
                    {extras.map((f) => `${t(`progress.measurements.field.${f}`)} ${fmtNum(l[f], lang)}`).join(' · ')}
                  </div>
                )}
                {delta != null && delta !== 0 && (
                  <div style={{ ...styles.historyDelta, color: delta < 0 ? 'var(--green)' : 'var(--danger)' }}>
                    <DeltaIcon size={13} style={{ verticalAlign: '-2px' }} /> {delta > 0 ? '+' : ''}{fmtNum(delta, lang)} cm
                  </div>
                )}
              </div>
              <TwoTapDelete
                onDelete={() => onDeleteMeasurement(l.date)}
                deleteLabel={t('progress.measurements.delete')}
                confirmLabel={t('progress.measurements.deleteConfirm')}
              />
            </div>
          )
        })}
      </section>

      <section style={styles.card}>
        <div style={styles.cardTitle}>{t('progress.measurements.howTitle')}</div>
        <div style={styles.howBody}>{t('progress.measurements.howBody')}</div>
        <div style={styles.howList}>
          {FIELDS.map((f) => (
            <div key={f} style={styles.howRow}>
              <span style={styles.howField}>{t(`progress.measurements.field.${f}`)}</span>
              <span style={styles.howText}>{t(`progress.measurements.how.${f}`)}</span>
            </div>
          ))}
        </div>
      </section>

      <ProgressNav onFab={onOpenQuickMenu} />

      {whrInfoOpen && (
        <div style={styles.sheetBackdrop} onClick={() => setWhrInfoOpen(false)}>
          <div style={styles.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div style={styles.sheetHead}>
              <span style={styles.sheetTitle}>{t('progress.measurements.whrInfoTitle')}</span>
              <button type="button" onClick={() => setWhrInfoOpen(false)} aria-label={t('progress.back')} style={styles.sheetClose}>
                <X size={20} />
              </button>
            </div>
            <div style={styles.sheetText}>{t('progress.measurements.whrInfoBody')}</div>
            <div style={styles.sheetSubTitle}>{t('progress.measurements.whrRiskTitle')}</div>
            <div style={styles.zonesTable}>
              {['men', 'women'].map((s) => (
                <div key={s} style={styles.zoneCol}>
                  <div style={styles.zoneColTitle}>{t(`progress.measurements.${s}`)}</div>
                  <div style={styles.zoneRow}><span style={{ ...styles.legendDot, background: 'var(--green)' }} />{t('progress.measurements.risk.low')} — {s === 'men' ? '< 0,90' : '< 0,80'}</div>
                  <div style={styles.zoneRow}><span style={{ ...styles.legendDot, background: 'var(--warning)' }} />{t('progress.measurements.risk.mod')} — {s === 'men' ? '0,90 – 0,99' : '0,80 – 0,84'}</div>
                  <div style={styles.zoneRow}><span style={{ ...styles.legendDot, background: 'var(--danger)' }} />{t('progress.measurements.risk.high')} — {s === 'men' ? '≥ 1,00' : '≥ 0,85'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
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
  latestGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
  latestCell: { background: 'var(--surface-soft)', borderRadius: 10, padding: '10px 12px' },
  latestLabel: { fontSize: 12, color: 'var(--text-soft)' },
  latestValue: { fontSize: 22, fontWeight: 700, marginTop: 2, fontVariantNumeric: 'tabular-nums' },
  unit: { fontSize: 13, fontWeight: 500, color: 'var(--text-soft)' },
  extraGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 10 },
  extraCell: { background: 'var(--surface-soft)', borderRadius: 10, padding: '8px 10px' },
  extraValue: { fontSize: 14, fontWeight: 600, marginTop: 2, fontVariantNumeric: 'tabular-nums' },
  whrRow: { display: 'flex', alignItems: 'flex-start', gap: 8 },
  whrLabel: { fontSize: 12, color: 'var(--text-soft)' },
  whrValue: { fontSize: 26, fontWeight: 700, fontVariantNumeric: 'tabular-nums', marginTop: 2 },
  zoneBadge: {
    display: 'inline-block', color: '#fff', fontSize: 12, fontWeight: 600,
    borderRadius: 12, padding: '3px 10px', marginTop: 6,
  },
  whrEmpty: { fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.5, marginTop: 4 },
  whrHint: { fontSize: 12.5, color: 'var(--text-faint)', lineHeight: 1.5, marginTop: 8 },
  infoBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-soft)', padding: 4 },
  whrLink: {
    display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none',
    cursor: 'pointer', color: 'var(--green)', fontSize: 13, fontWeight: 600, padding: '10px 0 0',
  },
  empty: { fontSize: 13, color: 'var(--text-soft)', textAlign: 'center', padding: 12 },
  historyRow: { display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 0' },
  historyDate: { fontSize: 13, fontWeight: 600 },
  historyValues: { fontSize: 12, color: 'var(--text-soft)', marginTop: 2 },
  historyDelta: { fontSize: 12, fontWeight: 600, marginTop: 2 },
  howBody: { fontSize: 13, color: 'var(--text-soft)', lineHeight: 1.55 },
  howList: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 },
  howRow: { display: 'flex', flexDirection: 'column', gap: 1, padding: '8px 10px', background: 'var(--surface-soft)', borderRadius: 10 },
  howField: { fontSize: 12.5, fontWeight: 700 },
  howText: { fontSize: 12.5, color: 'var(--text-soft)', lineHeight: 1.45 },
  sheetBackdrop: {
    position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.55)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
  },
  sheet: {
    background: 'var(--surface)', borderRadius: '16px 16px 0 0', width: '100%', maxWidth: 430,
    maxHeight: '80dvh', overflowY: 'auto', padding: '16px 18px 24px', boxSizing: 'border-box',
  },
  sheetHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sheetTitle: { fontSize: 16, fontWeight: 700 },
  sheetClose: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-soft)', padding: 4 },
  sheetText: { fontSize: 13, lineHeight: 1.55, color: 'var(--text-soft)' },
  legendDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  sheetSubTitle: { fontSize: 13, fontWeight: 700, marginTop: 14, marginBottom: 8 },
  zonesTable: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  zoneCol: { background: 'var(--surface-soft)', borderRadius: 10, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 },
  zoneColTitle: { fontSize: 13, fontWeight: 700 },
  zoneRow: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 },
}
