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
 * would land on slides in from off-screen at the same rate, so
 * the swipe is a true push: one page pushes the other and no
 * white blank ever shows behind the outgoing page. The neighbours
 * a drag could land on are PRE-MOUNTED behind the current page
 * (parked one viewport off-screen, fixed chrome hidden, inert)
 * when the route changes — never during the drag. Mounting a
 * whole screen mid-gesture used to cost ~7ms of synchronous
 * main-thread work at lock (35x any other move), which on a real
 * iPhone stalls the drag for several frames while the finger
 * keeps moving, so the page jumped from ~10px to the finger's
 * mid-screen position in one frame. With the neighbours already
 * mounted, the lock move is two imperative style writes (~0.1ms),
 * exactly like every other move: both pages track the finger
 * continuously from lock to release, with no jump, no lag, no
 * pop-in. The preview is only visual: its fixed chrome (a second
 * bottom nav, pinned input bars, sheets) is hidden while it is a
 * preview, so only the current page's fixed chrome is ever
 * visible. Fixed chrome — the Coach input bar, sheets and
 * popups — stays put: each fixed descendant is pinned in place
 * (its viewport rect frozen, counter-translated) for the length
 * of the drag, because a transformed ancestor would otherwise
 * become its containing block and drop it to the bottom of the
 * page. The bottom nav is the exception: it is page chrome, not
 * viewport chrome, so it translates WITH the outgoing page
 * (aligned with the page's movement) instead of staying glued
 * to the viewport while the page slides away — a pinned nav
 * reads as detached, and Giannis reported exactly that
 * (2026-12-12: «δεν ακολουθεί ευθυγραμμισμένα την κίνηση της
 * σελίδας»). Its vertical position is still pinned (otherwise
 * bottom: 0 would drop it to the bottom of the whole page when
 * scrolled); only the horizontal counter-translate is skipped
 * for it, so it rides the page root's transform. The incoming
 * page brings its own nav when it mounts — the preview's nav
 * stays hidden mid-drag, so no second nav is ever visible. On release past the commit rules the navigation
 * runs through useNavTransition, which starts the incoming
 * page's slide from exactly where the dragged page ends (see
 * navTransition.js), so there is no jump between drag and slide — AND the outgoing page's slide travels the
 * same distance: the out keyframes in globals.css end at calc(0px - --vt-from-x), not at ±100%. The old code
 * slid the old snapshot the full viewport width while the incoming page only had the remaining distance left,
 * both in the same 280ms ease-out, so the two copies of the incoming page (the pre-mounted preview inside the
 * old snapshot + the new snapshot) separated by up to the whole drag distance mid-animation — the release
 * "jump"/tear Giannis reported on his iPhone (measured live: seam gap 0 -> 143px for a -144px drag). With the
 * distances matched, the seam between the two pages stays aligned through the whole release and the pages move
 * as one unit;
 * without the View Transitions API the two pages are first
 * animated to their end positions and the plain navigation runs
 * after, so the fresh mount swaps in at the same offsets. The preview's bottom nav is un-hidden and pinned to
 * the viewport bottom for that slide (see the fallback branch), so the nav rides the preview in instead of
 * popping in at the swap. Below
 * the rules the page snaps back with a short ease-out and the
 * preview slides back to its parked spot. At an edge with nowhere
 * to go the drag rubber-bands (0.35x) instead and no preview moves.
 *
 * A tab commit opens the incoming tab from ITS TOP: the scroll
 * (window + #root) is reset with the navigation (see resetScrollTop
 * in navTransition.js) — the VT path does it inside the transition's
 * update callback, the no-API path with the plain navigation after
 * the release slide. A back commit (swipe-back from a sub-page)
 * never resets: the browser's scroll restoration for that history
 * entry stays untouched. The outgoing page's offset is simply
 * discarded — nothing is remembered per tab.
 *
 * Tab order: Αρχική (/home) → Πρόοδος (/progress) → Gym (/gym) → Σεφ (/chef).
 * The Πρόοδος sub-pages (/progress/stats, /measurements,
 * /muscle-map, /weight) swipe back to the hub. Προφίλ has no
 * tab (user decision 2026-12-11 — it opens from the Γ avatar
 * in the header), so it is no longer a swipe destination.
 *
 * Gesture: touch only. A light swipe counts from 40px
 * horizontal, clearly dominant over vertical
 * (|dx| > |dy| * 1.2); a quick flick counts from 25px when it
 * lands within 300ms — EXCEPT when the touch started on a
 * tappable control (button, link, card): a short drift there is
 * a tap with a drifting thumb, not a swipe, so the flick rule
 * does not fire for it (a 30px rightward drift on a picker row
 * used to go back instead of opening the form); only a locked
 * drag (>= 40px) navigates from a control. The back arrow is
 * the exception — its tap IS back, so a flick on it still goes
 * back (the flick saves drifting taps whose click retargets off
 * the small button); back buttons carry data-flick="back" for
 * this. The ignore decision is made at the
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
 * still clicks normally. The guard retires on the next
 * touchstart only when that touch starts away from the swipe's
 * start/end point — a touch at the same point is the same thumb
 * bouncing, and retiring for it would let its click land on the
 * page the swipe just revealed, at the same point (after a back
 * navigation an exercise row sits exactly there, scroll
 * restored, and the form would reopen — the back-arrow loop);
 * a guard from a committed swipe also lives on for a settle
 * window after the new page mounts. Once a swipe is recognised
 * as horizontal, touchmove is prevented (non-passive listener)
 * so iOS Safari's own edge-swipe back/forward does not fire. A
 * mostly-vertical gesture is still a scroll and never
 * navigates. A locked drag that ends without navigating
 * started on a control re-fires the tap on release (see
 * refireTap in endGesture): the browser fires no synthetic
 * click after a preventDefaulted touchmove, so without it a
 * drifting tap would be dead — the 7ffd7f9 "no dead tap" fix
 * only removed the guard, it could not restore a click the
 * browser never fires. prefers-reduced-motion keeps the drag-follow
 * (direct manipulation) but the release slide falls back to
 * an instant change, same as tab taps.
 *
 * Pre-mounting the previews is safe: the preview is frontend-only (no
 * network calls in the preview), and every screen it can show
 * renders cleanly — the only effects among the preview targets
 * are GoalsMacros' 3-second auto-mode toast timer and
 * EditMeal's route-param reset, and neither screen is ever a
 * preview target (only the three tabs and the hub parents are).
 * The preview is inert besides rendering: pointer-events are
 * off, it is aria-hidden, and its fixed descendants are hidden
 * outright, so it can neither steal touches nor double-fire
 * anything while the current page stays live.
 */
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { flushSync } from 'react-dom'
import { useNavTransition, setSwipeDragOffset, clearNavFallback, resetScrollTop } from '../lib/navTransition'

