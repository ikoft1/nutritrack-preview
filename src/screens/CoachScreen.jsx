/**
 * CoachScreen.jsx — goNutriTrack · AI Coach (v1)
 *
 * The remaining AI tool (the Chef block is complete: hub,
 * fridge scan, meal plan, recipes). A chat screen. Grounded
 * in production:
 * - CoachPage.jsx: the header is "AI Nutrition & Fitness
 *   Coach" with the subtitle "Γνωρίζω τους στόχους, τα
 *   γεύματα" and the amber disclaimer box "Μη ιατρική
 *   συμβουλή. Ο AI Coach παρέχει γενική ενημέρωση, όχι
 *   επαγγελματική ιατρική/διατροφική συμβουλή." (exact
 *   wording, all 6 languages — it lives in coach.i18n.js
 *   as coach.disclaimer and is shown behind the shared
 *   InfoNote trigger, not as a paragraph). The empty state
 *   greets "Γεια! Είμαι ο AI Nutrition & Fitness Coach
 *   σου." and notes what it sees in today's diary
 *   ("Είδα {n} τρόφιμα στο ημερολόγιό σου σήμερα."), then
 *   "Δοκίμασε:" with 4 suggestion chips (protein goal,
 *   calories left, weekly workout program, what to train
 *   tomorrow — production's exact prompts, all 6
 *   languages). User bubbles are purple (#534AB7, here
 *   var(--macro-kcal)); assistant bubbles are surface
 *   with a border. The input placeholder is "Ρώτα με
 *   κάτι..." with a mic button (browser SpeechRecognition
 *   in production) and a send button.
 * - Worker POST /coach takes { messages, system, lang }.
 *   The diary context is NOT a parameter: the client
 *   builds it into the system prompt (CoachPage's
 *   buildSystemPrompt): "Today so far: ... kcal, ...g
 *   protein", "MEALS ALREADY EATEN TODAY: ...", "Meal
 *   slots ALREADY FILLED", "Meal slots still empty",
 *   "Remaining today: ... kcal, ...g protein", and the
 *   rule "plan ONLY the empty slots, sized to the
 *   remaining calories and protein". checkCredit gate
 *   (402 no_credits) + deductCredit after a successful
 *   call — exactly 1 AI credit per successful message.
 *   No age on file returns a no-profile message WITHOUT
 *   charging. The AI-context rule applies here in full:
 *   the Coach sees today's diary and completes the day.
 * - Entry points in production: the Coach button in
 *   MainApp's header (top-left, account only — a guest
 *   has no AI credits) and the chat bubble in the Chef
 *   header. This preview's entry point is the AI Coach
 *   card on the Chef hub (the header bubble was removed
 *   2026-12-11 — the user asked for the Coach to be
 *   brought forward); no Home entry was added.
 *
 * Example conversation — EXAMPLE DATA, marked with the
 * Παράδειγμα pill. Grounded in the app's established day:
 * goals 2.370 kcal / 144g protein; eaten 1.690 kcal /
 * 75g protein (breakfast 620, snack 180, lunch 890);
 * remaining 680 kcal / 69g protein; dinner is the only
 * empty slot. The AI answers the dinner question within
 * the remaining macros — it does not plan a fresh day.
 * Dinner suggestion working (established food values,
 * NOT invented): Κοτόπουλο ψητό, στήθος χωρίς πέτσα,
 * 165 kcal and 31g protein per 100g (FoodDetail) — 150g
 * is 248 kcal and 47g protein; Σαλάτα 80g is 45 kcal
 * (AI Recognition mockup). Total about 290 kcal and
 * 47g protein — inside the remaining 680 kcal / 69g
 * protein and inside the dinner slot (340 kcal). The
 * AI's messages carry a small "AI" label (AI Act Art. 50
 * transparency — users must know they interact with AI).
 * The AI answer NEVER contains GLP-1 dosing advice or
 * disease-treatment claims (MDR intended-purpose
 * boundary — never dose advice, never treatment claims).
 *
 * Save as template (2026-12-11): an AI message that
 * parses into ≥2 exercises (production's CoachPage
 * isProgramMessage) shows "Αποθήκευση ως πρότυπο" under
 * the bubble. Tapping opens a name prompt (fixed overlay
 * dialog, same pattern as LowCreditsPopup) with the
 * suggested title pre-filled; Enter/confirm saves. A
 * weekly program saves ONE template per day (the day
 * title is the template name); a weekly program that
 * does not split falls back to a single template; a
 * single-day program saves one template with the
 * prompted name. Templates go to App's saveGymTemplate,
 * so they appear in the Gym Templates list and load
 * with the template rest rule. Parsing lives in
 * src/lib/coachTemplates.js (ported from production).
 * The example conversation ends with a weekly-program
 * example (user asks with suggestion chip 3, AI answers
 * with a 3-day program) so the feature is testable
 * without a live AI reply — the dinner answer parses
 * 0 exercises, so it shows no save button.
 *
 * All presentational in this preview: NO network, NO real
 * AI call, NO fake AI reply. The send button appends the
 * user's own typed message as a user bubble (local only —
 * it is the user's own text, not an AI answer) and clears
 * the input; no AI reply is generated. Suggestion chips
 * fill the input (local only). The mic button does
 * nothing here. The send action is gated by the shared
 * LowCreditsPopup (1 credit per message, verified).
 * No credits row on this screen: the popup is the only
 * credits surface here. Layout (fixed 2026-12-11, user
 * report: the disclaimer sat below the input): the input
 * row is pinned above the bottom nav (fixed, always
 * visible); the disclaimer trigger sits in the scrollable
 * content above it — never below the input.
 *
 * Route /coach (SUB_PAGES, parent 'Chef' — reached from
 * the AI Coach card on the Chef hub). It is a standalone tool, not
 * a Chef sub-page: NO bottom-nav tab is highlighted here
 * (same pattern as the meal-detail screens), and the
 * back button uses navigate(-1) so it returns to
 * wherever the user came from (same fix as FridgeScan).
 *
 * Production tokens (globals.css):
 *   --green: #1D9E75, --text: #1a1a18, --macro-kcal: #534AB7,
 *   --macro-protein: #1D9E75, --macro-carbs: #BA7517,
 *   --macro-fat: #2563eb (Decision A), --macro-fiber: #27500A,
 *   --border-soft, --card-bg, --muted.
 *   Mockup glow: #e7f2ea (pale green glow at top of screen).
 *
 * i18n path '../i18n' (flat preview; production becomes '../../i18n').
 * All UI strings via t('coach.*'). The example conversation
 * text lives in the dict (it is UI/example content, like
 * the tips list); numbers and meal names are DATA. The
 * disclaimer trigger word reuses t('chef.disclaimerNote')
 * (same word everywhere, per the user's decision) and the
 * close label reuses t('chef.disclaimer.close'); the
 * disclaimer text itself is coach.disclaimer (the Coach's
 * own wording, different from the Chef hub's). The header
 * subtitle is the user's own wording (approved 2026-12-11),
 * not production's 'Γνωρίζω τους στόχους, τα γεύματα'.
 */
