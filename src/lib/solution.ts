// What the feedback after a wrong answer shows: the right answer, in words and (for notes
// to write) on a stave.

import {
  Clef,
  KeySignature,
  NamingSystem,
  Pitch,
  diatonicNumber,
  intervalBetween,
  intervalName,
  intervalNumberName,
  letterNames,
  midiNumber,
  noteLabel,
} from "music-lib/theory"
import { Exercise } from "./lesson_gen"

export interface Solution {
  text: string
  stave?: { clef: Clef, keySignature: KeySignature, notes: Pitch[], given: number }
}

const names = (ps: Pitch[], naming: NamingSystem) => ps.map(p => noteLabel(p, naming)).join(" ")

const article = (word: string) => (/^[aeiou]/.test(word) ? "an " : "a ") + word

// countInterval explains an interval between two notes: the letters it spans for its size,
// and the semitones for its quality, if it's named by quality
export function countInterval(a: Pitch, b: Pitch, byQuality: boolean): string {
  const [low, high] = diatonicNumber(a) <= diatonicNumber(b) ? [a, b] : [b, a]
  const i = intervalBetween(low, high)
  const letters = [...Array(i.number)].map((_, k) => letterNames[(low.letter + k) % 7])
  const span = i.number <= 8 ? ` (${letters.join(" ")})` : ""
  if (!byQuality) {
    return `${i.number} letters${span}: ${article(intervalNumberName(i.number))}`
  }
  const semitones = midiNumber(high) - midiNumber(low)
  return `${i.number} letters${span} and ${semitones} semitones: ${article(intervalName(i))}`
}

export function solution(ex: Exercise, naming: NamingSystem): Solution {
  switch (ex.kind) {
    case "readNotes":
      return { text: `${ex.notes.length == 1 ? "It's" : "They're"} ${names(ex.notes, naming)}` }
    case "writeNotes":
      return {
        text: ex.targets.length == 1 ? `${names(ex.targets, naming)} goes here (or an octave away):` : "Like this (or an octave away):",
        stave: { clef: ex.clef, keySignature: ex.keySignature, notes: ex.targets, given: 0 },
      }
    case "writeInterval": {
      const [low, high] = ex.direction == "up" ? [ex.given, ex.target] : [ex.target, ex.given]
      return {
        text: `${noteLabel(low, naming)} up to ${noteLabel(high, naming)} is ${countInterval(low, high, ex.quality != undefined)}`,
        stave: { clef: ex.clef, keySignature: ex.keySignature, notes: [ex.given, ex.target], given: 1 },
      }
    }
    case "readInterval": {
      const [a, b] = ex.notes
      const [low, high] = diatonicNumber(a) <= diatonicNumber(b) ? [a, b] : [b, a]
      const byQuality = !/^\d/.test(ex.answer)
      return { text: `${noteLabel(low, naming)} up to ${noteLabel(high, naming)} is ${countInterval(low, high, byQuality)}` }
    }
    case "readKey":
      return { text: `It's ${ex.answer}` }
  }
}
