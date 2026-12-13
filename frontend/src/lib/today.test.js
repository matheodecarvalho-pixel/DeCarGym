import { describe, it, expect } from 'vitest'
import { routinesFor } from '../lib/today.js'

const R = [
  { id: 'a', name: 'Home push', loc: 'home', focus: ['chest', 'shoulders', 'arms'] },
  { id: 'b', name: 'Gym push', loc: 'gym', focus: ['chest', 'shoulders', 'arms'] },
  { id: 'c', name: 'Home legs', loc: 'home', focus: ['legs', 'core'] },
  { id: 'd', name: 'Anywhere', focus: ['posture'] },
]
describe('routinesFor', () => {
  it('filters by place', () => { expect(routinesFor(R, 'gym', []).map(r => r.id)).toEqual(['b', 'd']) })
  it('filters by focus, best match first', () => {
    expect(routinesFor(R, 'home', ['chest', 'shoulders']).map(r => r.id)).toEqual(['a'])
    expect(routinesFor(R, 'home', ['posture']).map(r => r.id)).toEqual(['d'])
  })
  it('shows all places when none is chosen', () => { expect(routinesFor(R, null, ['legs']).map(r => r.id)).toEqual(['c']) })
})
