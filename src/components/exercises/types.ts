import { Pitch } from "music-lib/theory"
import { Exercise } from "../../lib/lesson_gen"
import { Settings } from "../../lib/settings"

export interface ExerciseProps<E extends Exercise = Exercise> {
  exercise: E
  settings: Settings
  locked: boolean // answered: no more changes
  revealed: boolean // whether the answer was right has been shown
  // playBack is played before the answer is revealed: an interval shown or written, to
  // hear it before finding out whether it was right
  onAnswer: (correct: boolean, playBack?: Pitch[]) => void
}
