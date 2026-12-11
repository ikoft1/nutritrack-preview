/**
 * SwipeNav.jsx — goNutriTrack · swipe left/right to change page
 *
 * One wrapper around the routes: on a top-level tab page a
 * horizontal swipe moves to the next/previous tab; on any other
 * page a swipe right goes back. No wrapping past the first/last
 * tab, no page-transition animation (the app has none).
 *
 * Tab order: Αρχική (/home) → Σεφ (/chef) → Προφίλ (/profile).
 * Στατιστικά has no route (presentational tab only), so swiping
 * skips it; the [+] FAB is a button, not a page.
 *
 * Gesture: touch only, horizontal distance >= 60px and clearly
 * dominant over vertical (|dx| > |dy| * 1.5). Swipes starting on
 * inputs, textareas, selects, buttons, links or inside a
 * horizontally scrollable container are ignored, so those
 * controls keep working. Once a swipe is recognised as
 * horizontal, touchmove is prevented (non-passive listener) so
 * iOS Safari's own edge-swipe back/forward does not fire.
 */
import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

// Tab pages in swipe order — Στατιστικά is skipped (no route).
const TAB_ROUTES = ['/home', '/chef', '/profile']
const SWIPE_MIN_DX = 60
const SWIPE_DOMINANCE = 1.5
const SWIPE_LOCK_DX = 10

function isIgnoredTarget(target, root) {
  if (!target || typeof target.closest !== 'function') return false
  // Interactive controls: a swipe starting here belongs to the control.
  if (target.closest('input, textarea, select, button, a, [contenteditable="true"]')) return true
  // Horizontally scrollable containers: the swipe scrolls them.
  let node = target
  while (node && node !== root) {
    if (node.scrollWidth > node.clientWidth + 1) {
      const overflowX = window.getComputedStyle(node).overflowX
      if (overflowX === 'auto' || overflowX === 'scroll') return true
    }
    node = node.parentElement
  }
  return false
}

export default function SwipeNav({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const wrapRef = useRef(null)
  const gestureRef = useRef(null)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return

    const onTouchStart = (e) => {
      const touches = e.touches
      if (!touches || touches.length !== 1) {
        gestureRef.current = null
        return
      }
      const t = touches[0]
      gestureRef.current = {
        startX: t.clientX,
        startY: t.clientY,
        ignored: isIgnoredTarget(e.target, el),
        locked: false,
      }
    }

    const onTouchMove = (e) => {
      const g = gestureRef.current
      const touches = e.touches
      if (!g || g.ignored || !touches || touches.length !== 1) return
      const t = touches[0]
      const dx = t.clientX - g.startX
      const dy = t.clientY - g.startY
      if (Math.abs(dx) > SWIPE_LOCK_DX && Math.abs(dx) > Math.abs(dy) * SWIPE_DOMINANCE) {
        g.locked = true
      }
      if (g.locked) e.preventDefault()
    }

    const onTouchEnd = (e) => {
      const g = gestureRef.current
      gestureRef.current = null
      if (!g || g.ignored) return
      const touches = e.changedTouches
      if (!touches || touches.length === 0) return
      const t = touches[0]
      const dx = t.clientX - g.startX
      const dy = t.clientY - g.startY
      if (Math.abs(dx) < SWIPE_MIN_DX) return
      if (Math.abs(dx) <= Math.abs(dy) * SWIPE_DOMINANCE) return
      const path = location.pathname
      const tabIdx = TAB_ROUTES.indexOf(path)
      if (tabIdx !== -1) {
        if (dx < 0 && tabIdx < TAB_ROUTES.length - 1) navigate(TAB_ROUTES[tabIdx + 1])
        else if (dx > 0 && tabIdx > 0) navigate(TAB_ROUTES[tabIdx - 1])
        return
      }
      if (path === '/') return
      // Any other page is a sub-page: swipe right goes back.
      if (dx > 0) navigate(-1)
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [navigate, location.pathname])

  return <div ref={wrapRef}>{children}</div>
}
