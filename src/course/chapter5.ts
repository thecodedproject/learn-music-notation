import { BASS_LINES, BASS_SPACES, BASS_STAVE, BASS_WIDE, TREBLE_WIDE, test } from "./helpers"
import { ChapterDef } from "./types"

export const chapter5: ChapterDef = {
  id: "k5",
  title: "The Bass Clef",
  description: "The lower stave, in every key so far, and switching between the clefs",
  lessons: [
    {
      id: "k5l1", title: "The bass lines",
      intro: "The bass clef's two dots sit either side of its F line, the fourth line up. From the bottom, the lines are G B D F A: Good Boys Do Fine Always.",
      notes: { bass: BASS_LINES }, keySignatures: [0], difficulty: 2,
    },
    {
      id: "k5l2", title: "The bass spaces",
      intro: "The spaces, from the bottom, are A C E G: All Cows Eat Grass.",
      notes: { bass: BASS_SPACES }, reviewNotes: { bass: BASS_LINES }, keySignatures: [0], difficulty: 2,
    },
    {
      id: "k5l3", title: "Ledger lines and middle C",
      intro: "Middle C sits on the first ledger line above the bass stave, just as it sits on the one below the treble. B hangs just above the stave and D above middle C. Below: F hangs under the stave, and E sits on the first ledger line.",
      notes: { bass: "B3 C4 D4 F2 E2" }, reviewNotes: { bass: BASS_STAVE }, keySignatures: [0], difficulty: 3,
    },
    {
      id: "k5l4", title: "The bass stave in any key",
      intro: "Key signatures work the same in the bass clef; they just sit lower. G major's sharp is on the F line, the fourth up, and F major's flat on the B line, the second up.",
      notes: { bass: BASS_WIDE }, difficulty: 3, groupSize: [1, 3],
    },
    {
      id: "k5l5", title: "Treble or bass?",
      intro: "Each exercise is in one clef or the other, and any key so far. Check the clef and the key before you read.",
      notes: { treble: TREBLE_WIDE, bass: BASS_WIDE }, difficulty: 4, groupSize: [1, 3],
    },
  ],
  test: test("k5t", {
    notes: { treble: TREBLE_WIDE, bass: BASS_WIDE }, accidentals: true, chromatic: 0.2, groupSize: [1, 3],
  }),
}
