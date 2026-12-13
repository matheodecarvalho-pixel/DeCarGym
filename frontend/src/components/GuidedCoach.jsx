import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { speak, voiceOpts, hush } from '../lib/speech.js'
import { nextSetAfter, setCueText } from '../lib/spoken-cues.js'
import { setPlan, repMs, repLine, holdCalls } from '../lib/guided.js'
import { exOr } from '../lib/exercises.js'
import { exerciseNameFor } from '../lib/i18n-core.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'

// The voice guide: a pill in the workout header. On, it reads the next set, counts down, counts
// the reps (or the seconds of a hold) out loud, ticks the set (which starts the rest, spoken by
// Spoken cues), waits for the rest to end and goes on. Pause holds it between phrases; Stop ends it.

const sleep = ms => new Promise(r => setTimeout(r, ms))
const words = s => String(s).split(/\s+/).length

export default function GuidedCoach({ tickRef }) {
  const [state, setState] = useState('off')   // off | on | paused
  const [line, setLine] = useState('')
  const run = useRef(0)                       // bumped to abort a running loop
  const paused = useRef(false)
  const S = useStore(s => s.S)
  const sRef = useRef(S)
  sRef.current = S

  const say = (text, { wait = true } = {}) => {
    setLine(text)
    speak(text, { ...voiceOpts(sRef.current), queue: false })
    return wait ? sleep(Math.max(500, words(text) * 380)) : null
  }
  const gate = async tok => { while (paused.current && run.current === tok) await sleep(150) }
  const nap = async (ms, tok) => { const end = Date.now() + ms; while (Date.now() < end && run.current === tok) { await sleep(Math.min(100, end - Date.now())); await gate(tok) } }

  const loop = async tok => {
    const live = () => run.current === tok
    while (live()) {
      const St = useStore.getState().S
      const A = St.active
      if (!A) break
      const next = nextSetAfter(A, A.cur)
      if (!next) { await say(t('Workout complete. Finish it when you are ready.')); break }
      const { idx, i } = next
      const entry = A.entries[idx]
      const plan = setPlan(St, entry, i)
      if (!plan) break
      const name = exerciseNameFor(exOr(entry.id)) || ''
      await say(setCueText(St, entry, i, { name })); if (!live()) break
      await gate(tok)
      if (plan.kind === 'manual') {
        await say(t('Do it, then tick the set.'))
        while (live() && !useStore.getState().S.active?.entries?.[idx]?.sets?.[i]?.done) await nap(500, tok)
      } else {
        for (const c of ['3', '2', '1']) { if (!live()) break; await say(c, { wait: false }); await nap(900, tok) }
        if (!live()) break
        await say(t('Go'), { wait: false }); await nap(600, tok)
        if (plan.kind === 'time') {
          for (let s = 1; s <= plan.n && live(); s++) {
            const call = holdCalls(plan.n).find(([e]) => e === s)
            if (call) say(call[1], { wait: false })
            await nap(1000, tok)
          }
          if (!live()) break
          await say(t('Done'), { wait: false })
          tickRef.current(idx, i, undefined, { quiet: true })
        } else {
          const ms = repMs(St, entry)
          const sides = plan.sides ? ['L', 'R'] : [null]
          for (const side of sides) {
            if (side) await say(side === 'L' ? t('Left side') : t('Right side'))
            for (let k = 1; k <= plan.n && live(); k++) {
              await say(repLine(k, plan.n, t), { wait: false })
              await nap(ms, tok)
            }
            if (!live()) break
            tickRef.current(idx, i, side || undefined, { quiet: true })
            if (side === 'L') await nap(1500, tok)
          }
          if (!live()) break
          await say(t('Done'), { wait: false })
        }
      }
      // Wait out the rest: the timer is Spoken cues' to announce; this only waits for it.
      await nap(800, tok)
      while (live()) {
        const tm = useUI.getState().timer
        if (!tm || tm.ready) break
        await nap(300, tok)
      }
      await nap(600, tok)
    }
    if (run.current === tok) { setState('off'); setLine('') }
  }

  const start = () => { paused.current = false; setState('on'); const tok = ++run.current; loop(tok) }
  const stop = () => { run.current++; paused.current = false; hush(); setState('off'); setLine('') }
  const pause = () => { paused.current = !paused.current; if (paused.current) hush(); setState(paused.current ? 'paused' : 'on') }
  useEffect(() => () => { run.current++; hush() }, [])

  if (state === 'off') return <div className="row" style={{ padding: '4px 0 6px' }}>
    <button type="button" className="chip on" onClick={start} aria-label={t('Start voice guide')}><Icon name="play" />{t('Voice guide')}</button>
  </div>
  return <div className="row" style={{ padding: '4px 0 6px', gap: 8, alignItems: 'center' }}>
    <button type="button" className="chip on" onClick={pause} aria-pressed={state === 'paused'}><Icon name={state === 'paused' ? 'play' : 'pause'} />{state === 'paused' ? t('Resume') : t('Pause')}</button>
    <button type="button" className="chip" onClick={stop}><Icon name="xmark" />{t('Stop guide')}</button>
    <span className="small dim" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} aria-live="polite">{line}</span>
  </div>
}
