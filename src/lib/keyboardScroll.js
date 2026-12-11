// keyboardScroll.js — keep a focused text field visible above the iOS keyboard.
//
// On iOS Safari the on-screen keyboard overlays the bottom of the page
// instead of resizing it, so a field near the bottom (the Gym notes
// textarea, the WHR optional measurements) ends up hidden behind the
// keyboard while the user types. Nothing in the app handled this before:
// there was no scroll-into-view, no visualViewport listener and no
// keyboard-height handling anywhere.
//
// The fix has three parts, all driven from one global focus listener
// (installKeyboardScroll, called once from App) so no screen wires its
// own onFocus and no new field can be forgotten:
//
//  1. Pre-emptive scroll on focus: a field whose bottom sits below 55%
//     of the viewport is where the keyboard top will land, so it is
//     moved up to the 40% line right away, before the keyboard has
//     animated in (about 300ms on iOS).
//  2. Exact correction once the keyboard is open: window.visualViewport
//     shrinks by the keyboard height, so a resize listener re-adjusts
//     with the real visible height, and the page (or the Templates
//     sheet's own scroll area) gains exactly the keyboard height of
//     extra room at the bottom, so the lowest fields can rise at all.
//  3. Fixed UI rides up: the keyboard height is published as the
//     --keyboard-height CSS variable on <html>; the Coach input bar
//     (fixed above the bottom nav) and the Coach name-prompt dialog
//     lift by it, because window scrolling cannot move fixed elements.
//
// The scroll is instant (behavior auto), not smooth: iOS Safari runs
// its own scroll-to-input animation while the keyboard opens, and a
// smooth scroll would fight it. The adjust is idempotent — a field
// already clear of the keyboard is left alone — so desktop focus (no
// keyboard, no visualViewport shrink) never moves the page. Existing
// onFocus handlers (the draft-string typing pattern) are untouched:
// this only scrolls, it never changes values, focus or selection, and
// scrolling can never trigger a navigation (the swipe system only
// listens to touch gestures).

const KEYBOARD_MARGIN = 12
const KEYBOARD_OPEN_DELTA = 80
const PREEMPT_LINE = 0.55
const PREEMPT_TARGET = 0.40
const FOCUS_DELAY_MS = 350
const BLUR_CLEANUP_MS = 400
const PREEMPT_SCROLL_ROOM = 320

// A field that opens the keyboard: text-like inputs and textareas.
// Range sliders, checkboxes, buttons and read-only/disabled fields
// never open it and are ignored.
export function isTextField(el) {
  if (!el || el.nodeType !== 1) return false
  if (el.disabled || el.readOnly) return false
  const tag = el.tagName
  if (tag === 'TEXTAREA') return true
  if (tag !== 'INPUT') return false
  const type = (el.getAttribute('type') || 'text').toLowerCase()
  return ['text', 'number', 'email', 'tel', 'url', 'password', 'search', 'date', 'time', 'datetime-local', 'month', 'week'].indexOf(type) !== -1
}

function visualViewport() {
  if (typeof window === 'undefined') return null
  return window.visualViewport || null
}

// Visible height: the visual viewport while the keyboard is open,
// the window height otherwise (and on browsers without the API).
export function visibleHeight() {
  const vv = visualViewport()
  if (vv && typeof vv.height === 'number' && vv.height > 0) return vv.height
  if (typeof window === 'undefined') return 0
  return window.innerHeight
}

// Keyboard height in px, 0 when closed (or when the API is missing).
// The viewport only counts as shrunk by a keyboard past 80px, so a
// small resize (toolbar, rotation) never counts as a keyboard.
export function keyboardHeight() {
  if (typeof window === 'undefined') return 0
  const vv = visualViewport()
  if (!vv || typeof vv.height !== 'number' || !window.innerHeight) return 0
  const kb = window.innerHeight - vv.height
  return kb > KEYBOARD_OPEN_DELTA ? kb : 0
}

