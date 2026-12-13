// Voice guide (personal build): counts the reps of the set that is next, out loud, ticks it, waits
// out the rest, and goes on to the next set. The loop itself lives in components/GuidedCoach.jsx;
// what it says and how long it waits is worked out here so it can be tested without a browser.
import { modeOf } from './history.js'
import { isWarmupRow, isSideSet } from './workout-model.js'

export const TEMPO_MS = 2000      // one rep, top to bottom, at an even pace
export const TEMPO_SLOW_MS = 3500 // a slow-tempo exercise (negatives, slow curls)
const clampMs = n => Math.max(900, Math.min(6000, n))

/** Milliseconds per rep: the profile's pace (S.guidePace, in seconds), else 2 s; slower for slow lifts. */
export function repMs(S, entry) {
  const own = Number(S?.guidePace)
  const base = own > 0 ? own * 1000 : TEMPO_MS
  const slow = entry?.target?.tempo === 'slow' || entry?.target?.slow === true
  return clampMs(slow ? Math.max(base, TEMPO_SLOW_MS) : base)
}

/**
 * The work of one set as a plan: { kind: 'reps'|'time'|'manual', n, sides }.
 *   reps    count n reps (twice, left then right, when the row is per-side)
 *   time    hold for n seconds
 *   manual  cardio and the like: say so, wait for the tick
 */
export function setPlan(S, entry, i) {
  const set = entry?.sets?.[i]
  if (!set) return null
  const mode = modeOf({ ...(entry.target || {}), id: entry.id })
  if (mode === 'cardio' || mode === 'distance') return { kind: 'manual', n: 0, sides: 0 }
  if (mode === 'time') return { kind: 'time', n: Math.max(3, Math.round(Number(set.sec ?? entry.target?.sec) || 30)), sides: 0 }
  const per = isSideSet(set)
  const r = Math.round(Number(per ? set.sides?.L?.r : set.r) || Number(entry.target?.reps) || 8)
  return { kind: 'reps', n: Math.max(1, r), sides: per ? 2 : 0, warm: isWarmupRow(set) }
}

/** The line to say with rep k of n (1-based). Numbers are plain; the middle and the end get a word. */
export function repLine(k, n, t = x => x) {
  if (n >= 6 && k === Math.ceil(n / 2) && n % 2 === 0 && k !== n) return String(k)
  if (k === n && n > 1) return t('Last one') + ', ' + k
  return String(k)
}

/** Seconds at which a hold calls out the time left: every 10 s, then 5, 3, 2, 1. Returns [elapsedSec, text] pairs. */
export function holdCalls(n) {
  const calls = []
  for (let left = n - 1; left >= 1; left--) {
    if (left % 10 === 0 || left === 5 || left <= 3) calls.push([n - left, String(left)])
  }
  return calls
}
