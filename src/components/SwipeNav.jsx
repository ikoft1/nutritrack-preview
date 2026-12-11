/**
 * SwipeNav.jsx — goNutriTrack · interactive swipe between pages
 *
 * One wrapper around the routes. A horizontal swipe moves to the
 * next/previous tab on a top-level tab page; on any other page a
 * swipe right goes back. No wrapping past the first/last tab.
 *
 * The page follows the finger during the drag: once the gesture
 * locks as horizontal, the current page translates 1:1 with the
 * finger (transform only, GPU-friendly) — and the page the drag
 * would land on is mounted live behind it, sliding in from
 * off-screen at the same rate, so the swipe is a true push: one
 * page pushes the other and no white blank ever shows behind the
 * outgoing page. The preview is only visual: it mounts when the
 * drag locks, unmounts on release, and its fixed chrome (a second
 * bottom nav, pinned input bars, sheets) is hidden while it is a
 * preview, so only the current page's fixed chrome is ever
 * visible. Fixed chrome — the bottom nav, the Coach input bar,
 * sheets and popups — stays put: each fixed descendant is pinned
 * in place (its viewport rect frozen, counter-translated) for
 * the length of the drag, because a transformed ancestor would
 * otherwise become its containing block and drop it to the bottom
 * of the page. On release past the commit rules the navigation
 * runs through useNavTransition, which starts the incoming
 * page's slide from exactly where the dragged page ends (see
 * navTransition.js), so there is no jump between drag and slide;
 * without the View Transitions API the two pages are first
 * animated to their end positions and the plain navigation runs
 * after, so the fresh mount swaps in at the same offsets. Below
 * the rules the page snaps back with a short ease-out and the
 * preview unmounts. At an edge with nowhere to go the drag
 * rubber-bands (0.35x) instead and no preview mounts.
 *
 * Tab order: Αρχική (/home) → Σεφ (/chef) → Προφίλ (/profile).
 * Στατιστικά has no route (presentational tab only), so swiping
 * skips it; the [+] FAB is a button, not a page.
 *
 * Gesture: touch only. A light swipe counts from 40px
 * horizontal, clearly dominant over vertical
 * (|dx| > |dy| * 1.2); a quick flick counts from 25px when it
 * lands within 300ms. The ignore decision is made at the
 * gesture outcome, not at touchstart: only touches starting
 * on text inputs, textareas, selects, inside a horizontally
 * scrollable container, or on any fixed chrome are ignored
 * outright (typing and scrolling must never navigate). A swipe
 * starting on a button, link or card navigates when it is
 * clearly a swipe — most of the middle of every screen is
 * tappable, so ignoring those starts meant swipes only worked
 * from the screen edges. When a swipe does navigate (or a
 * locked drag ends), the synthetic click Safari/Chrome fires
 * after the touch is swallowed by a one-shot capture guard, so
 * the button under the finger never also fires; a plain tap
 * still clicks normally, and the guard retires on the next
 * touchstart. Once a swipe is recognised as horizontal,
 * touchmove is prevented (non-passive listener) so iOS
 * Safari's own edge-swipe back/forward does not fire. A
 * mostly-vertical gesture is still a scroll and never
 * navigates. prefers-reduced-motion keeps the drag-follow
 * (direct manipulation) but the release slide falls back to
 * an instant change, same as tab taps.
 *
 * The preview mount is safe: the preview is frontend-only (no
 * network calls in the preview), and every screen it can show
 * mounts cleanly — the only effects among the preview targets
 * are GoalsMacros' 3-second auto-mode toast timer and
 * EditMeal's route-param reset, and neither screen is ever a
 * preview target (only the three tabs and the hub parents are).
 * The preview is inert besides rendering: pointer-events are
 * off, it is aria-hidden, and its fixed descendants are hidden
 * outright, so it can neither steal touches nor double-fire
 * anything while the current page stays live.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { flushSync } from 'react-dom'
import { useNavTransition, setSwipeDragOffset, clearNavFallback } from '../lib/navTransition'

// Tab pages in swipe order — Στατιστικά is skipped (no route).
const TAB_ROUTES = ['/home', '/chef', '/profile']
const SWIPE_MIN_DX = 40
const SWIPE_DOMINANCE = 1.2
const SWIPE_FLICK_MIN_DX = 25
const SWIPE_FLICK_MAX_MS = 300
const SWIPE_LOCK_DX = 10
// Rubber-band factor when the drag has nowhere to go.
const SWIPE_RESISTANCE = 0.35
const SNAP_BACK_MS = 200
// Release slide used when the View Transitions API is absent
// (older iOS Safari): both pages animate to their end positions
// before the plain navigation runs.
const RELEASE_MS = 280

// The hierarchical parent a swipe-right (back) drag would land
// on from a sub-page, or null when the page is not a known
// sub-page. Mirrors the tab order: the parent is the page the
// back button or the swipe would take the user to.
function backPreviewPath(path) {
  if (path === '/coach') return '/chef'
  if (path.startsWith('/calculators/')) return '/calculators'
  if (path.startsWith('/chef/')) return '/chef'
  if (path.startsWith('/profile/')) return '/profile'
  if (path.startsWith('/meal-detail/')) return '/meals'
  return null
}

// The page the live preview shows for a drag in direction dx
// from path, or null when there is nothing in that direction.
// Tab swipes preview the next/previous tab (no wrap, no preview
// at the ends); a swipe right on a sub-page previews its parent.
function previewPathFor(path, dx) {
  const tabIdx = TAB_ROUTES.indexOf(path)
  if (tabIdx !== -1) {
    if (dx < 0 && tabIdx < TAB_ROUTES.length - 1) return TAB_ROUTES[tabIdx + 1]
    if (dx > 0 && tabIdx > 0) return TAB_ROUTES[tabIdx - 1]
    return null
  }
  if (path === '/') return null
  if (dx > 0) return backPreviewPath(path)
  return null
}

// The live preview of the page a drag would land on. It renders
// the real screen (same element App renders for the route) but
// inert: pointer-events are off on the wrapper, and every fixed
// descendant — a second bottom nav, the Coach input bar, sheets
// and popups — is hidden before paint, so only the current
// page's fixed chrome is ever visible. The hiding is restored
// on unmount; the nodes are unmounted with the preview anyway,
// and a screen re-mounted for real gets its own styles.
function PreviewPage({ children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const hidden = []
    el.querySelectorAll('*').forEach((node) => {
      if (window.getComputedStyle(node).position === 'fixed') {
        hidden.push(node)
        node.style.display = 'none'
      }
    })
    return () => {
      hidden.forEach((node) => {
        node.style.removeProperty('display')
      })
    }
  }, [])
  return <div ref={ref}>{children}</div>
}

// Hard ignore: touches starting here can never become a page
// swipe, decided at touchstart. Text entry (typing must never
// navigate) and horizontally scrollable containers (the swipe
// scrolls the element). Buttons and links are NOT hard-ignored:
// most of the middle of every screen is tappable, so ignoring
// them meant swipes only worked from the screen edges. A touch
// starting on a button, link or card is tracked like any other;
// if it becomes a clear swipe it navigates (and the synthetic
// click after it is swallowed by the click guard below), and if
// it stays a tap the click fires normally.
function isHardIgnoredTarget(target, root) {
  if (!target || typeof target.closest !== 'function') return false
  // Text entry: typing must never navigate.
  if (target.closest('input, textarea, select, [contenteditable="true"]')) return true
  // Fixed chrome (bottom nav, pinned input bar, sheets, popups)
  // never starts a page drag — the gesture belongs to the overlay.
  let node = target
  while (node && node !== root) {
    if (node.nodeType === 1 && window.getComputedStyle(node).position === 'fixed') return true
    node = node.parentElement
  }
  // Horizontally scrollable containers: the swipe scrolls them.
  node = target
  while (node && node !== root) {
    if (node.scrollWidth > node.clientWidth + 1) {
      const overflowX = window.getComputedStyle(node).overflowX
      if (overflowX === 'auto' || overflowX === 'scroll') return true
    }
    node = node.parentElement
  }
  return false
}

// The navigation a drag in direction dx would trigger from path,
// or null when there is nothing in that direction (end of the
// tabs, swipe left on a sub-page, the index page). Mirrors the
// release decision, so the drag can rubber-band at the edges.
function dragTarget(path, dx) {
  const tabIdx = TAB_ROUTES.indexOf(path)
  if (tabIdx !== -1) {
    if (dx < 0 && tabIdx < TAB_ROUTES.length - 1) return { type: 'tab', to: TAB_ROUTES[tabIdx + 1] }
    if (dx > 0 && tabIdx > 0) return { type: 'tab', to: TAB_ROUTES[tabIdx - 1] }
    return null
  }
  if (path === '/') return null
  if (dx > 0) return { type: 'back' }
  return null
}

export default function SwipeNav({ children, previewFor }) {
  const navigate = useNavTransition()
  const location = useLocation()
  const rawNavigate = useNavigate()
  const wrapRef = useRef(null)
  const gestureRef = useRef(null)
  const pendingSnapRef = useRef(null)
  // The live preview: { path, dir, top } while a drag is locked
  // with somewhere to go, null otherwise. top is the window
  // scroll offset at lock time, so the preview shows the same
  // slice of its page as the outgoing page shows of its own.
  const [preview, setPreview] = useState(null)
  const previewRef = useRef(null)
  // True while a no-API release slide is animating before the
  // plain navigation runs — touches in that window are ignored.
  const committingRef = useRef(false)
  const commitTimerRef = useRef(null)
  // previewFor is re-created by App on every render, so the
  // effect closure would go stale; keep the latest in a ref.
  const previewForRef = useRef(previewFor)
  previewForRef.current = previewFor
  // The one-shot click guard (see installClickGuard below). It
  // lives at component level, not in the effect closure: the
  // effect re-runs on navigation, after the guard is installed
  // but before the synthetic click arrives, so the guard must
  // outlive the effect run that created it.
  const clickGuardRef = useRef(null)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return

    const pageRoot = () => el.firstElementChild

    // Every fixed descendant of the page: while the page root
    // carries a transform it becomes their containing block, so
    // freeze each one's viewport rect (top + height, bottom off)
    // and counter-translate it on every move. The saved inline
    // styles are restored on release.
    const collectFixed = (page) => {
      const found = []
      if (!page || typeof page.querySelectorAll !== 'function') return found
      page.querySelectorAll('*').forEach((node) => {
        if (window.getComputedStyle(node).position === 'fixed') found.push(node)
      })
      return found
    }
    const pinFixed = (list) => {
      // The pinned top is measured in the page root's coordinate
      // space, not the viewport's: once the page root carries a
      // transform it becomes the fixed nodes' containing block, so
      // the scroll offset must be added back — otherwise a drag
      // started while scrolled down throws the nav/input bar up
      // the screen by the scroll amount (caught by the
      // MID-DRAG-BUTTON overflow check, which scrolls first).
      const scrollY = window.scrollY || 0
      list.forEach((node) => {
        const rect = node.getBoundingClientRect()
        node._swipeSaved = {
          top: node.style.top,
          bottom: node.style.bottom,
          height: node.style.height,
          translate: node.style.getPropertyValue('translate'),
        }
        node.style.top = `${rect.top + scrollY}px`
        node.style.bottom = 'auto'
        node.style.height = `${rect.height}px`
      })
    }
    const unpinFixed = (list) => {
      list.forEach((node) => {
        const saved = node._swipeSaved
        if (!saved) return
        if (saved.top) node.style.top = saved.top; else node.style.removeProperty('top')
        if (saved.bottom) node.style.bottom = saved.bottom; else node.style.removeProperty('bottom')
        if (saved.height) node.style.height = saved.height; else node.style.removeProperty('height')
        if (saved.translate) node.style.setProperty('translate', saved.translate); else node.style.removeProperty('translate')
        delete node._swipeSaved
      })
    }
    const applyDrag = (page, list, dx) => {
      page.style.transform = `translateX(${dx}px)`
      page.style.willChange = 'transform'
      list.forEach((node) => node.style.setProperty('translate', `${-dx}px 0`))
    }
    const clearDragVisuals = (page, list) => {
      if (!page) return
      page.style.transition = ''
      page.style.transform = ''
      page.style.willChange = ''
      unpinFixed(list || [])
    }

    // Move the live preview with the finger: it starts one
    // viewport off-screen in the swipe direction (base) and
    // slides in 1:1 as the outgoing page slides away, so the
    // two pages move together like a native push.
    const applyPreview = (g, shownDx) => {
      const pv = previewRef.current
      if (!pv || !g.preview) return
      pv.style.transform = `translateX(${shownDx + g.preview.base}px)`
      pv.style.willChange = 'transform'
    }

    // One-shot click guard: after a swipe that started on a button,
    // link or card, Safari/Chrome still fire a synthetic click on
    // release (a flick with no touchmove never had a touchmove to
    // preventDefault, so the browser would click through to the
    // control). The guard swallows that one click in the capture
    // phase — before the button's own handler — then removes
    // itself. It is installed on the wrapper, so it survives the
    // navigation (the wrapper never remounts), and the effect
    // cleanup below deliberately never touches it. A new touchstart
    // retires it at once, so a fast second tap is never blocked,
    // and a 350ms timer is the backstop in case no click arrives.
    const removeClickGuard = () => {
      const guard = clickGuardRef.current
      if (!guard) return
      clickGuardRef.current = null
      if (guard.timer) window.clearTimeout(guard.timer)
      el.removeEventListener('click', guard.fn, true)
    }
    const installClickGuard = () => {
      if (clickGuardRef.current) return
      const fn = (e) => {
        e.preventDefault()
        e.stopPropagation()
        removeClickGuard()
      }
      const timer = window.setTimeout(() => removeClickGuard(), 350)
      clickGuardRef.current = { fn, timer }
      el.addEventListener('click', fn, true)
    }

    // Snap the page back after a release that does not commit.
    // The preview, if one is mounted, slides back off-screen
    // with it and unmounts when the snap finishes. The timer
    // only cleans up when no new gesture has started meanwhile —
    // a stale timer must never clear a live drag.
    const snapBack = (g) => {
      const page = g.pageEl
      if (g.preview && previewRef.current) {
        const pv = previewRef.current
        pv.style.transition = `transform ${SNAP_BACK_MS}ms ease-out`
        pv.style.transform = `translateX(${g.preview.base}px)`
      }
      if (!page) {
        // No page (defensive — the preview only ever mounts
        // together with a locked page): drop it at once.
        setPreview(null)
        return
      }
      page.style.transition = `transform ${SNAP_BACK_MS}ms ease-out`
      page.style.transform = 'translateX(0px)'
      const timer = window.setTimeout(() => {
        if (pendingSnapRef.current && pendingSnapRef.current.timer === timer) pendingSnapRef.current = null
        if (gestureRef.current !== null) return
        setPreview(null)
        clearDragVisuals(page, g.pinned)
      }, SNAP_BACK_MS + 30)
      pendingSnapRef.current = { timer, page, pinned: g.pinned }
    }

    const onTouchStart = (e) => {
      // A touch during a no-API release slide (the plain
      // navigation has not run yet) is ignored — the old page is
      // mid-flight and the new page is about to mount.
      if (committingRef.current) return
      // A new touch retires any pending click guard at once (the
      // synthetic click from a previous swipe has already fired by
      // now, and a deliberate new tap must never be swallowed), and
      // clears a still-running fallback entrance animation so the
      // drag-follow transform is not overridden by it.
      removeClickGuard()
      clearNavFallback()
      // A snap-back still animating from the previous gesture:
      // cancel it and restore that drag's visuals at once, so the
      // new gesture starts from clean styles and its own pinning
      // saves the true originals — and drop the transition so the
      // new drag tracks the finger 1:1 instead of lagging 200ms.
      if (pendingSnapRef.current) {
        window.clearTimeout(pendingSnapRef.current.timer)
        const snap = pendingSnapRef.current
        pendingSnapRef.current = null
        setPreview(null)
        clearDragVisuals(snap.page, snap.pinned)
      }
      const touches = e.touches
      if (!touches || touches.length !== 1) {
        // Multi-touch mid-drag (pinch): abandon the drag and let
        // the page settle instead of leaving it translated.
        const g = gestureRef.current
        if (g && g.locked && g.pageEl) snapBack(g)
        gestureRef.current = null
        return
      }
      const t = touches[0]
      gestureRef.current = {
        startX: t.clientX,
        startY: t.clientY,
        startTime: Date.now(),
        ignored: isHardIgnoredTarget(e.target, el),
        locked: false,
        pageEl: null,
        pinned: [],
        shownDx: 0,
        // { path, dir, base } once the live preview is mounted.
        preview: null,
      }
    }

    const onTouchMove = (e) => {
      const g = gestureRef.current
      const touches = e.touches
      if (!g || g.ignored || !touches || touches.length !== 1) return
      const t = touches[0]
      const dx = t.clientX - g.startX
      const dy = t.clientY - g.startY
      if (!g.locked && Math.abs(dx) > SWIPE_LOCK_DX && Math.abs(dx) > Math.abs(dy) * SWIPE_DOMINANCE) {
        g.locked = true
        g.pageEl = pageRoot()
        g.pinned = collectFixed(g.pageEl)
        // Pin first (rects are still pre-transform), then translate.
        pinFixed(g.pinned)
        // Mount the live preview of the page this drag would land
        // on, one viewport off-screen in the swipe direction, so
        // the drag pushes it in behind the outgoing page instead
        // of showing a white blank. Mounted synchronously
        // (flushSync) so it exists before this touchmove paints;
        // at the tab ends there is no target and nothing mounts.
        const pPath = previewPathFor(location.pathname, dx)
        const renderPreview = previewForRef.current
        if (pPath && renderPreview) {
          const dir = dx < 0 ? 'forward' : 'back'
          const base = dir === 'forward' ? window.innerWidth : -window.innerWidth
          g.preview = { path: pPath, dir, base }
          flushSync(() => setPreview({ path: pPath, dir, top: window.scrollY || 0 }))
        }
      }
      if (!g.locked) return
      e.preventDefault()
      // Follow the finger 1:1 when the drag has somewhere to go;
      // rubber-band when it does not, so the edge resists. Whole
      // pixels keep the transform exact (and testable).
      const target = dragTarget(location.pathname, dx)
      const shownDx = Math.round(target ? dx : dx * SWIPE_RESISTANCE)
      g.shownDx = shownDx
      if (g.pageEl) applyDrag(g.pageEl, g.pinned, shownDx)
      // The preview slides in at the same rate as the outgoing
      // page slides away (its base offset already puts it one
      // viewport off-screen).
      applyPreview(g, shownDx)
    }

    const endGesture = (e, commit) => {
      const g = gestureRef.current
      gestureRef.current = null
      if (!g || g.ignored) return
      const touches = e.changedTouches
      if (!touches || touches.length === 0) {
        if (g.locked && g.pageEl) snapBack(g)
        return
      }
      const t = touches[0]
      const dx = t.clientX - g.startX
      const dy = t.clientY - g.startY
      const adx = Math.abs(dx)
      const ady = Math.abs(dy)
      // A light swipe counts from 40px; a quick flick counts from
      // 25px when it lands within 300ms. Either way the movement
      // must stay clearly horizontal, so a scroll never navigates.
      const dt = Date.now() - g.startTime
      const isFlick = dt <= SWIPE_FLICK_MAX_MS && adx >= SWIPE_FLICK_MIN_DX
      const isSwipe = adx >= SWIPE_MIN_DX
      const target = dragTarget(location.pathname, dx)
      const shouldNavigate = commit && (isFlick || isSwipe) && adx > ady * SWIPE_DOMINANCE && !!target
      // A locked drag or a committing swipe started on a button,
      // link or card: swallow the synthetic click that follows the
      // touch, or the control under the finger would fire as well
      // as the navigation (a flick never had a touchmove to
      // preventDefault, so the browser would click through).
      if (g.locked || shouldNavigate) installClickGuard()
      if (!shouldNavigate) {
        if (g.locked && g.pageEl) snapBack(g)
        return
      }
      // Commit: hand the dragged offset to the view transition so
      // the incoming page starts exactly where the dragged page
      // ends — no jump between the drag and the slide. The offset
      // is the last painted one (g.shownDx), not the raw release
      // delta, so it matches the page's position on screen; a
      // flick with no touchmove never translated, so its offset
      // is 0 and the slide starts off-screen as usual. The drag
      // transform and pins die with the old page; nothing to clean.
      //
      // With the View Transitions API the old snapshot is taken
      // with the live preview already at the dragged offset and
      // the new snapshot slides in from the same offset, so the
      // push continues seamlessly — the preview is unmounted in
      // the same flush as the navigation. Without the API the two
      // pages are first animated to their end positions (incoming
      // at 0, outgoing fully off-screen) and the plain navigation
      // runs after, so the fresh mount swaps in at the same
      // offsets with no jump and no white flash; data-nav-dir is
      // set for consistency with the transition path.
      if (typeof document.startViewTransition === 'function') {
        setSwipeDragOffset(g.shownDx)
        setPreview(null)
        if (target.type === 'tab') navigate(target.to)
        else navigate(-1)
        return
      }
      const reduceMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduceMotion || !g.pageEl) {
        setPreview(null)
        if (target.type === 'tab') rawNavigate(target.to)
        else rawNavigate(-1)
        return
      }
      const vw = window.innerWidth
      const dir = g.preview ? g.preview.dir : (dx < 0 ? 'forward' : 'back')
      const finalDx = dir === 'forward' ? -vw : vw
      const page = g.pageEl
      committingRef.current = true
      page.style.transition = `transform ${RELEASE_MS}ms ease-out`
      page.style.transform = `translateX(${finalDx}px)`
      g.pinned.forEach((node) => node.style.setProperty('translate', `${-finalDx}px 0`))
      if (previewRef.current) {
        previewRef.current.style.transition = `transform ${RELEASE_MS}ms ease-out`
        previewRef.current.style.transform = 'translateX(0px)'
      }
      document.documentElement.dataset.navDir = dir
      commitTimerRef.current = window.setTimeout(() => {
        commitTimerRef.current = null
        committingRef.current = false
        flushSync(() => {
          if (target.type === 'tab') rawNavigate(target.to)
          else rawNavigate(-1)
          setPreview(null)
        })
      }, RELEASE_MS + 30)
    }

    const onTouchEnd = (e) => endGesture(e, true)
    const onTouchCancel = (e) => endGesture(e, false)

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchCancel, { passive: true })
    return () => {
      if (commitTimerRef.current) window.clearTimeout(commitTimerRef.current)
      commitTimerRef.current = null
      committingRef.current = false
      if (pendingSnapRef.current) window.clearTimeout(pendingSnapRef.current.timer)
      pendingSnapRef.current = null
      const g = gestureRef.current
      gestureRef.current = null
      if (g && g.locked && g.pageEl) clearDragVisuals(g.pageEl, g.pinned)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchCancel)
    }
  }, [navigate, rawNavigate, location.pathname])

  // The preview sits absolutely positioned inside .swipe-nav
  // (position: relative is its containing block) at the scroll
  // offset the drag locked at, one viewport off-screen in the
  // swipe direction, behind the current page (z-index -1 — the
  // page roots are opaque, so where the two overlap the current
  // page wins and the preview only shows in the strip the drag
  // vacates). pointer-events none and aria-hidden: it is a
  // visual only, never interactive. Its transform is driven
  // imperatively during the drag (applyPreview), never by React.
  return (
    <div ref={wrapRef} className="swipe-nav">
      {children}
      {preview && previewFor && (
        <div
          ref={previewRef}
          className="swipe-preview"
          aria-hidden="true"
          style={{ position: 'absolute', top: preview.top, left: 0, width: '100%', zIndex: -1, pointerEvents: 'none' }}
        >
          <PreviewPage>{previewFor(preview.path)}</PreviewPage>
        </div>
      )}
    </div>
  )
}
