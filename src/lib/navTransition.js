/**
 * navTransition.js — goNutriTrack · direction-aware page slide
 *
 * One hook for every in-app navigation: useNavTransition() wraps
 * useNavigate() and runs each navigation inside
 * document.startViewTransition (when the browser supports it),
 * so the page change slides instead of jumping. Direction is
 * inferred from the route ranks below and stored as
 * data-nav-dir="forward" | "back" on <html> before the
 * navigation, so the keyframes in globals.css slide the new
 * page in from the right (forward) or the left (back).
 * Browsers without the API (older iOS Safari, jsdom) fall back
 * to an instant navigation — nothing breaks.
 *
 * Why a manual startViewTransition instead of React Router's
 * viewTransition option: the router's navigate() ignores
 * options for delta navigations (navigate(-1) calls
 * history.go() directly), so back buttons could never animate
 * that way. Wrapping here covers push, replace and back with
 * one code path. The update runs inside flushSync so the new
 * page is committed before the browser takes its snapshot.
 *
 * Rank: tab pages count by tab order (Σήμερα 0, Gym 1, Σεφ 2);
 * every other page ranks just above its parent tab, deeper
 * pages higher — so entering a sub-page is always forward and
 * leaving one is always back. Στατιστικά has no route and is
 * skipped, same as the swipe order. Προφίλ has no tab; its
 * pages rank just above the Σεφ tab, so entering Profile is
 * forward and leaving it is back.
 *
 * Interactive swipe: SwipeNav hands the dragged offset (px,
 * signed) to setSwipeDragOffset() just before navigating, and
 * the next navigation starts its in-animation from
 * calc(±100% + offset) via the --vt-from-x variable, so the
 * incoming page begins exactly where the dragged page ends
 * (the seam between the two pages stays aligned while both
 * slide). The offset is consumed synchronously by that one
 * navigation; a snap-back never sets it, so it can never leak
 * into a tap or back-button navigation. Non-drag navigations
 * set the variable to the plain ±100% instead.
 *
 * Browsers without the API (older iOS Safari) do not get an
 * instant change any more: the fallback branch below sets
 * data-nav-fallback="forward" | "back" on <html> before the
 * navigation, and the matching rules in globals.css slide the
 * incoming page in on mount, starting from the same --vt-from-x
 * (plain ±100% for taps, calc(±100% + dragged px) for a swipe
 * commit), so the release is smooth there too. A
 * generation-counted timer clears the attribute ~320ms after
 * the navigation, so a later mount (browser back, remount) does
 * not animate with a stale direction; a drag starting on the
 * new page clears it at once (clearNavFallback, called from
 * SwipeNav's touchstart) so the drag-follow transform is not
 * overridden by the still-running entrance animation.
 * prefers-reduced-motion skips the fallback slide entirely.
 *
 * Tab arrivals start at the top: a navigation TO a tab route from
 * a different route (bottom-nav tap, swipe commit, programmatic tab
 * change) resets the scroll (window + #root — see resetScrollTop)
 * so the incoming tab opens from its beginning, never from the
 * middle the user left. Delta navigations (back/forward) never
 * reset — the browser's scroll restoration for that entry stays
 * untouched. Tapping the already-active tab never re-navigates:
 * the page would slide in again on every tap (Giannis 2026-12-12,
 * all tabs) — a plain same-route tap just scrolls the current
 * page to its top, the industry-standard same-tab behaviour.
 */
import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'

// The drag offset (px, signed) of a swipe that is about to commit.
// Set by SwipeNav immediately before navigate() and consumed
// synchronously by the next navigation below.
let swipeDragOffsetPx = null
export function setSwipeDragOffset(dx) { swipeDragOffsetPx = dx }

// Fallback-attribute bookkeeping (no View Transitions API):
// which navigation generation set the attribute, and the timer
// that clears it after the slide. The generation stops a stale
// timer from clearing an attribute a later navigation (or a drag
// takeover) has already replaced.
let navFallbackGen = 0
let navFallbackTimer = null
export function clearNavFallback() {
  navFallbackGen++
  if (navFallbackTimer) {
    window.clearTimeout(navFallbackTimer)
    navFallbackTimer = null
  }
  delete document.documentElement.dataset.navFallback
}

// Tab pages in swipe order — Στατιστικά is skipped (no route).
// Προφίλ has no tab (it opens from the Γ avatar in the header).
const TAB_ORDER = ['/home', '/gym', '/chef']

// The four tab routes (SwipeNav's TAB_ROUTES, with /progress added:
// the tab order is /home → /progress → /gym → /chef). Used by the
// scroll reset below — a navigation TO one of these from a different
// route is a tab arrival.
const TAB_ROUTES = ['/home', '/progress', '/gym', '/chef']
const isTabRoute = (path) => TAB_ROUTES.includes(path)

