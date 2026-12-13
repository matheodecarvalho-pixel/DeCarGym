// Today's workout picker (views/Today.jsx): which routines fit a place and a muscle focus.
export const FOCUS = [
  ['chest', 'Chest'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['back', 'Back'],
  ['legs', 'Legs'], ['core', 'Core'], ['posture', 'Posture'],
]

/** 'home' | 'gym' | null, read off an equipment profile's name. */
export const locOf = p => (/gym/i.test(p?.name || '') ? 'gym' : /home/i.test(p?.name || '') ? 'home' : null)

/** Routines for a place and a set of focus groups, best match first. */
export function routinesFor(routines, loc, focus) {
  const want = new Set(focus)
  return (routines || [])
    .filter(r => r && r.id && (!r.loc || !loc || r.loc === loc))
    .map(r => ({ r, n: want.size ? (r.focus || []).filter(f => want.has(f)).length : 0 }))
    .filter(x => !want.size || x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map(x => x.r)
}

