// Making a lesson's exercises from its definition: which kinds of exercise, which notes
// they ask about, and for those answered by choosing, the choices.

import {
  Clef,
  IntervalQuality,
  KeySignature,
  Pitch,
  SpelledInterval,
  intervalBetween,
  intervalNumberName,
  intervalShortName,
  isPerfectNumber,
  keyForSignature,
  keyName,
  pitchAtPosition,
  stavePosition,
} from "music-lib/theory"
import { Difficulty, EXERCISE_KINDS, ExerciseKind, IntervalMode, LessonDef } from "../course/types"
import { noteKey, parsePitches, positionRange, sameNote } from "./music"
import { Rng, seededRng, shuffle } from "./random"

// what every exercise shows: a stave in a clef, under a key signature
interface StaveSpec {
  clef: Clef
  keySignature: KeySignature
}

// ReadNotesExercise: name the notes shown, in order
export interface ReadNotesExercise extends StaveSpec {
  kind: "readNotes"
  notes: Pitch[]
  accidentals: boolean // whether the answer can be sharpened or flattened
}

// WriteNotesExercise: write notes with the names given, in any octave
export interface WriteNotesExercise extends StaveSpec {
  kind: "writeNotes"
  targets: Pitch[] // the notes asked for, in the octave shown if the answer was wrong
  accidentals: boolean
  extent: [number, number] // the stave positions notes can be placed between
}

// ChoiceExercise: pick the right one of a few named choices
export interface ChoiceExercise extends StaveSpec {
  kind: "readInterval" | "readKey"
  notes: Pitch[] // shown on the stave
  played?: Pitch[] // played once the answer is chosen
  choices: string[]
  answer: string
}

// WriteInterval: write the note an interval up or down from the one given
export interface WriteIntervalExercise extends StaveSpec {
  kind: "writeInterval"
  given: Pitch
  interval: number
  quality?: IntervalQuality // asked for by quality too, if set
  direction: "up" | "down"
  target: Pitch
  accidentals: boolean
  extent: [number, number]
}

export type Exercise =
  | ReadNotesExercise
  | WriteNotesExercise
  | ChoiceExercise
  | WriteIntervalExercise

// the usual share of reading and writing at each difficulty, when a lesson doesn't set
// its own mix
const NOTE_MIX: Record<Difficulty, Partial<Record<ExerciseKind, number>>> = {
  1: { readNotes: 3, writeNotes: 1 },
  2: { readNotes: 2, writeNotes: 1 },
  3: { readNotes: 1, writeNotes: 1 },
  4: { readNotes: 1, writeNotes: 1 },
  5: { readNotes: 1, writeNotes: 1 },
}

// how many notes are read or written at once, at each difficulty
const GROUP_SIZE: Record<Difficulty, [number, number]> = {
  1: [1, 1],
  2: [1, 2],
  3: [1, 3],
  4: [2, 4],
  5: [2, 4],
}

const REVIEW_SHARE = 0.3

// how often an interval exercise in a key asks about its tritone, when the lesson's sizes
// include one: it's a single pair in each key, so by chance it would hardly come up
const TRITONE_SHARE = 0.25

// how often an interval exercise outside the key alters one of its notes
const CHROMATIC_SHARE = 0.6

// kindCounts shares count exercises among the kinds by the mix's weights
export function kindCounts(mix: Partial<Record<ExerciseKind, number>>, count: number): Map<ExerciseKind, number> {
  const kinds = EXERCISE_KINDS.filter(k => (mix[k] ?? 0) > 0)
  const total = kinds.reduce((sum, k) => sum + mix[k]!, 0)
  const exact = kinds.map(k => (mix[k]! * count) / total)
  const counts = exact.map(Math.floor)
  // the rest go to the biggest remainders, the easier kind winning a tie
  const order = kinds.map((_, i) => i).sort((a, b) => (exact[b] - counts[b]) - (exact[a] - counts[a]) || a - b)
  for (let i = 0; counts.reduce((s, c) => s + c, 0) < count; i++) {
    counts[order[i % order.length]]++
  }
  return new Map(kinds.map((k, i) => [k, counts[i]]))
}

export function lessonMix(lesson: LessonDef): Partial<Record<ExerciseKind, number>> {
  return lesson.mix ?? NOTE_MIX[lesson.difficulty]
}

// the notes a lesson uses, by clef, new and review apart
interface Pool {
  clef: Clef
  fresh: Pitch[]
  review: Pitch[]
}

