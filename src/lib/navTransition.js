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
 * Rank: tab pages count by tab order (Αρχική 0, Σεφ 1, Προφίλ 2);
 * every other page ranks just above its parent tab, deeper
 * pages higher — so entering a sub-page is always forward and
 * leaving one is always back. Στατιστικά has no route and is
 * skipped, same as the swipe order.
 */
import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'

// Tab pages in swipe order — Στατιστικά is skipped (no route).
const TAB_ORDER = ['/home', '/chef', '/profile']

function parentTabIndex(path) {
  if (path === '/') return -1
  if (path === '/chef' || path.startsWith('/chef/') || path === '/coach') return 1
  if (
    path === '/profile' ||
    path.startsWith('/profile/') ||
    path.startsWith('/calculators') ||
    path === '/glp1' ||
    path.startsWith('/meal-detail/') ||
    path.startsWith('/donate/')
  ) return 2
  // /home, /meals, /food-detail and anything unlisted sit under Αρχική.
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
    if (typeof to === 'number') {
      document.documentElement.dataset.navDir = to < 0 ? 'back' : 'forward'
    } else {
      document.documentElement.dataset.navDir = navDirection(location.pathname, targetPath(to, location.pathname))
    }
    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        flushSync(() => navigate(to, options))
      })
    } else {
      navigate(to, options)
    }
  }, [navigate, location.pathname])
}
