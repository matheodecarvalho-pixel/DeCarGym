// Applies the small edits that wire the personal build into upstream openGym files.
// Run from the repository root before building (see .github/workflows/pages.yml). Each edit
// must match exactly once; one that is already applied is skipped, so running twice is safe.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.argv[2] || '.'
const edits = {
  'frontend/src/App.jsx': [
    ["const SettingsRoute = lazyView(", "import Today from './views/Today.jsx'\nconst SettingsRoute = lazyView("],
    ['      <Route path="/plan" element={<Plan />} />', '      <Route path="/today" element={<Today />} />\n      <Route path="/plan" element={<Plan />} />'],
  ],
  'frontend/src/store/useStore.js': [
    ["import { DEMO, DEMO_SEEDED } from '../lib/demo.js'",
      "import { DEMO, DEMO_SEEDED } from '../lib/demo.js'\nimport { PERSONAL, PERSONAL_SEEDED, PERSONAL_WEEK, personalState } from '../lib/personal.js'\nimport { markOffered } from '../lib/tour.js'"],
    ["        if (!localStorage.getItem(DEMO_SEEDED)) {\n          localStorage.setItem(DEMO_SEEDED, '1')\n          await get().resetDemo()\n        }",
      "        if (PERSONAL) {\n          // Personal build: no example history; the first launch gets the home/gym setup.\n          if (!localStorage.getItem(PERSONAL_SEEDED)) {\n            localStorage.setItem(PERSONAL_SEEDED, '1')\n            markOffered()   // no \"want a tour?\" card on a private copy\n            if (!hasData(get().S)) persist(Object.assign(clone(DEF), { accent: NEW_ACCENT }, personalState()), false)\n          }\n          // v2: weekly plan and Dec 19 targets. Replaces only seeded routines and the week.\n          if (!localStorage.getItem(PERSONAL_WEEK)) {\n            localStorage.setItem(PERSONAL_WEEK, '1')\n            const fresh = personalState()\n            const keep = (get().S.routines || []).filter(r => !r.loc)\n            persist(Object.assign(clone(get().S), { routines: [...fresh.routines, ...keep], week: fresh.week }), false)\n          }\n        } else if (!localStorage.getItem(DEMO_SEEDED)) {\n          localStorage.setItem(DEMO_SEEDED, '1')\n          await get().resetDemo()\n        }"],
  ],
  'frontend/src/views/Home.jsx': [
    ["import { isOn } from '../lib/modules.js'", "import { isOn } from '../lib/modules.js'\nimport { PERSONAL } from '../lib/personal.js'"],
    ["    <TrainerNotice />\n",
      "    <TrainerNotice />\n    {PERSONAL && <button type=\"button\" className=\"card\" style={{ width: '100%', textAlign: 'start', display: 'block' }} onClick={() => nav('/today')}>\n      <div className=\"row between\"><div><b>{t('Pick today’s workout')}</b><div className=\"small dim\">{t('Gym or home, chest and shoulders, back, legs…')}</div></div><Icon name=\"chevronRight\" /></div>\n    </button>}\n"],
  ],
  'frontend/src/views/Workout.jsx': [
    ["import { Fragment, useEffect, useId, useRef, useState } from 'react'",
      "import GuidedCoach from '../components/GuidedCoach.jsx'\nimport { PERSONAL } from '../lib/personal.js'\nimport { Fragment, useEffect, useId, useRef, useState } from 'react'"],
    ['    <SeasonDeco spot="workout-hdr" workout />\n', '    <SeasonDeco spot="workout-hdr" workout />\n    {PERSONAL && !editing && <GuidedCoach tickRef={toggleRef} />}\n'],
  ],
}

for (const [file, list] of Object.entries(edits)) {
  const path = join(root, file)
  let src = readFileSync(path, 'utf8')
  for (const [from, to] of list) {
    if (src.includes(to)) continue
    const n = src.split(from).length - 1
    if (n !== 1) throw new Error(`${file}: expected 1 match, found ${n} for: ${from.slice(0, 60)}`)
    src = src.replace(from, () => to)
  }
  writeFileSync(path, src)
  console.log('patched', file)
}
