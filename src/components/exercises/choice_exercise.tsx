import { useEffect, useRef, useState } from "react"
import { ChoiceExercise as Ex } from "../../lib/lesson_gen"
import { playPhrase, stopPlaying } from "../../lib/player"
import { TEMPO_BPM } from "../../lib/settings"
import { ChoiceTiles } from "../choice_tiles"
import { Score } from "../score"
import { ExerciseProps } from "./types"

const PROMPTS: Record<Ex["kind"], string> = {
  readInterval: "What's the interval between these notes?",
  readKey: "Which major key has this key signature?",
}

const AUTOPLAY_DELAY = 450 // ms: let the exercise slide in first
const PLAY_SPEED = 1.5 // times the tempo setting: two notes shouldn't hold things up

// ChoiceExercise is answered by picking one of a few named choices: an interval, a key.
// An interval is played as it appears, to tie its sound to its look and name; an answer
// picked while it's still playing is marked once it has finished.
export function ChoiceExercise({ exercise, settings, locked, revealed, onAnswer }: ExerciseProps<Ex>): JSX.Element {
  const [picked, setPicked] = useState<string>()
  // the interval playing, if it is
  const playing = useRef<Promise<void>>()
  // the wait before it starts
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const mounted = useRef(true)

  useEffect(() => {
    // set here too, as StrictMode runs the cleanup and then this again
    mounted.current = true
    const played = exercise.played
    if (played == undefined || played.length == 0) return
    timer.current = setTimeout(() => {
      const p = playPhrase(played, TEMPO_BPM[settings.tempo] * PLAY_SPEED)
      playing.current = p
      p.then(() => {
        if (playing.current == p) playing.current = undefined
      })
    }, AUTOPLAY_DELAY)
    return () => {
      mounted.current = false
      clearTimeout(timer.current)
      stopPlaying()
    }
  }, [])

  const pick = (choice: string) => {
    if (locked || picked != undefined) return
    setPicked(choice)
    const correct = choice == exercise.answer
    // answered before it started: it would only play over the answer
    clearTimeout(timer.current)
    if (playing.current == undefined) {
      onAnswer(correct)
    } else {
      playing.current.then(() => mounted.current && onAnswer(correct))
    }
  }

  return (
    <div className="exercise">
      <h2 className="exercisePrompt">{PROMPTS[exercise.kind]}</h2>
      <div className="stage">
        <Score clef={exercise.clef} keySignature={exercise.keySignature} notes={exercise.notes}
          size="large" minBeats={exercise.notes.length == 0 ? 1 : undefined} />
      </div>
      <div className="exerciseAnswer">
        <ChoiceTiles choices={exercise.choices} onPick={pick} locked={locked} revealed={revealed} picked={picked} answer={exercise.answer} />
      </div>
    </div>
  )
}
