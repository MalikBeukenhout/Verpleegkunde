interface Props { 
  questions: {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    categoryId: string;
    question: string;
    answer: string;
  }[];
  nextGame: string;
}

interface GameQuestion {
  data: Record<string, any>;
  answerData: Record<string, any> | string;
  status: "correct" | "incorrect" | "selfCorrected" | "notAnswered";
  questionType: "flashcard" | "multipleChoice" | "openQuestion" | "scrabble" | "matching";
  prevAnswers?: [];
} 

export default function generateGame({ questions, nextGame }: Props): GameQuestion | undefined {
  // console.log(nextGame)
  if (nextGame == 'flashcard' || nextGame == 'openQuestion' || nextGame == '' || !nextGame) {
    // for flashcard and openQuestion we just select a single random row from the questions array and remove it from the array
    if (questions.length < 1) { return; }

    const temp = Math.floor(Math.random() * questions.length);
    if (!questions[temp]) { return; }
    const selected = questions.splice(temp, 1)[0];
    console.log('yesyse')
    return {
      data: { question: selected.question, answer: selected.answer },
      answerData: {},
      status: 'notAnswered',
      questionType: nextGame == 'flashcard' || nextGame == 'openQuestion' ? nextGame : Math.random() > 0.5 ? 'flashcard' : 'openQuestion' // if nextGame is empty or undefined we randomly select either flashcard or openQuestion
    }

    
  } else if (nextGame == 'multipleChoice' || nextGame == 'scrabble') {
    // for multipleChoice and scrabble we select 4 random rows from the questions array and than we remove just 1 row wich will be the correct answer
    if (questions.length < 4) { return; }

    const selected = [];
    const copy = questions.slice(); // we make a copy of questions so we can remove the selected rows to avoid duplication without actually removing the items from the original array
    for (let i = 0; i < 4; i++) {
      // select random item from copy
      const temp = Math.floor(Math.random() * copy.length); 
      const selectedQuestion = copy.splice(temp, 1)[0];

      // save the item and if it is the last iteration we remove it from the original array
      // this will make it so the last item in the array is always the right answer in our case so we shuffle the selected array after the loop
      if (i === 3) {
        // we remove the selected row from the original array
        const index = questions.indexOf(selectedQuestion);
        if (index !== -1) { 
          questions.splice(index, 1); 
          selected.push({ question: selectedQuestion.question, answer: selectedQuestion.answer, main: true});
        } else {
          continue;
        }
      } else {
        selected.push({ question: selectedQuestion.question, answer: selectedQuestion.answer });
      }

    }

    return {
      data: selected,
      answerData: {},
      status: 'notAnswered',
      questionType: nextGame
    }
    
  }
}