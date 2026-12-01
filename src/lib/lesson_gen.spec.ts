import { intervalBetween, intervalShortName, keyForSignature, keyScale, stavePosition } from "music-lib/theory"
import { CHAPTERS, allLessons, findLesson, withKeys } from "../course"
import { ChapterDef, LessonDef } from "../course/types"
import { Exercise, generateLesson, gradeNames, gradeWritten, kindCounts } from "./lesson_gen"
import { noteKey, parsePitch, parsePitches, sameNote, writtenAccidentals } from "./music"

const lesson = (def: Partial<LessonDef>): LessonDef => ({ id: "t", title: "t", notes: {}, difficulty: 1, ...def })

describe("kindCounts", () => {
  it("shares out every exercise by weight", () => {
    const counts = kindCounts({ readNotes: 3, writeNotes: 1 }, 12)
    expect(counts.get("readNotes")).toBe(9)
    expect(counts.get("writeNotes")).toBe(3)
  })

  it("gives the remainder to the biggest share", () => {
    const counts = kindCounts({ readNotes: 1, writeNotes: 1, readInterval: 1 }, 7)
    expect([...counts.values()].reduce((a, b) => a + b, 0)).toBe(7)
  })
})

describe("generateLesson", () => {
  it("makes every lesson in the course, whatever the seed", () => {
    for (const ref of allLessons()) {
      for (let seed = 1; seed <= 25; seed++) {
        const exercises = generateLesson(ref.lesson, 12, seed)
        expect([ref.lesson.id, exercises.length]).toEqual([ref.lesson.id, ref.lesson.exerciseCount ?? 12])
      }
    }
  })

  it("reads and writes only the lesson's notes", () => {
    const def = lesson({ notes: { treble: "E4 G4" }, reviewNotes: { treble: "B4" }, difficulty: 3 })
    const allowed = parsePitches("E4 G4 B4").map(noteKey)
    for (let seed = 1; seed <= 20; seed++) {
      for (const ex of generateLesson(def, 12, seed)) {
        const notes = ex.kind == "readNotes" ? ex.notes : ex.kind == "writeNotes" ? ex.targets : []
        for (const n of notes) {
          expect(allowed).toContain(noteKey(n))
        }
      }
    }
  })

  it("asks about every new note early on", () => {
    const ref = findLesson("k1", 2)!
    const exercises = generateLesson(ref.lesson, 12, 3)
    const firstFew = exercises.slice(0, 4).flatMap(e => e.kind == "readNotes" ? e.notes : [])
    for (const n of parsePitches(ref.lesson.notes.treble)) {
      expect(firstFew.map(noteKey)).toContain(noteKey(n))
    }
  })

  it("writes notes under the key signature", () => {
    const def = lesson({ notes: { treble: "F4 F5" }, keySignatures: [1], mix: { readNotes: 1 } })
    for (const ex of generateLesson(def, 6, 1)) {
      if (ex.kind != "readNotes") throw Error("expected reading")
      expect(ex.notes.every(n => n.accidental == 1)).toBe(true)
      expect(ex.accidentals).toBe(true)
    }
  })

  it("takes notes out of the key, and back, within the bar", () => {
    const def = lesson({ notes: { treble: "E4 F4 G4 A4 B4 C5 D5" }, keySignatures: [1], chromatic: 1, groupSize: [3, 4], mix: { readNotes: 1 } })
    for (let seed = 1; seed <= 30; seed++) {
      for (const ex of generateLesson(def, 6, seed)) {
        if (ex.kind != "readNotes") throw Error("expected reading")
        const scale = keyScale(keyForSignature(1))
        const outside = ex.notes.filter(n => !scale.some(s => sameNote(s, n)))
        expect(outside.length).toBeGreaterThan(0)
        expect(ex.accidentals).toBe(true)
        for (const n of ex.notes) {
          expect(Math.abs(n.accidental)).toBeLessThanOrEqual(1)
        }
      }
    }
  })

  it("asks for interval sizes the lesson teaches, in its keys, without tritones", () => {
    const def = lesson({
      notes: { treble: "C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5" }, intervals: [3, 4, 5], keySignatures: [0, 2, -3],
      mix: { readInterval: 1, writeInterval: 1 }, difficulty: 3,
    })
    for (let seed = 1; seed <= 30; seed++) {
      for (const ex of generateLesson(def, 6, seed)) {
        if (ex.kind == "readInterval") {
          expect(["3rd", "4th", "5th"]).toContain(ex.answer)
          expect(ex.choices).toEqual(["3rd", "4th", "5th"])
          expect(["A", "d"]).not.toContain(intervalBetween(ex.notes[0], ex.notes[1]).quality)
        } else if (ex.kind == "writeInterval") {
          expect([3, 4, 5]).toContain(ex.interval)
          expect(ex.quality).toBeUndefined()
          const d = stavePosition(ex.target, "treble") - stavePosition(ex.given, "treble")
          expect(Math.abs(d) + 1).toBe(ex.interval)
          expect(Math.sign(d)).toBe(ex.direction == "up" ? 1 : -1)
        }
        expect([0, 2, -3]).toContain(ex.keySignature)
        // both notes are in the key
        const notes = ex.kind == "readInterval" ? ex.notes : ex.kind == "writeInterval" ? [ex.given, ex.target] : []
        const scale = keyScale(keyForSignature(ex.keySignature))
        for (const n of notes) {
          expect(scale.some(s => sameNote(s, n))).toBe(true)
        }
      }
    }
  })

  it("names intervals up from the tonic as major or perfect", () => {
    const def = lesson({
      notes: { treble: "A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6" }, intervals: [2, 3, 4, 5, 6, 7, 8],
      intervalMode: "tonic", keySignatures: [-3, -2, -1, 0, 1, 2, 3], mix: { readInterval: 1 },
    })
    for (let seed = 1; seed <= 30; seed++) {
      for (const ex of generateLesson(def, 8, seed)) {
        if (ex.kind != "readInterval") throw Error("expected an interval")
        expect(sameNote(ex.notes[0], keyForSignature(ex.keySignature).tonic)).toBe(true)
        expect(["M", "P"]).toContain(ex.answer[0])
      }
    }
  })

  it("offers every quality of an interval's size", () => {
    const def = lesson({
      notes: { treble: "C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5" }, intervals: [2, 3, 4, 5, 6, 7, 8],
      intervalMode: "chromatic", keySignatures: [0, 1, -1], mix: { readInterval: 1 },
    })
    const answers = new Set<string>()
    for (let seed = 1; seed <= 60; seed++) {
      for (const ex of generateLesson(def, 8, seed)) {
        if (ex.kind != "readInterval") throw Error("expected an interval")
        answers.add(ex.answer)
        expect(ex.answer).toBe(intervalShortName(intervalBetween(ex.notes[0], ex.notes[1])))
        expect(ex.choices).toContain(ex.answer)
        const n = Number(ex.answer.slice(1))
        const same = n == 4 ? ["P4", "A4"] : n == 5 ? ["P5", "d5"] : n == 8 ? ["P8"] : [`m${n}`, `M${n}`]
        for (const label of same) {
          expect(ex.choices).toContain(label)
        }
      }
    }
    // the tritone comes up, by both its names
    expect(answers).toContain("A4")
    expect(answers).toContain("d5")
  })

  it("asks to write intervals by quality, with accidentals", () => {
    const def = lesson({
      notes: { treble: "C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5" }, intervals: [3, 6],
      intervalMode: "chromatic", keySignatures: [0], mix: { writeInterval: 1 }, difficulty: 4,
    })
    for (let seed = 1; seed <= 30; seed++) {
      for (const ex of generateLesson(def, 6, seed)) {
        if (ex.kind != "writeInterval") throw Error("expected writing an interval")
        expect(ex.accidentals).toBe(true)
        expect(intervalShortName(intervalBetween(ex.given, ex.target))).toBe(ex.quality! + ex.interval)
      }
    }
  })
})

