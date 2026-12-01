import { TREBLE_STAVE, TREBLE_WIDE, test } from "./helpers"
import { ChapterDef } from "./types"

export const chapter4: ChapterDef = {
  id: "k4",
  title: "Key Signatures",
  description: "G and F major: sharps and flats written once, for every note of their letter",
  lessons: [
    {
      id: "k4l1", title: "One sharp: G major",
      intro: "A key signature sits just after the clef, on every line of music. G major's is one sharp, on the F line: from then on, every F is F♯, in every octave, though no sharp is written beside it.",
      notes: { treble: "F4 F5" }, reviewNotes: { treble: TREBLE_STAVE }, reviewShare: 0.5,
      newKeys: [1], keySignatures: [1], difficulty: 2, groupSize: [1, 3],
    },
    {
      id: "k4l2", title: "One flat: F major",
      intro: "F major's key signature is one flat, on the B line: every B is B♭.",
      notes: { treble: "B4" }, reviewNotes: { treble: TREBLE_STAVE }, reviewShare: 0.5,
      newKeys: [-1], keySignatures: [-1], difficulty: 2, groupSize: [1, 3],
    },
    {
      id: "k4l3", title: "Which key?",
      intro: "No sharps or flats is C major. One sharp is G major; one flat is F major. Look for the key signature first, then read the notes.",
      notes: { treble: TREBLE_STAVE }, difficulty: 2, groupSize: [1, 2],
      mix: { readKey: 2, readNotes: 1 },
    },
    {
      id: "k4l4", title: "Read the key first",
      intro: "Each exercise may be in C, G or F major. Check the key signature before you read!",
      notes: { treble: TREBLE_STAVE }, difficulty: 3, groupSize: [2, 3],
    },
    {
      id: "k4l5", title: "Breaking the key",
      intro: "A natural or other accidental overrides the key signature until the end of the bar. In G major, F♮ is an F with a natural sign, and the next F on that line in the bar is F too.",
      notes: { treble: TREBLE_STAVE }, keySignatures: [1, -1], accidentals: true, chromatic: 1,
      difficulty: 3, groupSize: [3, 4], mix: { readNotes: 2, writeNotes: 1 },
    },
  ],
  test: test("k4t", {
    notes: { treble: TREBLE_WIDE }, accidentals: true, chromatic: 0.25, groupSize: [1, 3],
    mix: { readNotes: 3, writeNotes: 2, readKey: 1 },
  }),
}