// Tab pages in swipe order — Πρόοδος is a real tab now
// (/progress hub + /progress/* sub-pages, which swipe back to it).
// Προφίλ has no tab (it opens from the Γ avatar in the header).
const TAB_ROUTES = ['/home', '/progress', '/gym', '/chef']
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
  if (path.startsWith('/progress/')) return '/progress'
  if (path.startsWith('/calculators/')) return '/calculators'
  if (path.startsWith('/chef/')) return '/chef'
  if (path.startsWith('/gym/log/')) return '/gym/pick'
  if (path.startsWith('/gym/')) return '/gym'
  if (path.startsWith('/profile/')) return '/profile'
  if (path.startsWith('/meal-detail/')) return '/meals'
  return null
}

// The neighbours a drag from path could land on, pre-mounted
// behind the current page: the next/previous tab (no wrap), or
// the hierarchical parent on a sub-page. Mirrors previewPathFor
// below, but without a direction — both sides park at once, and
// the drag picks one.
function previewNeighbours(path) {
  const tabIdx = TAB_ROUTES.indexOf(path)
  if (tabIdx !== -1) {
    const out = []
    if (tabIdx > 0) out.push({ path: TAB_ROUTES[tabIdx - 1], dir: 'back' })
    if (tabIdx < TAB_ROUTES.length - 1) out.push({ path: TAB_ROUTES[tabIdx + 1], dir: 'forward' })
    return out
  }
  if (path === '/') return []
  const parent = backPreviewPath(path)
  return parent ? [{ path: parent, dir: 'back' }] : []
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
// page's fixed chrome is ever visible. A preview must also not
// claim to be the current page: its screen hardcodes its own
// active tab, so aria-current is stripped from its nav buttons
// (restored on unmount) and a global query for the active tab
// still reads the real page. The hiding is restored on unmount;
// the nodes are unmounted with the preview anyway, and a screen
// re-mounted for real gets its own styles.
function PreviewPage({ children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const hidden = []
    el.querySelectorAll('*').forEach((node) => {
      if (window.getComputedStyle(node).position === 'fixed') {
        hidden.push(node)
        // Save the inline display first: the bottom navs carry
        // display:grid inline, and overwriting it with 'none'
        // would destroy that value — restoring it later must put
        // 'grid' back, not fall through to block (which stacks the
        // nav buttons vertically). The no-VT release slide reads
        // this back to un-hide the preview's nav.
        node._swipeSavedDisplay = node.style.display
        node.style.display = 'none'
      }
    })
    const current = []
    el.querySelectorAll('[aria-current]').forEach((node) => {
      current.push([node, node.getAttribute('aria-current')])
      node.removeAttribute('aria-current')
    })
    return () => {
      hidden.forEach((node) => {
        if (node._swipeSavedDisplay) node.style.display = node._swipeSavedDisplay
        else node.style.removeProperty('display')
        delete node._swipeSavedDisplay
      })
      current.forEach(([node, value]) => {
        node.setAttribute('aria-current', value)
      })
    }
  }, [])
  return <div ref={ref}>{children}</div>
}

