/**
 * SwipeNav.jsx — goNutriTrack · swipe left/right to change page
 *
 * One wrapper around the routes: on a top-level tab page a
 * horizontal swipe moves to the next/previous tab; on any other
 * page a swipe right goes back. No wrapping past the first/last
 * tab. Navigation runs through useNavTransition, so the page
 * change slides (forward = in from the right, back = in from
 * the left) instead of jumping.
 *
 * Tab order: Αρχική (/home) → Σεφ (/chef) → Προφίλ (/profile).
 * Στατιστικά has no route (presentational tab only), so swiping
 * skips it; the [+] FAB is a button, not a page.
 *
 * Gesture: touch only. A light swipe counts from 40px
 * horizontal, clearly dominant over vertical
 * (|dx| > |dy| * 1.2); a quick flick counts from 25px when it
 * lands within 300ms. Swipes starting on inputs, textareas,
 * selects, buttons, links or inside a horizontally scrollable
 * container are ignored, so those controls keep working. Once
 * a swipe is recognised as horizontal, touchmove is prevented
 * (non-passive listener) so iOS Safari's own edge-swipe
 * back/forward does not fire. A mostly-vertical gesture is
 * still a scroll and never navigates.
 */
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useNavTransition } from '../lib/navTransition'

// Tab pages in swipe order — Στατιστικά is skipped (no route).
const TAB_ROUTES = ['/home', '/chef', '/profile']
const SWIPE_MIN_DX = 40
const SWIPE_DOMINANCE = 1.2
const SWIPE_FLICK_MIN_DX = 25
const SWIPE_FLICK_MAX_MS = 300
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
  const navigate = useNavTransition()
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
        startTime: Date.now(),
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
      const adx = Math.abs(dx)
      const ady = Math.abs(dy)
      // A light swipe counts from 40px; a quick flick counts from
      // 25px when it lands within 300ms. Either way the movement
      // must stay clearly horizontal, so a scroll never navigates.
      const dt = Date.now() - g.startTime
      const isFlick = dt <= SWIPE_FLICK_MAX_MS && adx >= SWIPE_FLICK_MIN_DX
      const isSwipe = adx >= SWIPE_MIN_DX
      if (!isFlick && !isSwipe) return
      if (adx <= ady * SWIPE_DOMINANCE) return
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
