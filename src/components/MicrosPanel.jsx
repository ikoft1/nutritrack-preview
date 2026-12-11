/**
 * MicrosPanel.jsx — goNutriTrack · the hub's micronutrient panel
 *
 * The full "Μικροθρεπτικά" card of the Progress hub: coverage
 * line, the vitamins/minerals two-column list with % bars, the
 * Όρια sub-column with its info note, the collapsible groups
 * (Λιπαρά, Πρωτεΐνη & αμινοξέα, Υδατάνθρακες, Άλλα) and the
 * 18-amino-acids sheet. The rows are plain rows, not buttons:
 * production opens a detail sheet per nutrient, which the
 * preview does not have (yet). Owns its open/closed state.
 */
import { useState } from 'react'
import { ChevronRight, Info, X } from 'lucide-react'
import { t } from '../i18n'
import MicroBar from './MicroBar'
import {
  MICRO_VITAMINS, MICRO_MINERALS, MICRO_LIMITS,
  MICRO_FATS, MICRO_PROTEIN, MICRO_CARBS, MICRO_OTHER,
  MICRO_COVERAGE, AMINO_ACIDS,
} from '../data/progressExample'

function CollapsibleGroup({ titleKey, rows, expanded, onToggle }) {
  if (!rows || rows.length === 0) return null
  return (
    <div style={styles.group}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        style={styles.groupHeader}
      >
        <span style={styles.groupTitle}>
          {t(titleKey)} <span style={styles.groupCount}>({rows.length})</span>
        </span>
        <ChevronRight size={16} style={{ transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s', color: 'var(--text-soft)' }} />
      </button>
      {expanded && (
        <div style={styles.groupBody}>
          {rows.map((r) => <MicroBar key={r.code} row={r} />)}
        </div>
      )}
    </div>
  )
}

export default function MicrosPanel() {
  const [limitsInfoOpen, setLimitsInfoOpen] = useState(false)
  const [aminoOpen, setAminoOpen] = useState(false)
  const [expanded, setExpanded] = useState({ fats: false, protein: false, carbs: false, other: false })
  const toggleGroup = (key) => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))

  return (
    <>
      <section style={styles.card}>
        <div style={styles.cardHead}>
          <h2 style={styles.cardTitle}>{t('progress.hub.micros.title')}</h2>
          <span style={styles.cardHeadRight}>{t('progress.hub.micros.targets')}</span>
        </div>
        <div style={styles.coverage}>
          <div style={styles.coverageBig}>{t('progress.hub.micros.coverage', { covered: MICRO_COVERAGE.covered, total: MICRO_COVERAGE.total })}</div>
          <div style={styles.coverageText}>{t('progress.hub.micros.coverageText', { covered: MICRO_COVERAGE.covered, total: MICRO_COVERAGE.total })}</div>
        </div>
        <div style={styles.microGrid}>
          <div style={styles.microCol}>
            <div style={styles.microColHead}>{t('progress.hub.micros.vitamins')}</div>
            {MICRO_VITAMINS.map((r) => <MicroBar key={r.code} row={r} />)}
          </div>
          <div style={styles.microCol}>
            <div style={styles.microColHead}>{t('progress.hub.micros.minerals')}</div>
            {MICRO_MINERALS.map((r) => <MicroBar key={r.code} row={r} />)}
            <div style={{ ...styles.microColHead, marginTop: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span>{t('progress.hub.micros.limits')}</span>
              <button
                type="button"
                onClick={() => setLimitsInfoOpen((o) => !o)}
                aria-expanded={limitsInfoOpen}
                aria-label={t('progress.hub.micros.limits')}
                style={styles.infoBtn}
              >
                <Info size={13} />
              </button>
            </div>
            {limitsInfoOpen && (
              <div style={styles.limitsInfo}>{t('progress.hub.micros.limitsInfo')}</div>
            )}
            {MICRO_LIMITS.map((r) => <MicroBar key={r.code} row={r} />)}
          </div>
        </div>
        <CollapsibleGroup titleKey="progress.hub.micros.fats" rows={MICRO_FATS} expanded={expanded.fats} onToggle={() => toggleGroup('fats')} />
        <CollapsibleGroup titleKey="progress.hub.micros.protein" rows={MICRO_PROTEIN} expanded={expanded.protein} onToggle={() => toggleGroup('protein')} />
        <CollapsibleGroup titleKey="progress.hub.micros.carbs" rows={MICRO_CARBS} expanded={expanded.carbs} onToggle={() => toggleGroup('carbs')} />
        <CollapsibleGroup titleKey="progress.hub.micros.other" rows={MICRO_OTHER} expanded={expanded.other} onToggle={() => toggleGroup('other')} />
        <button type="button" onClick={() => setAminoOpen(true)} style={styles.aminoLink}>
          {t('progress.hub.micros.aminoLink')}
        </button>
      </section>

      {aminoOpen && (
        <div style={styles.sheetBackdrop} onClick={() => setAminoOpen(false)}>
          <div style={styles.sheet} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div style={styles.sheetHead}>
              <span style={styles.sheetTitle}>{t('progress.hub.micros.aminoTitle')}</span>
              <button type="button" onClick={() => setAminoOpen(false)} aria-label={t('progress.back')} style={styles.sheetClose}>
                <X size={20} />
              </button>
            </div>
            <div style={styles.aminoGrid}>
              {AMINO_ACIDS.map((a) => (
                <span key={a} style={styles.aminoItem}>{a}</span>
              ))}
            </div>
            <div style={styles.aminoNote}>{t('progress.hub.micros.aminoNote')}</div>
          </div>
        </div>
      )}
    </>
  )
}

const styles = {
  card: {
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 14,
  },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  cardTitle: { margin: 0, fontSize: 15, fontWeight: 700 },
  cardHeadRight: { fontSize: 12, color: 'var(--text-soft)', textAlign: 'end' },
  coverage: {
    marginTop: 10, padding: '9px 11px', borderRadius: 10,
    background: 'var(--surface-soft)', display: 'flex', alignItems: 'center', gap: 10,
  },
  coverageBig: { fontSize: 20, fontWeight: 700 },
  coverageText: { fontSize: 13, lineHeight: 1.3 },
  microGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 14, marginTop: 12 },
  microCol: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 },
  microColHead: { fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-soft)', marginBottom: 4 },
  infoBtn: {
    background: 'none', border: 'none', padding: '2px 4px', color: 'var(--green)',
    fontSize: 12, fontWeight: 700, cursor: 'pointer', lineHeight: 1,
    textTransform: 'none', letterSpacing: 0,
  },
  limitsInfo: {
    fontSize: 11, color: 'var(--text-soft)', lineHeight: 1.45,
    background: 'var(--surface-soft)', borderRadius: 8, padding: '7px 9px', marginBottom: 6,
    textTransform: 'none', letterSpacing: 0,
  },
  group: { marginTop: 10 },
  groupHeader: {
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, minHeight: 36, padding: '6px 2px', background: 'none', border: 'none',
    borderTop: '1px solid var(--border-faint)', cursor: 'pointer', color: 'var(--text)',
    fontSize: 12, fontWeight: 600, textAlign: 'start',
  },
  groupTitle: {},
  groupCount: { color: 'var(--text-faint)', fontWeight: 400, fontSize: 11 },
  groupBody: { paddingInlineStart: 16 },
  aminoLink: {
    display: 'block', width: '100%', textAlign: 'start', background: 'none', border: 'none',
    padding: '6px 0', marginTop: 2, color: 'var(--green)', cursor: 'pointer', fontSize: 12, fontWeight: 600,
  },
  sheetBackdrop: {
    position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.55)',
    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
  },
  sheet: {
    background: 'var(--surface)', borderRadius: '16px 16px 0 0', width: '100%', maxWidth: 430,
    maxHeight: '80dvh', overflowY: 'auto', padding: '16px 18px 24px', boxSizing: 'border-box',
  },
  sheetHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sheetTitle: { fontSize: 16, fontWeight: 700 },
  sheetClose: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-soft)', padding: 4 },
  aminoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 },
  aminoItem: { fontSize: 13, padding: '6px 8px', background: 'var(--surface-soft)', borderRadius: 8 },
  aminoNote: { fontSize: 12, color: 'var(--text-soft)', lineHeight: 1.5, marginTop: 12 },
}