// Scroll reset for tab arrivals (Giannis 2026-12-12: every tab opens
// from ITS TOP — when he swipes from the middle of a page, the
// destination must not open in its middle too). The page scrolls in
// TWO containers, and which one holds the offset depends on the
// current page: tall pages scroll the window, short pages scroll
// #root (the parked swipe previews inflate #root's scrollHeight, so
// #root becomes the scroller — measured live: window 586 + #root 529
// on /home). Both must be zeroed. Instant, not smooth: there is no
// scroll-behavior: smooth in the app, and the new snapshot must show
// the page at its top. The outgoing page's offset is simply
// discarded — nothing is remembered per tab, so returning to a tab
// later also opens it from the top, exactly as asked. Back
// navigations (navigate(-1)) never call this: the browser's scroll
// restoration for the popped history entry stays untouched.
export function resetScrollTop() {
  window.scrollTo(0, 0)
  const root = document.getElementById('root')
  if (root) root.scrollTop = 0
}

function parentTabIndex(path) {
  if (path === '/') return -1
  if (path === '/gym' || path.startsWith('/gym/')) return 1
  if (path === '/chef' || path.startsWith('/chef/') || path === '/coach') return 2
  if (
    path === '/profile' ||
    path.startsWith('/profile/') ||
    path.startsWith('/calculators') ||
    path === '/glp1' ||
    path.startsWith('/meal-detail/') ||
    path.startsWith('/donate/')
  ) return 2
  // /home, /meals, /food-detail and anything unlisted sit under Σήμερα.
  return 0
}

function routeRank(path) {
  const tabIdx = TAB_ORDER.indexOf(path)
  if (tabIdx !== -1) return tabIdx * 100
  const depth = path.split('/').filter(Boolean).length
  return parentTabIndex(path) * 100 + depth * 10 + 1
}

export function navDirection(from, to) {
  return routeRank(to) >= routeRank(from) ? 'forward' : 'back'
}

function targetPath(to, fallback) {
  if (typeof to === 'string') return to.split('?')[0].split('#')[0] || fallback
  if (to && typeof to.pathname === 'string') return to.pathname
  return fallback
}

export function useNavTransition() {
  const navigate = useNavigate()
  const location = useLocation()
  return useCallback((to, options) => {
    // Same-route tap: a plain navigation to the route already
    // showing (bottom-nav tap on the tab you are already on, or
    // any other plain link to the current route) must NOT
    // re-navigate — the page would slide in again on every tap
    // (Giannis 2026-12-12, all tabs). It just scrolls the current
    // page to its top and does nothing else. A same-route call
    // WITH state or replace is intentional (a flow re-opening
    // its own page with new state), so it still navigates.
    // Delta navigations (navigate(-1)) are unaffected.
    if (typeof to !== 'number') {
      const sameDest = targetPath(to, location.pathname)
      const carriesState = !!(options && (options.state !== undefined || options.replace))
      if (sameDest === location.pathname && !carriesState) {
        resetScrollTop()
        return
      }
    }
    let dir
    if (typeof to === 'number') {
      dir = to < 0 ? 'back' : 'forward'
    } else {
      dir = navDirection(location.pathname, targetPath(to, location.pathname))
    }
    // Tab arrival: navigating TO a tab from a different route (a
    // bottom-nav tap, a swipe commit, any programmatic tab change)
    // opens the tab from its top — see resetScrollTop above. A
    // delta navigation (back/forward) never resets: the browser's
    // scroll restoration for that history entry stays untouched,
    // and tapping the already-active tab never reaches here (the
    // same-route guard above returns first).
    const dest = typeof to === 'number' ? null : targetPath(to, location.pathname)
    const resetScroll = dest !== null && isTabRoute(dest) && dest !== location.pathname
    document.documentElement.dataset.navDir = dir
    // Where the incoming page starts sliding from. A drag commit
    // starts it at the dragged offset (see the header note); every
    // other navigation starts it off-screen. Always overwritten
    // before use, so a stale value can never leak into a later
    // transition.
    const dragDx = swipeDragOffsetPx
    swipeDragOffsetPx = null
    const fromX = dragDx === null
      ? (dir === 'forward' ? '100%' : '-100%')
      : (dir === 'forward' ? `calc(100% + ${dragDx}px)` : `calc(-100% + ${dragDx}px)`)
    document.documentElement.style.setProperty('--vt-from-x', fromX)
    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        // Reset inside the update callback: the old snapshot is
        // already captured, so scrolling the old page to the top
        // here is invisible — and the new snapshot then shows the
        // incoming tab at its top, matching what the drag preview
        // showed mid-gesture (the preview always renders the
        // neighbour from its top).
        if (resetScroll) resetScrollTop()
        flushSync(() => navigate(to, options))
      })
    } else {
      // No View Transitions API (older iOS Safari): slide the
      // incoming page in on mount instead of jumping. The
      // attribute is set before the navigation, so the new page
      // is already animating on its first paint; the timer clears
      // it after the slide so a later mount does not animate with
      // a stale direction. flushSync commits the new page
      // synchronously, so the old page never paints with the
      // attribute set. The scroll reset runs before the commit so
      // the mounting tab starts at its top.
      const reduceMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reduceMotion) {
        const gen = ++navFallbackGen
        document.documentElement.dataset.navFallback = dir
        if (navFallbackTimer) window.clearTimeout(navFallbackTimer)
        navFallbackTimer = window.setTimeout(() => {
          if (navFallbackGen === gen) {
            navFallbackTimer = null
            delete document.documentElement.dataset.navFallback
          }
        }, 320)
      }
      if (resetScroll) resetScrollTop()
      flushSync(() => navigate(to, options))
    }
  }, [navigate, location.pathname])
}
