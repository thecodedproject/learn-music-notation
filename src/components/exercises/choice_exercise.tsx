import { useState } from "react"
import { ChoiceExercise as Ex } from "../../lib/lesson_gen"
import { ChoiceTiles } from "../choice_tiles"
import { Score } from "../score"
import { ExerciseProps } from "./types"

const PROMPTS: Record<Ex["kind"], string> = {
  readInterval: "What's the interval between these notes?",
  readKey: "Which major key has this key signature?",
}

// ChoiceExercise is answered by picking one of a few named choices: an interval, a key
export function ChoiceExercise({ exercise, locked, revealed, onAnswer }: ExerciseProps<Ex>): JSX.Element {
  const [picked, setPicked] = useState<string>()

  const pick = (choice: string) => {
    if (locked) return
    setPicked(choice)
    // hear the interval before finding out, to tie its sound to its look and name
    onAnswer(choice == exercise.answer, exercise.kind == "readInterval" ? exercise.played : undefined)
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