function pools(lesson: LessonDef): Pool[] {
  const clefs = new Set<Clef>([
    ...(Object.keys(lesson.notes) as Clef[]),
    ...(Object.keys(lesson.reviewNotes ?? {}) as Clef[]),
  ])
  const out: Pool[] = []
  for (const clef of clefs) {
    const fresh = parsePitches(lesson.notes[clef])
    const review = parsePitches(lesson.reviewNotes?.[clef])
    if (fresh.length + review.length > 0) {
      out.push({ clef, fresh, review })
    }
  }
  if (out.length == 0) {
    // a lesson only on key signatures, say, still needs a stave to show them on
    out.push({ clef: "treble", fresh: parsePitches("C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5"), review: [] })
  }
  return out
}

const pick = <T>(items: readonly T[], rng: Rng): T => items[Math.floor(rng() * items.length)]

const between = (lo: number, hi: number, rng: Rng) => lo + Math.floor(rng() * (hi - lo + 1))

// underKey gives a natural pitch the accidental its key signature gives its letter, and
// leaves one written with an accidental as it is
export function underKey(p: Pitch, keySignature: KeySignature, clef: Clef): Pitch {
  return p.accidental != 0 ? p : pitchAtPosition(stavePosition(p, clef), clef, keySignature)
}

// writingExtent is how far above and below the stave notes can be placed: the stave and a
// little more, and further for a lesson whose notes go further
export function writingExtent(pitches: Pitch[], clef: Clef): [number, number] {
  const [lo, hi] = pitches.length == 0 ? [0, 8] : positionRange(pitches, clef)
  return [Math.min(-3, lo - 2), Math.max(11, hi + 2)]
}

export function generateLesson(lesson: LessonDef, count: number, seed: number): Exercise[] {
  const rng = seededRng(seed)
  const n = lesson.exerciseCount ?? count
  const counts = kindCounts(lessonMix(lesson), n)
  // easiest first, so a lesson gets a little harder as it goes
  const kinds: ExerciseKind[] = []
  for (const kind of EXERCISE_KINDS) {
    for (let i = 0; i < (counts.get(kind) ?? 0); i++) {
      kinds.push(kind)
    }
  }
  const ps = pools(lesson)
  // each new note is asked about early on where there's room, rather than by chance
  const queue: Map<Clef, Pitch[]> = new Map(ps.map(p => [p.clef, shuffle(p.fresh, rng)]))
  let last: Exercise | undefined
  return kinds.map(kind => {
    // try a few times for one that isn't the same as the one before
    let ex = makeExercise(kind, lesson, ps, queue, rng)
    for (let i = 0; i < 4 && last != undefined && sameExercise(ex, last); i++) {
      ex = makeExercise(kind, lesson, ps, queue, rng)
    }
    last = ex
    return ex
  })
}

function sameExercise(a: Exercise, b: Exercise): boolean {
  return JSON.stringify(a) == JSON.stringify(b)
}

// pickNotes chooses notes from the pool: those from the queue of new notes first, then new
// notes and some review at random, never the same note twice running
function pickNotes(pool: Pool, queue: Pitch[], k: number, reviewShare: number, rng: Rng): Pitch[] {
  const out: Pitch[] = []
  while (out.length < k) {
    const prev = out[out.length - 1]
    let next: Pitch
    if (queue.length > 0) {
      next = queue.shift()!
    } else {
      const fromReview = pool.review.length > 0 && (pool.fresh.length == 0 || rng() < reviewShare)
      next = pick(fromReview ? pool.review : pool.fresh, rng)
    }
    const all = [...pool.fresh, ...pool.review]
    if (prev != undefined && sameNote(prev, next) && prev.octave == next.octave && all.length > 1) {
      continue
    }
    out.push(next)
  }
  return out
}

// alter takes a note out of its key: a sharpened or flattened note back to natural, and a
// natural one up or down a semitone to a black key
export function alter(p: Pitch, rng: Rng): Pitch {
  if (p.accidental != 0) {
    return { ...p, accidental: 0 }
  }
  // E and B have no sharp, nor C and F a flat, on a black key
  const up = p.letter == 2 || p.letter == 6 ? false : p.letter == 0 || p.letter == 3 ? true : rng() < 0.5
  return { ...p, accidental: up ? 1 : -1 }
}

// chromaticise takes one note of a group out of the key, and sometimes has the same line
// or space come back later in the bar: still altered (the accidental carries on), or back
// to the key (cancelled with an accidental of its own)
function chromaticise(notes: Pitch[], rng: Rng): Pitch[] {
  const out = [...notes]
  const i = out.length >= 2 ? between(0, out.length - 2, rng) : 0
  const original = out[i]
  const altered = alter(original, rng)
  out[i] = altered
  if (out.length >= 2 && rng() < 0.6) {
    out[between(i + 1, out.length - 1, rng)] = rng() < 0.5 ? altered : original
  }
  return out
}