// The tappable control a touch started on (button, link, or an
// element with role=button), or null. A short drift there is a
// tap with a drifting thumb, not a swipe: the flick rule (25px
// within 300ms) must not fire for it — a 30px rightward drift on
// a picker row used to go back instead of opening the form. Only
// a locked drag (>= 40px, horizontal) navigates from a control.
// The back arrow is the exception: its tap IS back, so a flick
// on it still goes back — the flick saves drifting taps whose
// click retargets off the small button. Back buttons carry
// data-flick="back" for this.
function tappableControl(target) {
  if (!target || typeof target.closest !== 'function') return null
  return target.closest('button, a, [role="button"]')
}
function isTappableControl(target) {
  return !!tappableControl(target)
}
function isBackControl(target) {
  if (!target || typeof target.closest !== 'function') return false
  return !!target.closest('[data-flick="back"]')
}

// Hard ignore: touches starting here can never become a page
// swipe, decided at touchstart. Text entry (typing must never
// navigate) and horizontally scrollable containers (the swipe
// scrolls the element). Buttons and links are NOT hard-ignored:
// most of the middle of every screen is tappable, so ignoring
// them meant swipes only worked from the screen edges. A touch
// starting on a button, link or card is tracked like any other;
// if it becomes a locked drag (>= 40px) it navigates (and the
// synthetic click after it is swallowed by the click guard
// below), and if it stays a tap the click fires normally. A
// short flick from a control does NOT navigate — see
// isTappableControl above — except from a back button
// (data-flick="back"), whose tap is back.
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
  // The pre-mounted neighbour previews, keyed by path: the pages a
  // drag from here could land on, parked one viewport off-screen.
  // Filled by callback refs on the preview divs below; read
  // imperatively during a drag (never through React state, so a
  // drag never pays for a render).
  const previewNodesRef = useRef({})
  // True while a no-API release slide is animating before the
  // plain navigation runs — touches in that window are ignored.
  const committingRef = useRef(false)
  const commitTimerRef = useRef(null)
  // The one-shot click guard (see installClickGuard below). It
  // lives at component level, not in the effect closure: the
  // effect re-runs on navigation, after the guard is installed
  // but before the synthetic click arrives, so the guard must
  // outlive the effect run that created it.
  const clickGuardRef = useRef(null)
  // The re-fired tap's anti-double guard (see refireTap in
  // endGesture): after a locked drag that did not navigate
  // re-fires the tap on its control, a late browser click on the
  // same control must not double-fire it. Short-lived (100ms),
  // retires on any new touchstart (a deliberate tap), and
  // swallows only clicks inside that control — so it can never
  // block a tap elsewhere, unlike the click guard above.
  const tapGuardRef = useRef(null)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return

    const pageRoot = () => el.firstElementChild

    // Every fixed descendant of the page: while the page root
    // carries a transform it becomes their containing block, so
    // freeze each one's viewport rect (top + height, bottom off)
    // and counter-translate it on every move. The saved inline
    // styles are restored on release.
    //
    // The bottom nav is the exception to the counter-translate:
    // every bottom nav in the app is a <nav> element (the Coach
    // input bar, sheets and popups are <div>s), and the nav must
    // ride the page root's transform — translate WITH the page —
    // instead of being counter-translated back to viewport-fixed.
    // Its vertical position is still pinned by pinFixed below
    // (otherwise bottom: 0 would drop it to the bottom of the
    // whole page when scrolled); only the horizontal
    // counter-translate is skipped for it.
    const isBottomNav = (node) => node.tagName === 'NAV'
    const collectFixed = (page) => {
      const found = []
      if (!page || typeof page.querySelectorAll !== 'function') return found
      page.querySelectorAll('*').forEach((node) => {
        if (window.getComputedStyle(node).position === 'fixed') found.push(node)
      })
      return found
    }
    const pinFixed = (page, list) => {
      // The pinned top is measured in the page root's coordinate
      // space, not the viewport's: once the page root carries a
      // transform it becomes the fixed nodes' containing block, so
      // the node's offset from the page root's top is what must be
      // preserved — its viewport top minus the page root's own
      // viewport top. window.scrollY alone is not enough: #root
      // is itself a scroll container (overflow-x: hidden makes
      // overflow-y compute to auto), so a scrolled page can sit
      // window.scrollY + #root.scrollTop below the viewport, and
      // using only the window part throws the nav/input bar up
      // the screen by the inner amount (caught by the
      // MID-DRAG-BUTTON overflow check, which scrolls first).
      const pageTop = page ? page.getBoundingClientRect().top : 0
      list.forEach((node) => {
        const rect = node.getBoundingClientRect()
        node._swipeSaved = {
          top: node.style.top,
          bottom: node.style.bottom,
          height: node.style.height,
          translate: node.style.getPropertyValue('translate'),
        }
        node.style.top = `${rect.top - pageTop}px`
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
      // The bottom nav rides the page transform (no
      // counter-translate) — it moves with the page, aligned.
      // Every other pinned node is counter-translated back to
      // viewport-fixed.
      list.forEach((node) => {
        if (isBottomNav(node)) return
        node.style.setProperty('translate', `${-dx}px 0`)
      })
    }
    const clearDragVisuals = (page, list) => {
      if (!page) return
      page.style.transition = ''
      page.style.transform = ''
      page.style.willChange = ''
      unpinFixed(list || [])
    }

    // Move the pre-mounted preview with the finger: it is parked
    // one viewport off-screen in the swipe direction (base) and
    // slides in 1:1 as the outgoing page slides away, so the
    // two pages move together like a native push. Pure imperative
    // style writes — no React work during the drag.
    const applyPreview = (g, shownDx) => {
      if (!g.preview) return
      const pv = previewNodesRef.current[g.preview.path]
      if (!pv) return
      pv.style.transform = `translateX(${shownDx + g.preview.base}px)`
      pv.style.willChange = 'transform'
    }

    // Restore a preview to its parked spot after a snap-back (or a
    // cancelled snap): no transition, parked percentage transform,
    // top back to 0. The parked values are written imperatively
    // (they match the React style props), so a later React
    // re-render re-applying the same values is a no-op.
    const clearPreviewVisuals = (node, dir) => {
      if (!node) return
      node.style.transition = ''
      node.style.transform = dir === 'forward' ? 'translateX(100%)' : 'translateX(-100%)'
      node.style.top = '0px'
      node.style.willChange = ''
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
    // retires it at once ONLY when the touch starts away from the
    // swipe's start/end point (a deliberate tap elsewhere) — a
    // touch at (near) the same point is the same thumb bouncing
    // (or an impatient re-tap on the same control), and retiring
    // the guard for it would let its click land on the page the
    // swipe just revealed, at the same point: after a back
    // navigation the picker restores its scroll, so an exercise
    // row sits exactly at the back arrow's point and the form
    // would reopen (the back-arrow loop). A guard installed by a
    // swipe that just committed also lives on for a settle window
    // after the new page mounts (the timer is reset on location
    // change), because on a real phone the new page mounts slowly
    // and a late click must still be swallowed. A 350ms timer is
    // the backstop in case no click arrives.
    const removeClickGuard = () => {
      const guard = clickGuardRef.current
      if (!guard) return
      clickGuardRef.current = null
      if (guard.timer) window.clearTimeout(guard.timer)
      el.removeEventListener('click', guard.fn, true)
    }
    const installClickGuard = (x0, y0, x1, y1) => {
      if (clickGuardRef.current) return
      const fn = (e) => {
        e.preventDefault()
        e.stopPropagation()
        removeClickGuard()
      }
      const timer = window.setTimeout(() => removeClickGuard(), 350)
      // The swipe's start and end points: a later touch at (near)
      // either one is the same thumb bouncing, not a deliberate
      // tap elsewhere (see onTouchStart).
      clickGuardRef.current = { fn, timer, x0, y0, x1, y1 }
      el.addEventListener('click', fn, true)
    }

    // The re-fired tap's anti-double guard: refireTap below
    // dispatches the tap synchronously in the touchend handler,
    // before any late browser click can arrive — if the browser
    // does fire one a few ms later, this swallows it so the
    // control cannot fire twice (a double-fired picker row would
    // push the form twice and bring the back-arrow loop back).
    // It retires on ANY new touchstart (a deliberate tap always
    // has one; a synthetic click has none), lives only 100ms, and
    // swallows only clicks inside the fired control. The timer
    // only removes the guard it belongs to, so a newer guard is
    // never killed by a stale timer.
    const removeTapGuard = () => {
      const guard = tapGuardRef.current
      if (!guard) return
      tapGuardRef.current = null
      if (guard.timer) window.clearTimeout(guard.timer)
      el.removeEventListener('click', guard.fn, true)
    }
    const installTapGuard = (control) => {
      removeTapGuard()
      const guard = { fn: null, timer: null }
      guard.fn = (e) => {
        if (control.contains(e.target)) {
          e.preventDefault()
          e.stopPropagation()
          removeTapGuard()
        }
      }
      guard.timer = window.setTimeout(() => {
        if (tapGuardRef.current === guard) removeTapGuard()
      }, 100)
      tapGuardRef.current = guard
      el.addEventListener('click', guard.fn, true)
    }

    // A guard installed by a swipe that just committed lives on
    // for a settle window after the new page mounts: on a real
    // phone the new page mounts slowly (the picker renders 156
    // rows), and a late or bounced click at the swipe's point
    // would otherwise land on the revealed page — after a back
    // navigation the picker restores its scroll, so an exercise
    // row sits exactly at the back arrow's point and the form
    // would reopen (the back-arrow loop). This runs on every
    // location change while a guard is alive; a guard from a
    // snap-back (no navigation) keeps its original 350ms timer.
    const committedGuard = clickGuardRef.current
    if (committedGuard) {
      if (committedGuard.timer) window.clearTimeout(committedGuard.timer)
      committedGuard.timer = window.setTimeout(() => removeClickGuard(), 350)
    }

    // Snap the page back after a release that does not commit.
    // The preview, if one is active, slides back to its parked
    // spot with it. The timer only cleans up when no new gesture
    // has started meanwhile — a stale timer must never clear a
    // live drag.
    const snapBack = (g) => {
      const page = g.pageEl
      const pv = g.preview ? previewNodesRef.current[g.preview.path] : null
      if (pv) {
        pv.style.transition = `transform ${SNAP_BACK_MS}ms ease-out`
        pv.style.transform = `translateX(${g.preview.base}px)`
      }
      if (!page) {
        // No page (defensive): park the preview at once.
        if (pv) clearPreviewVisuals(pv, g.preview.dir)
        return
      }
      page.style.transition = `transform ${SNAP_BACK_MS}ms ease-out`
      page.style.transform = 'translateX(0px)'
      const timer = window.setTimeout(() => {
        if (pendingSnapRef.current && pendingSnapRef.current.timer === timer) pendingSnapRef.current = null
        if (gestureRef.current !== null) return
        if (pv) clearPreviewVisuals(pv, g.preview.dir)
        clearDragVisuals(page, g.pinned)
      }, SNAP_BACK_MS + 30)
      pendingSnapRef.current = { timer, page, pinned: g.pinned, previewNode: pv || null, previewDir: g.preview ? g.preview.dir : null }
    }

    const onTouchStart = (e) => {
      // A new touch is a deliberate gesture: retire the
      // re-fired-tap guard at once — its only job is a late
      // browser click with no touch behind it, so a real second
      // tap must never be swallowed by it.
      removeTapGuard()
      // A touch during a no-API release slide (the plain
      // navigation has not run yet) is ignored — the old page is
      // mid-flight and the new page is about to mount.
      if (committingRef.current) return
      // A new touch retires any pending click guard at once ONLY
      // when it starts away from the swipe's start/end point (a
      // deliberate tap elsewhere), and clears a still-running
      // fallback entrance animation so the drag-follow transform
      // is not overridden by it. A touch at (near) the same point
      // is the same thumb bouncing (or an impatient re-tap on the
      // same control): the guard stays, or the touch's click lands
      // on the page the swipe just revealed, at the same point —
      // after a back navigation an exercise row sits exactly there
      // (scroll restored) and the form would reopen.
      const pendingGuard = clickGuardRef.current
      if (pendingGuard) {
        const t0 = e.touches && e.touches[0]
        const near = (x, y) => x !== undefined && t0 && Math.abs(t0.clientX - x) <= 24 && Math.abs(t0.clientY - y) <= 24
        if (!t0 || (!near(pendingGuard.x0, pendingGuard.y0) && !near(pendingGuard.x1, pendingGuard.y1))) removeClickGuard()
      }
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
        if (snap.previewNode) clearPreviewVisuals(snap.previewNode, snap.previewDir)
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
        // Whether the touch started on a tappable control (a
        // short drift there is a tap, so the flick rule must not
        // fire for it) and whether it started on a back button
        // (data-flick="back" — the exception, its tap IS back).
        startedOnControl: isTappableControl(e.target),
        startedOnBack: isBackControl(e.target),
        // The control itself, for refireTap below: a locked drag
        // that does not navigate re-fires the tap on it.
        startControl: tappableControl(e.target),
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
        pinFixed(g.pageEl, g.pinned)
        // Pick the pre-mounted preview of the page this drag would
        // land on — it is already parked one viewport off-screen
        // in the swipe direction, so the drag pushes it in behind
        // the outgoing page instead of showing a white blank. No
        // React work here on purpose: mounting a whole screen
        // mid-gesture cost ~7ms of synchronous main-thread work
        // at lock (35x any other move) and made the page jump
        // mid-drag on a real iPhone. The only work is one style
        // write: the preview's top becomes the scroll offset at
        // lock time, so it covers the viewport while scrolled.
        // At the tab ends there is no target and nothing moves.
        const pPath = previewPathFor(location.pathname, dx)
        if (pPath) {
          const dir = dx < 0 ? 'forward' : 'back'
          const base = dir === 'forward' ? window.innerWidth : -window.innerWidth
          g.preview = { path: pPath, dir, base }
          const node = previewNodesRef.current[pPath]
          if (node) node.style.top = `${-g.pageEl.getBoundingClientRect().top}px`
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
      // A flick starting on a tappable control is a drifting tap,
      // not a swipe: only a locked drag (>= 40px) navigates from
      // there. The back arrow (data-flick="back") keeps its
      // flick — its tap IS back, so the flick must still fire
      // for it.
      const dt = Date.now() - g.startTime
      const isFlick = dt <= SWIPE_FLICK_MAX_MS && adx >= SWIPE_FLICK_MIN_DX
      const isSwipe = adx >= SWIPE_MIN_DX
      const target = dragTarget(location.pathname, dx)
      const flickCounts = !g.startedOnControl || g.startedOnBack
      const shouldNavigate = commit && ((flickCounts && isFlick) || isSwipe) && adx > ady * SWIPE_DOMINANCE && !!target
      // A committing swipe, or a real drag (locked and moved at
      // least the swipe threshold) that snapped back or had no
      // target: swallow the synthetic click that follows the
      // touch, or the control under the finger would fire as well
      // as the navigation (a flick never had a touchmove to
      // preventDefault, so the browser would click through). A
      // short drift below the swipe threshold installs no guard:
      // it is a tap with a drifting thumb, and its click must
      // still fire the control (a leftward 30px drift on a picker
      // row used to do nothing at all — dead tap).
      if (shouldNavigate || (g.locked && adx >= SWIPE_MIN_DX)) installClickGuard(g.startX, g.startY, t.clientX, t.clientY)
      if (!shouldNavigate) {
        // A locked drag that did not navigate started on a
        // control: the browser fires no synthetic click after a
        // preventDefaulted touchmove (proved live: even a 15px
        // drift on a row fires no click at all), so without this
        // the tap would be dead — the 7ffd7f9 "no dead tap" fix
        // only removed the guard, it could not restore a click
        // the browser never fires. Re-fire the tap on the control
        // when the finger is still over it, checked before the
        // snap-back while the drag transform still holds (the
        // control moved with the finger). elementFromPoint is
        // guarded: jsdom has none, so there the check is skipped
        // and the tap always re-fires. A guard installed above (a
        // real drag >= 40px) or left over from a previous swipe
        // swallows this when it must (a long drag is a swipe
        // attempt, not a tap; a bounce after a swipe-back must not
        // reopen the form), and a fresh tap guard is installed
        // after dispatching so a late browser click cannot
        // double-fire the control.
        if (g.locked && g.startControl) {
          const control = g.startControl
          if (control.isConnected) {
            const elAtPoint = typeof document.elementFromPoint === 'function'
              ? document.elementFromPoint(t.clientX, t.clientY)
              : null
            if (!elAtPoint || control.contains(elAtPoint)) {
              control.click()
              installTapGuard(control)
            }
          }
        }
        // If the re-fired tap navigated, the page is gone: no
        // snap-back (its element is detached now).
        if (g.locked && g.pageEl && g.pageEl.isConnected) snapBack(g)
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
      // with the pre-mounted preview already at the dragged offset
      // and the new snapshot slides in from the same offset, so the
      // push continues seamlessly — the preview unmounts with the
      // route change (it is no longer a neighbour of the new page).
      // Without the API the two pages are first animated to their
      // end positions (incoming at 0, outgoing fully off-screen)
      // and the plain navigation runs after, so the fresh mount
      // swaps in at the same offsets with no jump and no white
      // flash; data-nav-dir is set for consistency with the
      // transition path.
      if (typeof document.startViewTransition === 'function') {
        setSwipeDragOffset(g.shownDx)
        if (target.type === 'tab') navigate(target.to)
        else navigate(-1)
        return
      }
      const reduceMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduceMotion || !g.pageEl) {
        // A tab commit opens the tab from its top (resetScrollTop);
        // a back commit keeps the browser's scroll restoration.
        if (target.type === 'tab') resetScrollTop()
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
      // The nav rides the page to its end position with it; other
      // pinned chrome is counter-translated to stay viewport-fixed.
      g.pinned.forEach((node) => {
        if (isBottomNav(node)) return
        node.style.setProperty('translate', `${-finalDx}px 0`)
      })
      const pv = g.preview ? previewNodesRef.current[g.preview.path] : null
      if (pv) {
        // The preview's bottom nav is hidden while it is a preview
        // (PreviewPage hides every fixed descendant, so only the
        // current page's nav is visible mid-drag) — but for this
        // release slide it must ride the preview in: the preview
        // slides to 0 and the plain navigation then swaps in the
        // real page, whose nav sits at the same place. If the
        // preview's nav stayed hidden, the bottom bar would be
        // empty for the last stretch of the slide and the nav would
        // pop in at the swap. Un-hide it and pin it to the
        // viewport bottom in preview coordinates (the preview's
        // top edge sits at viewport y=0 — its top was set to
        // -pageTop at lock — so top = innerHeight - height), with
        // no horizontal counter-translate: it rides the preview's
        // transform exactly like the outgoing nav rides the page.
        // No cleanup needed: the preview unmounts with the route
        // change. (VT path only: the preview's nav stays hidden
        // there — the old and new snapshots meet at the seam, so
        // the old page's nav and the new page's nav are continuous
        // without it.)
        const pvNav = pv.querySelector('nav')
        if (pvNav) {
          // Restore the saved inline display (grid for the bottom
          // navs) — clearing it would fall through to block and
          // stack the buttons vertically.
          pvNav.style.display = pvNav._swipeSavedDisplay || ''
          const h = pvNav.getBoundingClientRect().height
          pvNav.style.top = `${window.innerHeight - h}px`
          pvNav.style.bottom = 'auto'
          pvNav.style.height = `${h}px`
        }
        pv.style.transition = `transform ${RELEASE_MS}ms ease-out`
        pv.style.transform = 'translateX(0px)'
      }
      document.documentElement.dataset.navDir = dir
      commitTimerRef.current = window.setTimeout(() => {
        commitTimerRef.current = null
        committingRef.current = false
        flushSync(() => {
          // A tab commit opens the tab from its top — reset here,
          // with the navigation, not when the release slide starts:
          // the outgoing page is still sliding then, and scrolling
          // it mid-slide would jump it vertically. The preview
          // already showed the neighbour from its top, so the
          // fresh mount at scroll 0 matches the slide's end. A
          // back commit (navigate(-1)) keeps scroll restoration.
          if (target.type === 'tab') resetScrollTop()
          if (target.type === 'tab') rawNavigate(target.to)
          else rawNavigate(-1)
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

  // The neighbour previews sit absolutely positioned inside
  // .swipe-nav (position: relative is its containing block),
  // parked one viewport off-screen in their swipe direction
  // (percentage transform, so a resize cannot strand them),
  // behind the current page (z-index -1 — the page roots are
  // opaque, so where the two overlap the current page wins and
  // a preview only shows in the strip a drag vacates).
  // pointer-events none and aria-hidden: they are visual only,
  // never interactive. A preview's transform is driven
  // imperatively during its drag (applyPreview) and restored to
  // the parked value after; its top is set to the scroll offset
  // at lock time, so it covers the viewport while scrolled.
  // They render from previewFor (same element App renders for
  // the route, same props), and re-render with App state like
  // any screen — they are never mounted during a drag, only
  // when the route changes.
  const neighbours = previewFor ? previewNeighbours(location.pathname) : []
  return (
    <div ref={wrapRef} className="swipe-nav">
      {children}
      {neighbours.map((n) => (
        <div
          key={n.path}
          ref={(node) => {
            if (node) previewNodesRef.current[n.path] = node
            else delete previewNodesRef.current[n.path]
          }}
          className="swipe-preview"
          data-preview-path={n.path}
          aria-hidden="true"
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', zIndex: -1, pointerEvents: 'none', transform: n.dir === 'forward' ? 'translateX(100%)' : 'translateX(-100%)' }}
        >
          <PreviewPage>{previewFor(n.path)}</PreviewPage>
        </div>
      ))}
    </div>
  )
}
