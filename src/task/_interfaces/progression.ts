export interface GameQuestion {
  data: Record<string, any>;
  answerData: Record<string, any>;
  status: "correct" | "incorrect" | "selfCorrected" | "notAnswered";
  questionType: 'flashcard' | 'multipleChoice' | 'openQuestion' | 'matching' | 'scrabble';
  prevAnswers?: any[];
}

export interface progressProps {
  status: "active" | "completed";
  correctQuestions: number;
  selfCorrectedQuestions: number;
  wrongQuestions: number;
  totalQuestions: number;
  questionType: 'question' | 'answer' | 'random';
  repeatWrong: boolean;
  question: GameQuestion;
}

export interface completeProgression {
  id: string;
  userId: string;
  taskId: string;
  progress: Omit<progressProps, 'question'> & {
    questions: GameQuestion[];
  };
}