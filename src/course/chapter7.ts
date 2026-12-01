import { BASS_WIDE, TREBLE_STAVE, TREBLE_WIDE, test } from "./helpers"
import { ChapterDef } from "./types"

const ALL_SIZES = [2, 3, 4, 5, 6, 7, 8]

export const chapter7: ChapterDef = {
  id: "k7",
  title: "Interval Sizes",
  description: "How far apart two notes are, counted in letters",
  lessons: [
    {
      id: "k7l1", title: "2nds and 3rds",
      intro: "An interval's size is how many letters it spans, counting both ends. A line to the next space (or space to line) is a 2nd: C to D. A line to the next line (or space to space) skips a letter: C to E, a 3rd.",
      notes: { treble: TREBLE_STAVE }, keySignatures: [0], intervals: [2, 3], difficulty: 2,
      mix: { readInterval: 3, writeInterval: 1 },
    },
    {
      id: "k7l2", title: "4ths, 5ths, 6ths and octaves",
      intro: "Keep counting letters: C up to F is a 4th, to G a 5th, to A a 6th, and to the next C an octave, on the same letter. Odd sizes go line to line or space to space; even ones line to space.",
      notes: { treble: TREBLE_WIDE }, keySignatures: [0], intervals: [4, 5, 6, 8], difficulty: 3,
      mix: { readInterval: 2, writeInterval: 1 },
    },
    {
      id: "k7l3", title: "The same size in any key",
      intro: "A key signature changes which notes you play, but not how many letters apart they are: F♯ to A is a 3rd, just as F to A is. Every key so far, both clefs, 2nds to octaves.",
      notes: { treble: TREBLE_WIDE, bass: BASS_WIDE }, intervals: ALL_SIZES, difficulty: 3,
      mix: { readInterval: 2, writeInterval: 1 },
    },
    {
      id: "k7l4", title: "Writing up and down",
      intro: "Now write intervals below a note as well as above it. Count the letters down, starting from the note you're given.",
      notes: { treble: TREBLE_WIDE, bass: BASS_WIDE }, intervals: ALL_SIZES, difficulty: 4,
      mix: { writeInterval: 2, readInterval: 1 },
    },
  ],
  test: test("k7t", {
    notes: { treble: TREBLE_WIDE, bass: BASS_WIDE }, intervals: ALL_SIZES,
    mix: { readInterval: 1, writeInterval: 1 },
  }),
}
