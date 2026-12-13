import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import Icon from '../components/Icon.jsx'
import { startOrPreview } from '../components/StartSheets.jsx'
import { gymsOf, activeGym, gymLabel, switchGym } from '../lib/gym-inventory.js'
import { exOr } from '../lib/exercises.js'
import { FOCUS, locOf, routinesFor } from '../lib/today.js'

// Today's workout (personal build): say where you are (a place from Settings → Equipment) and
// what you want to train, and the routines that fit are listed, one tap to start. A routine
// belongs to a place by its `loc` ('home' | 'gym', matched on the place's name) and to muscle
// groups by `focus`; a routine with neither shows everywhere.

export default function Today() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const places = gymsOf(S)
  const here = activeGym(S) || places[0] || null
  const [focus, setFocus] = useState([])
  const loc = locOf(here)
  const list = useMemo(() => routinesFor(S.routines, loc, focus), [S.routines, loc, focus])
  const toggle = k => setFocus(f => (f.includes(k) ? f.filter(x => x !== k) : [...f, k]))
  const go = id => { if (S.active) { nav('/workout'); return } startOrPreview([id]) }
  const minutes = r => Math.max(5, Math.round((r.ex || []).reduce((n, e) => n + (e.sets || 1) * (e.sec ? (e.sec + 60) / 60 : 1.5), 0)))

  return <>
    <div className="hdr"><button className="iconbtn" data-back="/home" onClick={() => nav('/home')} aria-label={t('Home')}><Icon name="chevronLeft" /></button>
      <div style={{ flex: 1, marginInlineStart: 12 }}><h1>{t('Today’s workout')}</h1>
        <div className="sub">{t('Where are you, and what do you want to train?')}</div></div></div>

    <section className="card" aria-label={t('Where')}>
      <h2 className="tools-h">{t('Where')}</h2>
      <div className="chips">
        {places.map(p => <button key={p.id} type="button" className={'chip nocap' + (here?.id === p.id ? ' on' : '')} aria-pressed={here?.id === p.id}
          onClick={() => update(s => { switchGym(s, p.id) })}>{gymLabel(p)}</button>)}
        <button type="button" className="chip add" onClick={() => nav('/settings/equipment')}><Icon name="gear" />{t('Equipment')}</button>
      </div>
      {here && <div className="small dim" style={{ marginTop: 8 }}>{t('Equipment here')}: {(here.equipment || []).join(', ') || t('none set')}</div>}
    </section>

    <section className="card" aria-label={t('Focus')}>
      <h2 className="tools-h">{t('Focus')}</h2>
      <div className="chips">
        {FOCUS.map(([k, label]) => <button key={k} type="button" className={'chip nocap' + (focus.includes(k) ? ' on' : '')} aria-pressed={focus.includes(k)} onClick={() => toggle(k)}>{t(label)}</button>)}
      </div>
    </section>

    <section aria-label={t('Workouts')}>
      {list.length === 0 && <div className="card dim">{t('No routine matches. Pick fewer muscle groups, or build one in Plan.')}</div>}
      {list.map(r => <button key={r.id} type="button" className="card" style={{ width: '100%', textAlign: 'start', display: 'block' }} onClick={() => go(r.id)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>{r.emoji || '💪'}</span>
          <div style={{ flex: 1 }}>
            <b>{r.name}</b>
            <div className="small dim">{(r.ex || []).length} {t('exercises')} · ~{minutes(r)} min · {(r.ex || []).slice(0, 3).map(e => exOr(e.id)?.n).filter(Boolean).join(', ')}</div>
          </div>
          <Icon name="play" />
        </div>
      </button>)}
    </section>
  </>
}
