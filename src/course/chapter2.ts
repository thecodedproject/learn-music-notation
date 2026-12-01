import { TREBLE_STAVE, TREBLE_WIDE, test } from "./helpers"
import { ChapterDef } from "./types"

export const chapter2: ChapterDef = {
  id: "k2",
  title: "Beyond the Stave",
  description: "Ledger lines above and below the treble stave, and middle C",
  lessons: [
    {
      id: "k2l1", title: "Just outside the stave",
      intro: "The letters carry on past the stave. D hangs just below the bottom line, and middle C sits on a short ledger line under it. G sits just above the top line.",
      notes: { treble: "C4 D4 G5" }, reviewNotes: { treble: TREBLE_STAVE }, difficulty: 2,
    },
    {
      id: "k2l2", title: "Ledger lines above",
      intro: "Above G, ledger lines take turns with spaces just as the stave does: A on the first ledger line, B above it, C on the second.",
      notes: { treble: "A5 B5 C6" }, reviewNotes: { treble: "D5 E5 F5 G5" }, difficulty: 2,
    },
    {
      id: "k2l3", title: "Ledger lines below",
      intro: "Under middle C, B hangs below its ledger line and A sits on a second one.",
      notes: { treble: "A3 B3" }, reviewNotes: { treble: "C4 D4 E4 F4 G4" }, difficulty: 2,
    },
    {
      id: "k2l4", title: "The whole range",
      intro: "Anywhere from two ledger lines below the stave to two above.",
      notes: { treble: TREBLE_WIDE }, difficulty: 4, groupSize: [2, 4],
    },
  ],
  test: test("k2t", { notes: { treble: TREBLE_WIDE }, groupSize: [1, 4] }),
}