import { useState } from 'react'
import { useNavTransition } from '../lib/navTransition'
import { t } from '../i18n'
import InfoNote from '../components/InfoNote'
import LowCreditsPopup, { LOW_CREDITS_THRESHOLD } from '../components/LowCreditsPopup'
import {
  isProgramMessage,
  isWeeklyProgram,
  extractTitleFromMessage,
  planTemplatesFromMessage,
  newTemplateId,
} from '../lib/coachTemplates'
import {
  Home,
  BarChart3,
  ChefHat,
  Plus,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
  Mic,
  ArrowUp,
  Sparkles,
  BookmarkPlus,
  Check,
  X,
} from 'lucide-react'

// Day context — the app's established day DATA (same as
// the MealPlan screen): 3 meals logged (breakfast, snack,
// lunch); 1.690 of 2.370 kcal and 75 of 144g protein eaten;
// 680 kcal and 69g protein remaining; dinner is the only
// empty slot. The Coach sees this and completes the day.
const KNOWN_ITEMS = 3
const REMAINING_KCAL = 680
const REMAINING_PROTEIN = 69

// Bottom nav: Σήμερα, Πρόοδος, [+] Gym, Σεφ — NO tab
// highlighted on this screen (standalone tool, same pattern
// as the meal-detail screens). Πρόοδος navigates
// to /progress.
const NAV_ITEMS = [
  { id: 'home', labelKey: 'coach.nav.home', Icon: Home, to: '/home' },
  { id: 'progress', labelKey: 'coach.nav.progress', Icon: BarChart3, to: '/progress' },
  { id: 'gym', labelKey: 'coach.nav.gym', Icon: Dumbbell, to: '/gym' },
  { id: 'chef', labelKey: 'coach.nav.chef', Icon: ChefHat, to: '/chef' },
]

