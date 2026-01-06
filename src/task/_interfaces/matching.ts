export interface matching {
  data: {
      attempts: number;
      questions: {
          question: string;
          answer: string;
      }[];
      shuffledQuestions: {
          question: string;
          answer: string;
      }[];
  }
  answerData: {}
  status: 'notAnswered' | 'answered' |'skipped',
  questionType: 'matching'
}