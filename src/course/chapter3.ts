import { TREBLE_STAVE, test } from "./helpers"
import { ChapterDef } from "./types"

export const chapter3: ChapterDef = {
  id: "k3",
  title: "Sharps, Flats and Naturals",
  description: "♯ raises a note a semitone, ♭ lowers it, and ♮ cancels them for the rest of the bar",
  lessons: [
    {
      id: "k3l1", title: "Semitones and sharps",
      intro: "A semitone is the smallest step: from one key on the piano to the very next, black or white. Most white keys have a black key between them, but E–F and B–C don't: they're a semitone apart. A sharp (♯) raises a note a semitone: F♯ is the black key just above F.",
      notes: { treble: "F#4 C#5 G#4 D#5" }, reviewNotes: { treble: TREBLE_STAVE }, difficulty: 2, accidentals: true,
    },
    {
      id: "k3l2", title: "Flats",
      intro: "A flat (♭) lowers a note a semitone: B♭ is the black key just below B. Each black key has two names: the one above A is A♯ or B♭.",
      notes: { treble: "Bb4 Eb5 Ab4 Db5" }, reviewNotes: { treble: "F#4 C#5 " + TREBLE_STAVE }, difficulty: 2, accidentals: true,
    },
    {
      id: "k3l3", title: "Naturals and the bar",
      intro: "A sharp or flat lasts until the end of the bar: a second F on the same line after an F♯ is F♯ too, with nothing written. To go back to F, a natural sign (♮) cancels it.",
      notes: { treble: TREBLE_STAVE }, difficulty: 3, groupSize: [3, 4], accidentals: true, chromatic: 1,
      mix: { readNotes: 1 },
    },
    {
      id: "k3l4", title: "Writing sharps, flats and naturals",
      intro: "Place each note, then give it a ♯, ♭ or ♮ with the buttons under the stave. A note on the same line or space as one sharpened earlier in the bar starts sharpened too.",
      notes: { treble: TREBLE_STAVE }, difficulty: 3, groupSize: [2, 3], accidentals: true, chromatic: 0.8,
      mix: { writeNotes: 2, readNotes: 1 },
    },
  ],
  test: test("k3t", {
    notes: { treble: TREBLE_STAVE }, accidentals: true, chromatic: 0.7, groupSize: [1, 3],
    mix: { readNotes: 3, writeNotes: 2 },
  }),
}