export default function CoachScreen({ aiCredits = 108, onSaveTemplate, onOpenQuickMenu }) {
  const navigate = useNavTransition()
  const [activeTab, setActiveTab] = useState(null)
  const [input, setInput] = useState('')
  const [sentMessages, setSentMessages] = useState([])

  // Save as template (production's saveAsTemplate /
  // confirmSaveTemplate): the save button appears under an AI
  // message that parses into ≥2 exercises; tapping opens the
  // name prompt with the suggested title pre-filled. Confirm
  // saves one template per day for a weekly program (day title
  // as the name), or a single template with the prompted name.
  // Saved message indexes are remembered so the button turns
  // into the saved state. The button only renders when App
  // passed onSaveTemplate (the repo route always does).
  const [savedTemplateIds, setSavedTemplateIds] = useState(new Set())
  const [templateNamePrompt, setTemplateNamePrompt] = useState(null) // { msgContent, msgIndex } | null
  const [pendingTemplateName, setPendingTemplateName] = useState('')
  const saveAsTemplate = (msgContent, msgIndex) => {
    setPendingTemplateName(extractTitleFromMessage(msgContent, t('coach.templates.defaultName')))
    setTemplateNamePrompt({ msgContent, msgIndex })
  }
  const closeTemplatePrompt = () => {
    setTemplateNamePrompt(null)
    setPendingTemplateName('')
  }
  const confirmSaveTemplate = () => {
    if (!templateNamePrompt || typeof onSaveTemplate !== 'function') return
    const { msgContent, msgIndex } = templateNamePrompt
    const name = pendingTemplateName.trim()
      || extractTitleFromMessage(msgContent, t('coach.templates.defaultName'))
    planTemplatesFromMessage(msgContent, name).forEach((plan) => {
      onSaveTemplate({ id: newTemplateId(), name: plan.name, exercises: plan.exercises })
    })
    setSavedTemplateIds((prev) => new Set([...prev, msgIndex]))
    closeTemplatePrompt()
  }

  // Low-credits warning for the send action (1 credit per
  // message, verified against the Worker). 0 credits blocks
  // the action and re-warns on every tap; 1–10 warns once
  // per visit (dismissing lets the action run); above 10
  // no popup.
  const [creditsPopup, setCreditsPopup] = useState(null) // 'low' | 'empty' | null
  const [lowWarnDismissed, setLowWarnDismissed] = useState(false)
  const handleSend = () => {
    const text = input.trim()
    if (!text) return
    if (aiCredits <= 0) { setCreditsPopup('empty'); return }
    if (aiCredits <= LOW_CREDITS_THRESHOLD && !lowWarnDismissed) { setCreditsPopup('low'); return }
    // Presentational: append the user's own message as a
    // user bubble (local only) and clear the input. No AI
    // reply is generated — that comes with the real call.
    setSentMessages((prev) => [...prev, text])
    setInput('')
  }
  const closeCreditsPopup = () => {
    if (creditsPopup === 'low') setLowWarnDismissed(true)
    setCreditsPopup(null)
  }

  const isRTL = typeof document !== 'undefined' && document.dir === 'rtl'
  const BackIcon = isRTL ? ChevronRight : ChevronLeft

  // Example conversation — EXAMPLE DATA (see header). The
  // greeting notes what the Coach sees in today's diary;
  // the user asks about dinner; the AI answers within the
  // remaining macros (680 kcal / 69g protein). Then the user
  // asks for a weekly program (suggestion chip 3) and the AI
  // answers with a 3-day program — the save-as-template
  // example: it parses into ≥2 exercises per day, so the
  // save button shows under it. The dinner answer parses 0
  // exercises, so it shows no save button.
  const exampleMessages = [
    { role: 'assistant', lines: [t('coach.greeting'), t('coach.greeting.context', { n: KNOWN_ITEMS })] },
    { role: 'user', lines: [t('coach.example.user')] },
    { role: 'assistant', lines: [t('coach.example.ai', { kcal: REMAINING_KCAL, protein: REMAINING_PROTEIN })] },
    { role: 'user', lines: [t('coach.suggestions.3')] },
    { role: 'assistant', lines: t('coach.templates.exampleAi').split('\n') },
  ]

  return (
    <div style={styles.screen}>
      {/* Header — back (returns wherever you came from) +
          h1 + production's subtitle. */}
      <header style={styles.header}>
        <button type="button" style={styles.backButton} data-flick="back" aria-label={t('coach.header.back')}
          onClick={() => navigate(-1)}>
          <BackIcon size={20} strokeWidth={2} />
        </button>
        <div style={styles.headerText}>
          <h1 style={styles.title}>{t('coach.header.title')}</h1>
          <p style={styles.subtitle}>{t('coach.header.subtitle')}</p>
        </div>
      </header>

      {/* Example conversation — marked Παράδειγμα. AI
          bubbles carry the small "AI" label (AI Act Art. 50). */}
      <div style={styles.exampleRow}>
        <span style={styles.examplePill}>{t('coach.example')}</span>
      </div>
      <div style={styles.messages}>
        {exampleMessages.map((msg, i) => {
          // Save as template: only AI messages that parse into
          // ≥2 exercises get the button (production's
          // isProgramMessage); the dinner answer parses 0.
          const content = msg.lines.join('\n')
          const canSave = msg.role === 'assistant'
            && typeof onSaveTemplate === 'function'
            && isProgramMessage(content)
          const isSaved = savedTemplateIds.has(i)
          return (
            <div key={i} style={{ ...styles.messageRow, ...(msg.role === 'user' ? styles.messageRowUser : styles.messageRowAi) }}>
              {msg.role === 'assistant' && (
                <span style={styles.aiLabel}>
                  <Sparkles size={12} strokeWidth={2} />
                  <span>{t('coach.aiLabel')}</span>
                </span>
              )}
              <div style={{ ...styles.bubble, ...(msg.role === 'user' ? styles.bubbleUser : styles.bubbleAi) }}>
                {msg.lines.map((line, j) => (
                  <p key={j} style={styles.bubbleText}>{line}</p>
                ))}
              </div>
              {canSave && (
                <div style={styles.saveRow}>
                  {isSaved ? (
                    <span style={styles.savedState}>
                      <Check size={14} strokeWidth={2.5} />
                      <span>{t('coach.templates.saved')}</span>
                    </span>
                  ) : (
                    <button type="button" style={styles.saveButton}
                      onClick={() => saveAsTemplate(content, i)}>
                      <BookmarkPlus size={14} strokeWidth={2.2} />
                      <span>{t('coach.templates.saveAs')}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )
        })}
        {sentMessages.map((text, i) => (
          <div key={`sent-${i}`} style={{ ...styles.messageRow, ...styles.messageRowUser }}>
            <div style={{ ...styles.bubble, ...styles.bubbleUser }}>
              <p style={styles.bubbleText}>{text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Suggestion chips — production's 4 prompts. A tap
          fills the input (local only); sending is the gated
          action. */}
      <p style={styles.suggestionsTitle}>{t('coach.suggestions.title')}</p>
      <div style={styles.chips}>
        {[1, 2, 3, 4].map((n) => (
          <button key={n} type="button" style={styles.chip}
            onClick={() => setInput(t(`coach.suggestions.${n}`))}>
            {t(`coach.suggestions.${n}`)}
          </button>
        ))}
      </div>

      {/* Discreet disclaimer — same shared InfoNote as the
          Chef screen, with the Coach's own disclaimer
          wording (production's exact text). It lives in the
          scrollable content, ABOVE the pinned input — it
          must never sit below the input (user report
          2026-12-11). */}
      <InfoNote
        label={t('chef.disclaimerNote')}
        text={t('coach.disclaimer')}
        closeLabel={t('chef.disclaimer.close')}
      />

      {/* Input row — PINNED above the bottom nav (fixed),
          always visible without scrolling. Text field +
          mic (presentational) + send (gated by the
          LowCreditsPopup; muted while the input is empty).
          Enter sends too. */}
      <div style={styles.inputBar}>
        <div style={styles.inputRow}>
          <input
            type="text"
            style={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend() }}
            placeholder={t('coach.input.placeholder')}
            aria-label={t('coach.input.placeholder')}
          />
          <button type="button" style={styles.micButton} aria-label={t('coach.input.voice')}>
            <Mic size={18} strokeWidth={2} />
          </button>
          <button type="button" style={input.trim() ? styles.sendButton : styles.sendButtonDisabled}
            aria-label={t('coach.input.send')}
            onClick={handleSend} disabled={!input.trim()}>
            <ArrowUp size={20} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* Low-credits warning — same shared popup as MealPlan,
          FridgeScan and Recipes. Opens only from the send
          action (never on navigation); 'Δες τα πακέτα' goes
          to the AI Credits page. */}
      <LowCreditsPopup
        variant={creditsPopup}
        remaining={aiCredits}
        cost={1}
        labels={{
          title: creditsPopup === 'empty' ? t('lowCredits.empty.title') : t('lowCredits.low.title'),
          body: creditsPopup === 'empty' ? t('lowCredits.empty.body') : t('lowCredits.low.body'),
          cost: t('lowCredits.cost'),
          viewPackages: t('lowCredits.viewPackages'),
          dismiss: t('lowCredits.dismiss'),
          close: t('lowCredits.close'),
        }}
        onViewPackages={() => navigate('/profile/ai-credits')}
        onClose={closeCreditsPopup}
      />

      {/* Save-as-template name prompt — fixed overlay dialog,
          same pattern as LowCreditsPopup (tap outside or X to
          cancel). The name is pre-filled with the suggested
          title (first clean line of the AI message); Enter or
          Αποθήκευση confirms. An empty name falls back to the
          suggested title, so Save is never disabled. A weekly
          program shows the "each day separately" note. */}
      {templateNamePrompt && (
        <div style={styles.promptOverlay} onClick={closeTemplatePrompt}>
          <div style={styles.promptCard} role="dialog" aria-label={t('coach.templates.promptTitle')}
            onClick={(e) => e.stopPropagation()}>
            <div style={styles.promptCloseRow}>
              <button type="button" style={styles.promptCloseBtn}
                aria-label={t('coach.templates.close')}
                onClick={closeTemplatePrompt}>
                <X size={18} strokeWidth={2} />
              </button>
            </div>
            <h2 style={styles.promptTitle}>{t('coach.templates.promptTitle')}</h2>
            {isWeeklyProgram(templateNamePrompt.msgContent) && (
              <p style={styles.promptWeeklyNote}>{t('coach.templates.weeklyNote')}</p>
            )}
            <input
              type="text"
              style={styles.promptInput}
              value={pendingTemplateName}
              onChange={(e) => setPendingTemplateName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') confirmSaveTemplate() }}
              placeholder={t('coach.templates.namePlaceholder')}
              aria-label={t('coach.templates.namePlaceholder')}
              autoFocus
            />
            <div style={styles.promptButtons}>
              <button type="button" style={styles.promptCancel} onClick={closeTemplatePrompt}>
                {t('coach.templates.cancel')}
              </button>
              <button type="button" style={styles.promptSave} onClick={confirmSaveTemplate}>
                {t('coach.templates.save')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom navigation — no tab highlighted here. */}
      <nav style={styles.bottomNav} aria-label={t('coach.nav.ariaLabel')}>
        {NAV_ITEMS.slice(0, 2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}

        <button type="button" style={styles.fab} aria-label={t('quickMenu.title')} onClick={() => onOpenQuickMenu && onOpenQuickMenu()}>
          <Plus size={28} strokeWidth={2.4} color="#fff" />
        </button>

        {NAV_ITEMS.slice(2).map(({ id, labelKey, Icon, to }) => (
          <button
            key={id}
            type="button"
            onClick={() => { if (to) navigate(to); else setActiveTab(id) }}
            style={{ ...styles.navItem, ...(activeTab === id ? styles.navItemActive : null) }}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={22} strokeWidth={activeTab === id ? 2.4 : 2} />
            <span style={styles.navLabel}>{t(labelKey)}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

const styles = {
  screen: {
    maxWidth: 430,
    margin: '0 auto',
    minHeight: '100vh',
    padding: '20px 20px 150px',
    boxSizing: 'border-box',
    color: 'var(--text)',
    background: 'linear-gradient(180deg, var(--glow) 0, var(--surface) 160px)',
  },
  header: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  backButton: {
    flexShrink: 0,
    width: 38,
    height: 38,
    borderRadius: '50%',
    background: 'var(--surface)',
    border: '1px solid var(--border-soft)',
    color: 'var(--text)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
  },
  headerText: { minWidth: 0 },
  title: { margin: 0, fontSize: 22, fontWeight: 800, lineHeight: 1.2 },
  subtitle: { margin: '4px 0 0', fontSize: 13, color: 'var(--muted)', lineHeight: 1.4 },
  exampleRow: { display: 'flex', justifyContent: 'flex-start', marginTop: 18 },
  examplePill: {
    fontSize: 11, fontWeight: 700, color: 'var(--muted)',
    background: 'var(--surface-muted)', border: '1px solid var(--border-soft)',
    borderRadius: 999, padding: '2px 8px', whiteSpace: 'nowrap',
  },
  messages: { display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 },
  messageRow: { display: 'flex', flexDirection: 'column' },
  messageRowUser: { alignItems: 'flex-end' },
  messageRowAi: { alignItems: 'flex-start' },
  aiLabel: {
    display: 'flex', alignItems: 'center', gap: 3,
    fontSize: 11, fontWeight: 700, color: 'var(--muted)',
    marginBottom: 4, marginInlineStart: 4,
  },
  bubble: {
    maxWidth: '85%',
    padding: '10px 14px',
    fontSize: 14,
    lineHeight: 1.5,
    borderRadius: 16,
  },
  bubbleUser: {
    background: 'var(--macro-kcal)',
    color: '#fff',
    borderBottomEndRadius: 4,
  },
  bubbleAi: {
    background: 'var(--card-bg)',
    color: 'var(--text)',
    border: '1px solid var(--border-soft)',
    borderBottomStartRadius: 4,
  },
  bubbleText: { margin: 0 },
  saveRow: { display: 'flex', justifyContent: 'flex-start', marginTop: 6, marginInlineStart: 4 },
  saveButton: {
    display: 'flex', alignItems: 'center', gap: 6,
    background: 'var(--macro-kcal)', color: '#fff', border: 'none',
    borderRadius: 8, padding: '6px 10px', font: 'inherit', fontSize: 12, fontWeight: 600,
    cursor: 'pointer',
  },
  savedState: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: 12, fontWeight: 600, color: 'var(--green)',
  },
  promptOverlay: {
    position: 'fixed', inset: 0, zIndex: 50,
    background: 'rgba(0,0,0,0.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    // The bottom padding grows by --keyboard-height while the iOS
    // keyboard is open, so the centred card (and its name input)
    // lifts above the keyboard instead of hiding behind it.
    padding: '20px 20px calc(20px + var(--keyboard-height, 0px))', boxSizing: 'border-box',
  },
  promptCard: {
    width: '100%', maxWidth: 340, boxSizing: 'border-box',
    background: 'var(--card-bg)', border: '1px solid var(--border-soft)',
    borderRadius: 14, padding: 16,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
  promptCloseRow: { display: 'flex', justifyContent: 'flex-end' },
  promptCloseBtn: {
    width: 32, height: 32, borderRadius: '50%', padding: 0,
    background: 'transparent', border: 'none', color: 'var(--muted)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  },
  promptTitle: { margin: '0 0 10px', fontSize: 16, fontWeight: 800, color: 'var(--text)' },
  promptWeeklyNote: {
    margin: '0 0 10px', padding: '6px 10px', borderRadius: 8,
    background: 'var(--tint-purple)', color: 'var(--purple)',
    fontSize: 12, fontWeight: 600,
  },
  promptInput: {
    width: '100%', boxSizing: 'border-box',
    border: '1px solid var(--border-soft)', borderRadius: 10,
    padding: '10px 12px', font: 'inherit', fontSize: 16,
    background: 'var(--card-bg)', color: 'var(--text)', outline: 'none',
  },
  promptButtons: { display: 'flex', gap: 8, marginTop: 12 },
  promptCancel: {
    flex: 1, padding: '10px 0', borderRadius: 10, font: 'inherit', fontSize: 14, fontWeight: 600,
    border: '1px solid var(--border-soft)', background: 'transparent',
    color: 'var(--muted)', cursor: 'pointer',
  },
  promptSave: {
    flex: 1, padding: '10px 0', borderRadius: 10, font: 'inherit', fontSize: 14, fontWeight: 600,
    border: 'none', background: 'var(--macro-kcal)', color: '#fff', cursor: 'pointer',
  },
  suggestionsTitle: { margin: '20px 0 8px', fontSize: 11, fontWeight: 500, color: 'var(--muted)' },
  chips: { display: 'flex', flexDirection: 'column', gap: 8 },
  chip: {
    display: 'block', width: '100%', textAlign: 'start',
    background: 'var(--surface)', border: '1px solid var(--border-soft)',
    borderRadius: 10, padding: '10px 12px',
    font: 'inherit', fontSize: 13, color: 'var(--text)',
    cursor: 'pointer', lineHeight: 1.4,
  },
  // Pinned input bar — fixed above the bottom nav (the nav
  // is ~68px tall; bottom 66 tucks the bar 2px under the
  // nav's top edge so no hairline gap shows — both use
  // var(--surface), so the tuck is invisible). The bar's
  // solid background keeps scrolling content from showing
  // through behind the input. The screen's bottom padding
  // (150px) clears bar + nav so the last scrollable content
  // (the disclaimer trigger) never hides behind the bar.
  // The bar rides up by --keyboard-height (set by
  // keyboardScroll.js while the iOS keyboard is open) so the
  // input stays visible above the keyboard; window scrolling
  // cannot move a fixed element.
  inputBar: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 'calc(66px + var(--keyboard-height, 0px))', width: '100%', maxWidth: 430, boxSizing: 'border-box',
    padding: '10px 20px 12px', background: 'var(--surface)',
    borderTop: '1px solid var(--border-soft)',
  },
  inputRow: { display: 'flex', alignItems: 'center', gap: 8 },
  input: {
    flex: 1, minWidth: 0,
    border: '1px solid var(--border-soft)', borderRadius: 12,
    padding: '10px 14px', font: 'inherit', fontSize: 16,
    background: 'var(--card-bg)', color: 'var(--text)',
    outline: 'none',
  },
  micButton: {
    flexShrink: 0, width: 44, height: 44, borderRadius: '50%',
    background: 'var(--surface)', border: '1px solid var(--border-soft)',
    color: 'var(--muted)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', cursor: 'pointer', padding: 0,
  },
  sendButton: {
    flexShrink: 0, width: 44, height: 44, borderRadius: '50%',
    background: 'var(--green)', border: 'none',
    color: '#fff', display: 'flex', alignItems: 'center',
    justifyContent: 'center', cursor: 'pointer', padding: 0,
  },
  sendButtonDisabled: {
    flexShrink: 0, width: 44, height: 44, borderRadius: '50%',
    background: 'var(--surface-muted)', border: 'none',
    color: 'var(--muted)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', cursor: 'default', padding: 0,
  },
  bottomNav: {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: 0, width: '100%', maxWidth: 430, boxSizing: 'border-box',
    display: 'grid', gridTemplateColumns: '1fr 1fr auto 1fr 1fr', alignItems: 'end', justifyItems: 'center',
    padding: '8px 8px 14px', background: 'var(--surface)',
    borderTop: '1px solid var(--border-soft)',
  },
  navItem: {
    border: 'none', background: 'transparent', cursor: 'pointer',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
    padding: '4px 8px', color: 'var(--muted)', font: 'inherit', minWidth: 62,
  },
  navItemActive: { color: 'var(--green)' },
  navLabel: { fontSize: 11, fontWeight: 600 },
  fab: {
    width: 56, height: 56, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: 'var(--green)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, marginTop: -22,
    boxShadow: '0 10px 20px rgba(29,158,117,.35)',
  },
}
