import { baseQuestion } from "./constructors";

// flashcard just set the question to be the question value and the answer to be the answer value
export interface flashcard extends baseQuestion {
  questionType: 'flashcard';
}