// Pure: px the page must scroll so rect clears the visible bottom
// (or top). Positive scrolls down, negative scrolls up, 0 is clear.
export function scrollDeltaFor(rect, viewHeight, margin) {
  const m = typeof margin === 'number' ? margin : KEYBOARD_MARGIN
  if (!rect || !viewHeight) return 0
  if (rect.bottom > viewHeight - m) return Math.ceil(rect.bottom - (viewHeight - m))
  if (rect.top < m) return Math.floor(rect.top - m)
  return 0
}

// Pure: pre-emptive delta while the keyboard is still closed, so the
// field's bottom clears the line the keyboard top will reach (55% of
// the viewport). The field ends up with its bottom at the 40% line.
export function preemptDeltaFor(rect, viewHeight) {
  if (!rect || !viewHeight) return 0
  const line = viewHeight * PREEMPT_LINE
  if (rect.bottom <= line) return 0
  return Math.ceil(rect.bottom - viewHeight * PREEMPT_TARGET)
}

// True when el sits inside a position:fixed container: window
// scrolling cannot move it, so it must ride up via --keyboard-height
// instead (Coach input bar, Coach name-prompt dialog).
function isInFixedContainer(el) {
  let node = el
  while (node && node.nodeType === 1) {
    let pos = ''
    try { pos = window.getComputedStyle(node).position } catch (e) { pos = '' }
    if (pos === 'fixed') return true
    node = node.parentElement
  }
  return false
}

// Nearest scrollable ancestor (the Templates sheet's scroll area is
// the case that matters). The document root is never returned: body
// and html are the window's scroller, handled by window.scrollBy.
// In a no-layout environment (jsdom) every scrollHeight is 0, so
// this returns null and the caller falls back to window.scrollBy.
function scrollableAncestor(el) {
  let node = el.parentElement
  while (node) {
    if (node !== document.body && node !== document.documentElement
      && node.scrollHeight > node.clientHeight + 4) {
      let oy = ''
      try { oy = window.getComputedStyle(node).overflowY } catch (e) { oy = '' }
      if (oy === 'auto' || oy === 'scroll') return node
    }
    node = node.parentElement
  }
  return null
}

function scrollByFor(el, dy) {
  if (!dy) return
  const scroller = scrollableAncestor(el)
  if (scroller) { scroller.scrollTop += dy; return }
  if (isInFixedContainer(el)) return
  try { window.scrollBy({ top: dy, behavior: 'auto' }) } catch (e) { /* older browsers */ }
}

// The lowest fields can only rise above the keyboard if their scroll
// container can scroll far enough: give it exactly the keyboard
// height of extra room at the bottom while the keyboard is open (a
// 320px estimate before it opens), and restore the original padding
// when the field blurs. The window case uses the body; a nested case
// (Templates sheet) uses its own scroll area.
let roomState = null
function ensureScrollRoom(el) {
  const scroller = scrollableAncestor(el)
  const node = scroller || (typeof document !== 'undefined' ? document.body : null)
  if (!node) return
  if (roomState && roomState.node !== node) restoreScrollRoom()
  if (!roomState) roomState = { node, prev: node.style.paddingBottom || '' }
  const kb = keyboardHeight()
  node.style.paddingBottom = (kb > 0 ? kb : PREEMPT_SCROLL_ROOM) + 'px'
}
function restoreScrollRoom() {
  if (!roomState) return
  roomState.node.style.paddingBottom = roomState.prev
  roomState = null
}

// Publish the keyboard height as --keyboard-height on <html> (0 /
// removed when closed). Fixed UI reads it: the Coach input bar lifts
// by it, the Coach name-prompt dialog pads by it.
function syncKeyboardChrome() {
  if (typeof document === 'undefined') return
  const kb = keyboardHeight()
  if (kb > 0) document.documentElement.style.setProperty('--keyboard-height', kb + 'px')
  else document.documentElement.style.removeProperty('--keyboard-height')
}