export function makeExercise(
  kind: ExerciseKind,
  lesson: LessonDef,
  ps: Pool[],
  queue: Map<Clef, Pitch[]>,
  rng: Rng,
): Exercise {
  const pool = pick(ps, rng)
  const clef = pool.clef
  const all = [...pool.fresh, ...pool.review]
  const keySignature = pick(lesson.keySignatures ?? [0], rng)
  const accidentals = lesson.accidentals ?? false
  const [minGroup, maxGroup] = lesson.groupSize ?? GROUP_SIZE[lesson.difficulty]

  // the notes to read or write, under the key, and sometimes taken out of it
  const noteGroup = () => {
    const picked = pickNotes(pool, queue.get(clef)!, between(minGroup, maxGroup, rng), lesson.reviewShare ?? REVIEW_SHARE, rng)
    const notes = picked.map(p => underKey(p, keySignature, clef))
    return (lesson.chromatic ?? 0) > rng() ? chromaticise(notes, rng) : notes
  }

  switch (kind) {
    case "readNotes": {
      const notes = noteGroup()
      return {
        kind, clef, keySignature, notes,
        accidentals: accidentals || keySignature != 0 || notes.some(n => n.accidental != 0),
      }
    }
    case "writeNotes": {
      return { kind, clef, keySignature, targets: noteGroup(), accidentals, extent: writingExtent(all, clef) }
    }
    case "readInterval":
      return readInterval(lesson, clef, keySignature, all, rng)
    case "writeInterval":
      return writeInterval(lesson, clef, keySignature, all, rng)
    case "readKey":
      return readKey(lesson, clef, rng)
  }
}

const isTritone = (i: SpelledInterval) =>
  (i.number == 4 && i.quality == "A") || (i.number == 5 && i.quality == "d")

// the pairs of notes in the key, within the lesson's range, an interval of the lesson's
// apart: lowest first
export function intervalPairs(lesson: LessonDef, clef: Clef, keySignature: KeySignature, notes: Pitch[]): [Pitch, Pitch][] {
  const mode = lesson.intervalMode ?? "size"
  const numbers = lesson.intervals ?? [2, 3]
  const [lo, hi] = notes.length == 0 ? [0, 8] : positionRange(notes, clef)
  const tonic = keyForSignature(keySignature).tonic
  const pairs: [Pitch, Pitch][] = []
  for (let a = lo; a <= hi; a++) {
    for (const n of numbers) {
      if (a + n - 1 > hi) continue
      const low = pitchAtPosition(a, clef, keySignature)
      const high = pitchAtPosition(a + n - 1, clef, keySignature)
      // a tritone's size alone would pass a diminished 5th off as a 5th
      if (mode == "size" && isTritone(intervalBetween(low, high))) continue
      if (mode == "tonic" && !sameNote(low, tonic)) continue
      pairs.push([low, high])
    }
  }
  return pairs
}

// the qualities an interval exercise may ask about: those of a major key, and the tritone
const TAUGHT_QUALITY = (i: SpelledInterval) => i.quality == "M" || i.quality == "m" || i.quality == "P" || isTritone(i)

// pickPair chooses two notes for an interval exercise, lowest first
function pickPair(lesson: LessonDef, clef: Clef, keySignature: KeySignature, notes: Pitch[], rng: Rng): [Pitch, Pitch] {
  const mode = lesson.intervalMode ?? "size"
  const pairs = intervalPairs(lesson, clef, keySignature, notes)
  if (pairs.length == 0) {
    throw Error(`lesson ${lesson.id} has no notes an interval of its apart in key ${keySignature}`)
  }
  const tritones = pairs.filter(([a, b]) => isTritone(intervalBetween(a, b)))
  const others = pairs.filter(([a, b]) => !isTritone(intervalBetween(a, b)))
  const [low, high] = tritones.length > 0 && (others.length == 0 || rng() < TRITONE_SHARE)
    ? pick(tritones, rng)
    : pick(others, rng)
  if (mode != "chromatic" || rng() >= CHROMATIC_SHARE) {
    return [low, high]
  }
  // take one of the notes out of the key, so long as the interval is still one taught
  const options: [Pitch, Pitch][] = []
  for (const which of [0, 1]) {
    for (const d of [-1, 1]) {
      const pair: [Pitch, Pitch] = [low, high]
      const p = pair[which]
      const altered = { ...p, accidental: p.accidental + d }
      if (Math.abs(altered.accidental) > 1) continue
      pair[which] = altered
      try {
        if (TAUGHT_QUALITY(intervalBetween(pair[0], pair[1]))) options.push(pair)
      } catch {
        // no name for it
      }
    }
  }
  return options.length > 0 ? pick(options, rng) : [low, high]
}

