import { TREBLE_LINES, TREBLE_SPACES, TREBLE_STAVE, test } from "./helpers"
import { ChapterDef } from "./types"

export const chapter1: ChapterDef = {
  id: "k1",
  title: "The Treble Stave",
  description: "The five lines and four spaces of the treble clef",
  lessons: [
    {
      id: "k1l1", title: "E and G",
      intro: "The treble clef curls around the second line up, G. Just below it is the bottom line, E.",
      notes: { treble: "E4 G4" }, difficulty: 1,
    },
    {
      id: "k1l2", title: "B, D and F",
      intro: "Going up, each line skips a letter: E G B D F. From the bottom, Every Good Boy Deserves Fruit.",
      notes: { treble: "B4 D5 F5" }, reviewNotes: { treble: "E4 G4" }, difficulty: 1,
    },
    {
      id: "k1l3", title: "The spaces: F A C E",
      intro: "The four spaces between the lines spell FACE, from the bottom up.",
      notes: { treble: TREBLE_SPACES }, reviewNotes: { treble: TREBLE_LINES }, difficulty: 2,
    },
    {
      id: "k1l4", title: "Line, space, line",
      intro: "Going up the stave, line and space take turns, and each is the next letter: E F G A B C D E F.",
      notes: { treble: TREBLE_STAVE }, difficulty: 2,
    },
    {
      id: "k1l5", title: "Reading in groups",
      intro: "A few notes at a time now. Read them from left to right.",
      notes: { treble: TREBLE_STAVE }, difficulty: 4, groupSize: [2, 4],
    },
  ],
  test: test("k1t", { notes: { treble: TREBLE_STAVE }, groupSize: [1, 4] }),
}
