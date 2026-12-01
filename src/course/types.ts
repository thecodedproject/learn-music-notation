import { Clef, KeySignature } from "music-lib/theory"

export const EXERCISE_KINDS = [
  "readNotes", // see notes on the stave, name them: the easiest
  "writeNotes", // see note names, put them on the stave
  "readKey", // see a key signature, name the key
  "readInterval", // see two notes, name the interval between them
  "writeInterval", // see a note, write the one an interval away from it
] as const
export type ExerciseKind = typeof EXERCISE_KINDS[number]

export type Difficulty = 1 | 2 | 3 | 4 | 5

// the notes a lesson uses on each clef's stave, written "E4 G4 F#5"
export type NoteSet = Partial<Record<Clef, string>>

// IntervalMode sets which pairs of notes interval exercises ask about, and how they're named:
// - size: any two notes of the key, named by number alone (a 3rd); tritones are left out,
//   as their size alone would mislead
// - tonic: up from the key's tonic, named by quality too (M3, P5)
// - diatonic: any two notes of the key, by quality (A up to C in C major is m3)
// - chromatic: as diatonic, but one note may be sharpened or flattened out of the key
export type IntervalMode = "size" | "tonic" | "diatonic" | "chromatic"

export interface LessonDef {
  id: string
  title: string
  intro?: string // a line or two shown before the lesson starts
  notes: NoteSet // the notes this lesson teaches
  reviewNotes?: NoteSet // notes from before, mixed in
  reviewShare?: number // how often a review note is picked once the new ones have been met
  difficulty: Difficulty
  mix?: Partial<Record<ExerciseKind, number>> // the share of each kind of exercise, if not the difficulty's usual
  groupSize?: [number, number] // how many notes to read or write at once
  // the key signatures this lesson teaches: from then on, exercises are written under any
  // key met so far
  newKeys?: KeySignature[]
  // the notes are written under one of these (repeat one to weight it). Left out, the
  // course fills in the keys met so far, the chapter's new ones weighted to half
  keySignatures?: KeySignature[]
  accidentals?: boolean // answers name (and write) sharps, flats and naturals
  // the share of reading and writing exercises with a note taken out of the key by an
  // accidental, which may come back later in the bar
  chromatic?: number
  intervals?: number[] // the interval numbers asked about (2 for a 2nd, 8 for an octave)
  intervalMode?: IntervalMode // size if left out
  keys?: KeySignature[] // the key signatures to name; the keys met so far if left out
  exerciseCount?: number // overrides the setting
}

export interface ChapterDef {
  id: string
  title: string
  description: string
  lessons: LessonDef[]
  test: LessonDef
}

export const PASS_MARK = 0.8

// a chapter test is longer than a lesson, whatever the lesson length is set to
export const TEST_LENGTH = 16
export const TEST_INTRO = "Sixteen questions on everything in this chapter. Score 80% to pass."
