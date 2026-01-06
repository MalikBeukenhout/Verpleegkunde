import { advancedQuestion } from "./constructors";

// multiple choice loop over data and add the answers to the list and if the main value is true than the header should be the question
export interface multipleChoice extends advancedQuestion {
  questionType: 'flashcard';
}