import { baseQuestion } from "./constructors";

// open question just set the question to be the question value and the answer to be the answer value
export interface openQuestion extends baseQuestion {
  questionType: 'openquestion';
}