describe("grading", () => {
  it("names notes by letter and accidental", () => {
    const notes = parsePitches("E4 F#5")
    expect(gradeNames(["2:0", "3:1"], notes)).toEqual([true, true])
    expect(gradeNames(["2:0", "3:0"], notes)).toEqual([true, false])
  })

  it("accepts notes written in any octave unless strict", () => {
    const targets = parsePitches("E4 G4")
    const written = [parsePitch("E5"), parsePitch("G4")]
    expect(gradeWritten(written, targets, false)).toEqual([true, true])
    expect(gradeWritten(written, targets, true)).toEqual([false, true])
    expect(gradeWritten([undefined, parsePitch("G4")], targets, false)).toEqual([false, true])
  })
})

describe("accidentals in the bar", () => {
  it("cancels an accidental with a natural, and carries it otherwise", () => {
    expect(writtenAccidentals(parsePitches("F#4 F4"), 0)).toEqual([1, 0])
    expect(writtenAccidentals(parsePitches("F#4 F#4"), 1)).toEqual([undefined, undefined])
    expect(writtenAccidentals(parsePitches("F#4 F#4"), 0)).toEqual([1, undefined])
    expect(writtenAccidentals(parsePitches("F4 F#4 F5 F#5"), 1)).toEqual([0, 1, 0, 1])
    // only on the same line or space: another octave keeps the key's
    expect(writtenAccidentals(parsePitches("Bb4 B5"), 0)).toEqual([-1, undefined])
  })
})

