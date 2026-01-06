export interface baseQuestion {
  data: {
      question: string;
      answer: string;
  };
  answerData: Record<string, any>;
  status: 'notAnswered' | 'answered' | 'skipped';
  questionType: string;
}

export interface advancedQuestion {
  data: {
      question: string;
      answer: string;
      main?: Boolean // if this value is true than it should be the main question
  }[],
  answerData: {},
  status: 'notAnswered' | 'answered' |'skipped',
  questionType: string
}