const intervalLabel = (mode: IntervalMode, a: Pitch, b: Pitch) => {
  const i = intervalBetween(a, b)
  return mode == "size" ? intervalNumberName(i.number) : intervalShortName(i)
}

// the qualities each interval size is named with
function qualityLabels(n: number): string[] {
  const labels = isPerfectNumber(n) ? [`P${n}`] : [`m${n}`, `M${n}`]
  if (n == 4) labels.push("A4")
  if (n == 5) labels.push("d5")
  return labels
}

// intervalChoices are the names an interval might be mistaken for: every quality of its
// size, so a near miss is a miss, then others of its neighbours in size
function intervalChoices(lesson: LessonDef, answer: string, rng: Rng): string[] {
  const numbers = lesson.intervals ?? [2, 3]
  if ((lesson.intervalMode ?? "size") == "size") {
    return numbers.map(intervalNumberName)
  }
  const size = Number(answer.slice(1))
  const same = qualityLabels(size)
  const rest = shuffle(numbers.filter(n => n != size).flatMap(qualityLabels), rng)
  return sortIntervalNames([answer, ...same, ...rest].filter((l, i, all) => all.indexOf(l) == i).slice(0, 6))
}

function sortIntervalNames(names: string[]): string[] {
  const order = "dmPMA"
  return [...new Set(names)].sort((a, b) =>
    Number(a.slice(1)) - Number(b.slice(1)) || order.indexOf(a[0]) - order.indexOf(b[0]))
}

function readInterval(lesson: LessonDef, clef: Clef, keySignature: KeySignature, notes: Pitch[], rng: Rng): ChoiceExercise {
  const mode = lesson.intervalMode ?? "size"
  const [low, high] = pickPair(lesson, clef, keySignature, notes, rng)
  // up from the tonic is just that; otherwise either way
  const shown = mode == "tonic" || rng() < 0.5 ? [low, high] : [high, low]
  const answer = intervalLabel(mode, low, high)
  return {
    kind: "readInterval", clef, keySignature,
    notes: shown, played: shown,
    choices: intervalChoices(lesson, answer, rng), answer,
  }
}

function writeInterval(lesson: LessonDef, clef: Clef, keySignature: KeySignature, notes: Pitch[], rng: Rng): WriteIntervalExercise {
  const mode = lesson.intervalMode ?? "size"
  const [low, high] = pickPair(lesson, clef, keySignature, notes, rng)
  // going down is harder, so only once intervals are familiar; up from the tonic is up
  const down = mode != "tonic" && lesson.difficulty >= 3 && rng() < 0.5
  const interval = intervalBetween(low, high)
  return {
    kind: "writeInterval", clef, keySignature,
    given: down ? high : low,
    target: down ? low : high,
    interval: interval.number,
    quality: mode == "size" ? undefined : interval.quality,
    direction: down ? "down" : "up",
    // by quality, the note the key gives may not be the one wanted
    accidentals: mode != "size",
    extent: writingExtent(notes, clef),
  }
}

function readKey(lesson: LessonDef, clef: Clef, rng: Rng): ChoiceExercise {
  const keys = lesson.keys ?? [0, 1, -1]
  const sig = pick(keys, rng)
  const answer = keyName(keyForSignature(sig))
  const others = shuffle(keys.filter(k => k != sig), rng).slice(0, 3)
  return {
    kind: "readKey", clef, keySignature: sig, notes: [],
    choices: [sig, ...others].sort((a, b) => a - b).map(k => keyName(keyForSignature(k))),
    answer,
  }
}

// gradeNames marks each note named against the notes shown
export function gradeNames(named: string[], notes: Pitch[]): boolean[] {
  return notes.map((p, i) => named[i] == noteKey(p))
}

// gradeWritten marks each note written against the ones asked for: by name alone, or by
// octave too where strict
export function gradeWritten(written: (Pitch | undefined)[], targets: Pitch[], strict: boolean): boolean[] {
  return targets.map((t, i) => {
    const w = written[i]
    return w != undefined && sameNote(w, t) && (!strict || w.octave == t.octave)
  })
}