// One adjust pass for the field: exact correction against the real
// visible height while the keyboard is open, pre-emptive move while
// it is still closed. No-op when the field is already clear.
function adjustField(el) {
  if (!el || !el.isConnected) return
  const rect = el.getBoundingClientRect()
  const kb = keyboardHeight()
  if (kb > 0) {
    const dy = scrollDeltaFor(rect, visibleHeight())
    if (dy !== 0) scrollByFor(el, dy)
    return
  }
  const dy = preemptDeltaFor(rect, window.innerHeight)
  if (dy !== 0) scrollByFor(el, dy)
}

let active = null
let blurTimer = null

function onVvResize() {
  if (!active) return
  const el = active.el
  if (!el.isConnected) { releaseActive(); return }
  syncKeyboardChrome()
  if (keyboardHeight() > 0) {
    // Keyboard open (or still animating): exact correction with the
    // real visible height, and keep the scroll room at the keyboard
    // height.
    ensureScrollRoom(el)
    adjustField(el)
    return
  }
  // Keyboard closed while the field is still focused: drop the
  // chrome and the scroll room, but leave the scroll position alone
  // — the field is visible again, and a pre-emptive move now would
  // yank the page for no reason.
  restoreScrollRoom()
}

function releaseActive() {
  if (!active) return
  if (active.timer) clearTimeout(active.timer)
  const vv = visualViewport()
  if (vv && vv.removeEventListener) {
    try { vv.removeEventListener('resize', onVvResize) } catch (e) { /* older browsers */ }
  }
  active = null
  restoreScrollRoom()
}

// Focus a text field: pre-emptive scroll now, exact re-adjust after
// the keyboard animation (~350ms), and live re-adjust on every
// visualViewport resize while it stays focused. Safe to call on any
// element (non-text elements are a no-op). Returns a cleanup.
export function scrollFieldIntoView(el) {
  if (!isTextField(el)) return () => {}
  if (blurTimer) { clearTimeout(blurTimer); blurTimer = null }
  releaseActive()
  syncKeyboardChrome()
  ensureScrollRoom(el)
  adjustField(el)
  const timer = setTimeout(() => {
    if (active && active.el === el) {
      syncKeyboardChrome()
      ensureScrollRoom(el)
      adjustField(el)
    }
  }, FOCUS_DELAY_MS)
  const vv = visualViewport()
  if (vv && vv.addEventListener) {
    try { vv.addEventListener('resize', onVvResize) } catch (e) { /* older browsers */ }
  }
  active = { el, timer }
  return () => { if (active && active.el === el) releaseActive() }
}

// Install the global focus listener once (App calls this in an
// effect). focusin catches every text input/textarea in the app, so
// no screen wires its own onFocus for this. Returns a cleanup that
// removes the listeners and restores the page chrome.
let installed = null
export function installKeyboardScroll() {
  if (typeof document === 'undefined') return () => {}
  if (installed) return installed
  const onFocusIn = (e) => {
    if (isTextField(e.target)) scrollFieldIntoView(e.target)
    else releaseActive()
  }
  const onFocusOut = () => {
    // Focus moving between two text fields fires focusout then
    // focusin at once; the focusin cancels this cleanup. Otherwise
    // the keyboard is closing — drop the chrome after its animation.
    if (blurTimer) clearTimeout(blurTimer)
    blurTimer = setTimeout(() => {
      blurTimer = null
      releaseActive()
      syncKeyboardChrome()
    }, BLUR_CLEANUP_MS)
  }
  document.addEventListener('focusin', onFocusIn)
  document.addEventListener('focusout', onFocusOut)
  installed = () => {
    document.removeEventListener('focusin', onFocusIn)
    document.removeEventListener('focusout', onFocusOut)
    if (blurTimer) { clearTimeout(blurTimer); blurTimer = null }
    releaseActive()
    syncKeyboardChrome()
    installed = null
  }
  return installed
}
