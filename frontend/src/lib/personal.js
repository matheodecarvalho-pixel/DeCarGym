// Personal build (VITE_PERSONAL=1, on top of VITE_DEMO=1's no-backend mode): a private copy
// of openGym that runs from GitHub Pages and keeps everything in this browser. No example
// history is seeded. The first launch gets a Home and a Gym equipment profile and a set of
// calisthenics routines for home, plus the starter push, pull and legs routines for the gym.
//
// Every seeded routine carries two extra fields the Today picker reads:
//   loc    'home' | 'gym'
//   focus  string[] of 'chest', 'shoulders', 'arms', 'back', 'legs', 'core', 'posture'
// Unknown routine fields travel through sync and backup untouched, so nothing else cares.
import { uid } from './format.js'
import { defaultConfig } from './history.js'
import { starterRoutines } from './starter.js'

export const PERSONAL = import.meta.env.VITE_PERSONAL === '1'
export const PERSONAL_SEEDED = 'gym_personal_seeded_v1'
export const PERSONAL_WEEK = 'gym_personal_week_v2'

// [exerciseId, sets, amount, 'time'?]
const HOME = [
  ['Push', '💪', ['chest', 'shoulders', 'arms'], [
    ['0662', 4, 18], ['0279', 4, 12], ['2921', 3, 8], ['0283', 3, 10], ['1399', 3, 18], ['1311', 3, 14]]],
  ['Pull', '🧗', ['back', 'arms'], [
    ['0652', 5, 7], ['1326', 4, 4], ['0499', 4, 10], ['7385', 3, 4], ['4939', 3, 15], ['5055', 3, 25, 'time'], ['0472', 3, 10]]],
  ['Legs and core', '🦵', ['legs', 'core'], [
    ['1197', 4, 24], ['0612', 3, 14], ['2471', 3, 15], ['0276', 3, 12], ['2838', 3, 20], ['0463', 3, 35, 'time']]],
  ['Upper body', '🏋️', ['chest', 'shoulders', 'arms', 'back'], [
    ['1327', 4, 4], ['0662', 3, 15], ['0279', 3, 10], ['2921', 4, 8], ['0283', 3, 10], ['1399', 4, 18], ['3699', 3, 14]]],
  ['Posture and upper back', '🧍', ['posture', 'back', 'core'], [
    ['3149', 3, 10], ['5822', 3, 10], ['5041', 3, 10], ['5055', 2, 30, 'time'], ['1241', 3, 10], ['3436', 3, 20, 'time'], ['0715', 3, 25, 'time']]],
]

const entry = ([id, sets, amount, mode]) =>
  mode === 'time' ? { ...defaultConfig(id, 'time'), id, sets, sec: amount, weight: 0 } : { id, sets, reps: amount, weight: 0 }

// What the gym starters are for, by position in starterRoutines(): push, pull, legs.
const GYM_FOCUS = [['chest', 'shoulders', 'arms'], ['back', 'arms'], ['legs', 'core']]

/** The first-launch profile: fields to lay over the default state. */
export function personalState() {
  const homeId = 'eqhome' + uid().slice(0, 4)
  const gymId = 'eqgym' + uid().slice(0, 4)
  const home = HOME.map(([name, emoji, focus, list]) => ({ id: uid(), name: 'Home · ' + name, emoji, loc: 'home', focus, ex: list.map(entry) }))
  const gym = starterRoutines().map((r, i) => ({ ...r, name: 'Gym · ' + r.name, loc: 'gym', focus: GYM_FOCUS[i] || [] }))
  // Weekdays as getDay(): Mon Push, Tue Pull, Wed Legs and core, Fri Upper body, Sat Posture. Thu and Sun rest.
  const week = { 1: [home[0].id], 2: [home[1].id], 3: [home[2].id], 5: [home[3].id], 6: [home[4].id] }
  return {
    week,
    equipProfiles: [
      { id: homeId, name: 'Home', equipment: ['body weight', 'pull-up bar'], accV: 3 },
      { id: gymId, name: 'Gym', equipment: ['body weight', 'barbell', 'dumbbell', 'cable', 'leverage machine', 'smith machine', 'bench', 'adjustable bench', 'pull-up bar'], accV: 3 },
    ],
    activeEquipId: homeId,
    equipFilterOn: false,
    routines: [...home, ...gym],
    spokenCues: true,
  }
}
