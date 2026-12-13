import { describe, it, expect } from 'vitest'
import { setPlan, repMs, repLine, holdCalls } from './guided.js'

describe('guided voice plan', () => {
  it('counts reps from the row', () => {
    const entry = { id: '0662', target: { reps: 10 }, sets: [{ r: 12, w: 0 }] }
    expect(setPlan({}, entry, 0)).toMatchObject({ kind: 'reps', n: 12, sides: 0 })
  })
  it('falls back to the target reps', () => {
    const entry = { id: '0662', target: { reps: 10 }, sets: [{ w: 0 }] }
    expect(setPlan({}, entry, 0).n).toBe(10)
  })
  it('plans a hold in seconds', () => {
    const entry = { id: '0463', target: { mode: 'time', sec: 35 }, sets: [{ sec: 35 }] }
    expect(setPlan({}, entry, 0)).toMatchObject({ kind: 'time', n: 35 })
  })
  it('tempo: default 2 s, own pace, slow lifts slower, clamped', () => {
    expect(repMs({}, {})).toBe(2000)
    expect(repMs({ guidePace: 3 }, {})).toBe(3000)
    expect(repMs({}, { target: { tempo: 'slow' } })).toBe(3500)
    expect(repMs({ guidePace: 0.1 }, {})).toBe(900)
    expect(repMs({ guidePace: 30 }, {})).toBe(6000)
  })
  it('says the last rep', () => {
    expect(repLine(7, 7)).toBe('Last one, 7')
    expect(repLine(3, 7)).toBe('3')
    expect(repLine(1, 1)).toBe('1')
  })
  it('calls the time left on a hold', () => {
    const c = holdCalls(25).map(([e, s]) => `${e}:${s}`)
    expect(c).toContain('24:1')
    expect(c).toContain('5:20')
  })
})
