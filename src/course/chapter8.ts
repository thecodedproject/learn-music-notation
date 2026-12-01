import { BASS_WIDE, TREBLE_WIDE, test } from "./helpers"
import { ChapterDef } from "./types"

const ALL_SIZES = [2, 3, 4, 5, 6, 7, 8]
const BOTH = { treble: TREBLE_WIDE, bass: BASS_WIDE }

export const chapter8: ChapterDef = {
  id: "k8",
  title: "Interval Quality",
  description: "Major, minor, perfect and the rest: intervals by their semitones, in the context of the key",
  lessons: [
    {
      id: "k8l1", title: "Up from the tonic",
      intro: "Intervals of the same size can sound quite different, so they're named by quality too. Up from the tonic of a major key, every interval is major or perfect: M2 M3 P4 P5 M6 M7 P8. In C major, C to E is a major 3rd (M3) and C to G a perfect 5th (P5). The lower note here is always the key's tonic.",
      notes: BOTH, intervals: ALL_SIZES, intervalMode: "tonic", difficulty: 2,
      mix: { readInterval: 3, writeInterval: 1 },
    },
    {
      id: "k8l2", title: "Major and minor 3rds",
      intro: "Count the semitones. A major 3rd spans 4, like C to E; a minor 3rd (m3) spans 3, like A to C. In a major key, the 3rds up from the 1st, 4th and 5th notes are major, and the rest minor.",
      notes: BOTH, intervals: [3], intervalMode: "diatonic", difficulty: 3,
      mix: { readInterval: 3, writeInterval: 1 },
    },
    {
      id: "k8l3", title: "2nds, 6ths and 7ths",
      intro: "A major 2nd (M2) is 2 semitones, a minor 2nd (m2) 1: in a major key, the minor 2nds are from the 3rd note to the 4th and the 7th to the tonic (E–F and B–C in C). 6ths and 7ths are major or minor too: C to A is a M6, E to C a m6; C to B is a M7, D to C a m7.",
      notes: BOTH, intervals: [2, 6, 7], intervalMode: "diatonic", difficulty: 3,
      mix: { readInterval: 3, writeInterval: 1 },
    },
    {
      id: "k8l4", title: "Perfect, and the odd one out",
      intro: "4ths and 5ths in a key are perfect (P4 is 5 semitones, P5 is 7), except one pair. From the 4th note up to the 7th is an augmented 4th (A4, F to B in C) and from the 7th up to the 4th a diminished 5th (d5, B to F). Both span 6 semitones, the tritone, which sounds tense and very unlike a perfect 5th.",
      notes: BOTH, intervals: [4, 5, 8], intervalMode: "diatonic", difficulty: 3,
      mix: { readInterval: 3, writeInterval: 1 },
    },
    {
      id: "k8l5", title: "Outside the key",
      intro: "An accidental changes the interval's quality but not its size. In C major, C to E is a M3, but C to E♭ is a m3; C to A is a M6, but C to A♭ a m6. Count the letters for the size, then the semitones for the quality.",
      notes: BOTH, intervals: ALL_SIZES, intervalMode: "chromatic", difficulty: 4,
      mix: { readInterval: 2, writeInterval: 2 },
    },
  ],
  test: test("k8t", {
    notes: BOTH, intervals: ALL_SIZES, intervalMode: "chromatic",
    mix: { readInterval: 3, writeInterval: 2 },
  }),
}
