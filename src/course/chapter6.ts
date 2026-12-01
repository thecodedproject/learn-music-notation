import { BASS_STAVE, BASS_WIDE, TREBLE_STAVE, TREBLE_WIDE, test } from "./helpers"
import { ChapterDef } from "./types"

export const chapter6: ChapterDef = {
  id: "k6",
  title: "More Keys",
  description: "Up to three sharps or flats: D, A, B♭ and E♭ major, and telling a key from its signature",
  lessons: [
    {
      id: "k6l1", title: "D and B♭ major",
      intro: "Sharps are always added in the same order, F C G D A E B, and flats in the reverse, B E A D G C F. Two sharps (F♯ C♯) is D major: a sharp key's tonic is a semitone above its last sharp. Two flats (B♭ E♭) is B♭ major: a flat key's tonic is its second-to-last flat.",
      notes: { treble: TREBLE_STAVE }, newKeys: [2, -2], difficulty: 2, groupSize: [1, 2],
      mix: { readKey: 2, readNotes: 1 },
    },
    {
      id: "k6l2", title: "Reading in D and B♭",
      intro: "In D major every F and C is sharp; in B♭ major every B and E is flat. The keys from before come up too.",
      notes: { treble: TREBLE_STAVE, bass: BASS_STAVE }, difficulty: 3, groupSize: [1, 3],
    },
    {
      id: "k6l3", title: "A and E♭ major",
      intro: "Three sharps, F♯ C♯ G♯, is A major (a semitone above G♯). Three flats, B♭ E♭ A♭, is E♭ major (the second-to-last flat).",
      notes: { treble: TREBLE_STAVE, bass: BASS_STAVE }, newKeys: [3, -3], difficulty: 3, groupSize: [1, 3],
      mix: { readKey: 1, readNotes: 2, writeNotes: 1 },
    },
    {
      id: "k6l4", title: "Naming any key",
      intro: "Every key up to three sharps or flats. For sharps, go a semitone up from the last one; for flats, take the second-to-last.",
      notes: { treble: TREBLE_STAVE, bass: BASS_STAVE }, difficulty: 3, groupSize: [1, 2],
      mix: { readKey: 2, readNotes: 1 },
    },
    {
      id: "k6l5", title: "Everything so far",
      intro: "Both clefs, all seven keys, ledger lines and all.",
      notes: { treble: TREBLE_WIDE, bass: BASS_WIDE }, difficulty: 4, groupSize: [2, 4],
    },
  ],
  test: test("k6t", {
    notes: { treble: TREBLE_WIDE, bass: BASS_WIDE }, accidentals: true, chromatic: 0.2, groupSize: [1, 3],
    mix: { readNotes: 3, writeNotes: 2, readKey: 1 },
  }),
}