describe("the course", () => {
  it("has no exercises in a key before it's taught, then mixes the keys met", () => {
    const keysOf = (ref: { lesson: LessonDef }) => new Set(ref.lesson.keySignatures)
    const refs = allLessons()
    const firstKeyLesson = refs.findIndex(r => (r.lesson.newKeys ?? []).length > 0)
    for (const ref of refs.slice(0, firstKeyLesson)) {
      expect([ref.lesson.id, [...keysOf(ref)]]).toEqual([ref.lesson.id, [0]])
    }
    const later = refs.filter(r => r.chapterIndex >= 5)
    expect(later.some(r => keysOf(r).size >= 7)).toBe(true)
    // lessons that mix keys really do put exercises in more than one
    for (const ref of refs.filter(r => keysOf(r).size > 2)) {
      const sigs = new Set<number>()
      for (let seed = 1; seed <= 5; seed++) {
        generateLesson(ref.lesson, 12, seed).forEach((e: Exercise) => sigs.add(e.keySignature))
      }
      expect([ref.lesson.id, sigs.size > 1]).toEqual([ref.lesson.id, true])
    }
  })

  it("weights a chapter's new keys to half", () => {
    const chapters: ChapterDef[] = [{
      id: "x", title: "x", description: "x",
      lessons: [
        { id: "x1", title: "x", notes: {}, difficulty: 1, newKeys: [1, -1] },
        { id: "x2", title: "x", notes: {}, difficulty: 1 },
      ],
      test: { id: "xt", title: "x", notes: {}, difficulty: 5 },
    }]
    const [chapter] = withKeys(chapters)
    expect([...chapter.lessons[1].keySignatures!].sort()).toEqual([-1, 0, 0, 1])
    expect(chapter.test.keys).toEqual([-1, 0, 1])
  })

  it("has no ear training", () => {
    for (const ref of allLessons()) {
      for (const kind of Object.keys(ref.lesson.mix ?? {})) {
        expect(["readNotes", "writeNotes", "readKey", "readInterval", "writeInterval"]).toContain(kind)
      }
    }
  })

  it("makes every test longer than a lesson", () => {
    for (const chapter of CHAPTERS) {
      expect(chapter.test.exerciseCount).toBe(16)
    }
  })

  it("gives every lesson a different id", () => {
    const ids = allLessons().map(r => r.lesson.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("keeps every note near its stave", () => {
    for (const ref of allLessons()) {
      for (const set of [ref.lesson.notes, ref.lesson.reviewNotes ?? {}]) {
        for (const [clef, list] of Object.entries(set)) {
          for (const p of parsePitches(list)) {
            const pos = stavePosition(p, clef as "treble" | "bass")
            expect([ref.lesson.id, pos >= -6 && pos <= 14]).toEqual([ref.lesson.id, true])
          }
        }
      }
    }
  })
})
