import { advancedQuestion } from "./constructors";

// scrabble loop over data, split each answer and remove trailing and leading whitespaces and commas. in the loop where the main value is true set the header to be the question value
export interface scrabble extends advancedQuestion {
  questionType: 'openquestion';
}