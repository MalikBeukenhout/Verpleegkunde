import { PrismaClient } from '@prisma/client';
import generateMatchingGame from '../_functions/server/generateMatchingGame';
import generateGame from '../_functions/server/generateGames';
import shuffleArray from '../_functions/server/shuffleArray';
import { authSetup, sessionLayout } from 'config';

interface Functions {
  prisma: PrismaClient;
  saveSession: (sessionId: string, data: Record<string, any>) => Promise<boolean>;
  getSession: (sessionId: string) => Promise<Record<string, any> | {}>;
  deleteSession: (sessionId: string) => Promise<boolean>;
  tryCatch: <T, P>(func: (values: P) => Promise<T> | T, params?: P) => Promise<[any, T | null]>;
  [key: string]: any; // allows for other functions that are not defined as a type but do exist in the functions folder
};

interface ApiParams {
  data: Record<string, any>;
  functions: Functions;
  user: sessionLayout;
};


const auth: authSetup = {
  login: true, //* checks if the session data has an id. 
  additional: [
    { key: 'groupId', mustBeFalsy: false }, //* checks if the groupId is truethy, so if groupId is an empty string or 0 it will not pass
  ]
}

interface ProgressionProp {
  status: "active" | "completed";
  correctQuestions: number;
  selfCorrectedQuestions: number;
  totalQuestions: number;
  wrongQuestions: number;
  questionType: 'question' | 'answer' | 'random'; // if the question should be the question value or the answer value, random it will chose question or answer for each question randomly
  repeatWrong: boolean // if true than a wrong answer will be put back in the list, the previous answers will be stored
  questions: {
    data: Record<string, any>;
    answerData: Record<string, any> | string;
    status: "correct" | "incorrect" | "selfCorrected" | "notAnswered";
    questionType: 'flashcard' | 'multipleChoice' | 'openQuestion' | 'scrabble' | 'matching';
    prevAnswers?: [];
  }[]
}

const gameChance = {
  'flashcard': 2,
  'multipleChoice': 2,
  'openQuestion': 2,
  'scrabble': 3 // we make scrabble more cause it requires atleast 3 words and if you have e.g 3 categories you will automaticly have 9 games that use 1 word
}

const api = async ({ data, functions, user }: ApiParams) => {

  const { selectedTasks, repeatWrong, questionType } = data.aditionalTaskData

  if (!data.taskId) { 
    return {
      status: 'error',
      message: 'task.noTaskId'
    }
  }
  
  const task = await functions.prisma.taskAccess.findFirst({
    where: {
      taskId: data.taskId,
      groupId: user.groupId
    }
  })

  if (!task) {
    return {
      status: 'error',
      message: 'task.noAccess'
    }
  }

  const progression: ProgressionProp = {
    status: "active",
    correctQuestions: 0,
    selfCorrectedQuestions: 0,
    wrongQuestions: 0,
    totalQuestions: 0,
    questionType: questionType,
    repeatWrong: repeatWrong,
    questions: []
  }


  let categories;
  console.log(data.aditionalTaskData.remainingTaskList)
  if (data.aditionalTaskData.remainingTaskList && data.aditionalTaskData.remainingTaskList.length > 0) {
    categories = data.aditionalTaskData.remainingTaskList;
  } else {
    // get the categories of the task
    categories = await functions.prisma.taskCategory.findMany({
      where: {
        taskId: data.taskId
      }, include: {
        taskQuestion: true
      }
    })
  }

  // get the categories of the task
  // const categories = await functions.prisma.taskCategory.findMany({
  //   where: {
  //     taskId: data.taskId
  //   }, include: {
  //     taskQuestion: true
  //   }
  // })  

  // console.log(categories);
  // console.log(data.aditionalTaskData.remainingTaskList)
  // for (const category of categories) {
    // if (!category.taskQuestion) continue;
    // category.taskQuestion = shuffleArray(category.taskQuestion)
    // console.log(category.taskQuestion);
  // }
  // for (const category of data.aditionalTaskData.remainingTaskList) {
    // console.log(category.taskQuestion);
  // }
  // if (true) { return }

  if (selectedTasks.includes('matching')) {
    // store the total questions amount so we can use it when generating the matching games
    const totalQuestions = categories.reduce((acc: number, category: { taskQuestion: {}[] }) => {
      return acc + category.taskQuestion.length
    }, 0)

    // select a random category
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const questions = randomCategory.taskQuestion;

      // first we check if the user wants the matching game, this is cause it takes 8 - 10 questions to generate a matching game from the same category
    const matchingGamesAmount = Math.floor(totalQuestions / 11); // rounds down to the nearest integer
    // const matchingGamesAmount = Math.floor(totalQuestions / 20); // rounds down to the nearest integer
    let totalMatchingGames = 0
    while (totalMatchingGames < matchingGamesAmount) {
      const result = generateMatchingGame({ questions })
      if (!result) continue;

      progression.questions.push({
        data: result,
        answerData: {},
        status: "notAnswered",
        questionType: 'matching'
      })
      totalMatchingGames++
    }
  }
  
  // we generate a random value for each iteration and use totalGameChange with generating this value
  // than we call weightedGamePool[randomIndex] to get a random task
  // we also use selectedTasks to get the tasks that the client selected
  const totalGameChance = Object.entries(gameChance)
  .filter(([game]) => selectedTasks.includes(game)) // only include allowed games
  .reduce((acc, [, weight]) => acc + weight, 0);

  const weightedGamePool = Object.entries(gameChance)
    .filter(([game]) => selectedTasks.includes(game))
    .flatMap(([game, weight]) => Array(weight).fill(game));

  // here we loop over each category, we use the questions of each category and generate the games for the client 
  for (const category of categories) {
    const questions = category.taskQuestion;
    if (!questions) continue;

    let tempCounter = 0
    // let tempCounter2 = 0 // this one is used to avoid recursion when the only options are scrabble and multipleChoice
    while (questions.length > 0) {
      const randomIndex = Math.floor(Math.random() * totalGameChance);
      const nextGame = weightedGamePool[randomIndex]; // This will be one of the games based on weight

      const result = generateGame({ questions, nextGame: (nextGame == 'scrabble' || nextGame =='multipleChoice') && questions.length < 4 ? '' : nextGame  })
      // if we only have scrabble and or multipleChoice as options for the nextGame and the result is null than if we do nothing it will be recursive
      // because of this we have a counter and after it being at 10 we remove these from the game pool and if the gamepool than has no options it will select either flashcard or openQuestion randomly
      if (!result) { 
        // tempCounter2++;
        // if (tempCounter2 > 10) {
        // if ()
          // weightedGamePool.splice(weightedGamePool.indexOf('scrabble'), 1);
          // weightedGamePool.splice(weightedGamePool.indexOf('multipleChoice'), 1);

          // if (weightedGamePool.length == 0) {
          //   weightedGamePool.push('flashcard', 'openQuestion');
          // }
        // }
        continue 
      };
      progression.questions.push(result);
    
      tempCounter++;
      if (tempCounter % 10 == 0) {
        console.log('tempCounter', tempCounter);
        await new Promise(resolve => setTimeout(resolve, 1)); // avoid crashing the server 
      }
      if (tempCounter > 2000) { 
        console.log('break break break !!!!', tempCounter);
        break; 
      }
    }
  }

  const newProgression = {
    ...progression,
    totalQuestions: progression.questions.length,
    questions: shuffleArray(progression.questions)
  }

  // save the progression
  const result = await functions.prisma.userProgression.create({
    data: {
      userId: user.id,
      taskId: data.taskId,
      progress: JSON.stringify(newProgression)
    }
  })

  if (!result) {
    return {
      status: 'error',
      message: 'task.noAccess'
    }
  }

  if (typeof result.progress == 'string') {
    result.progress = JSON.parse(result.progress);
  }

  return {
    status: 'success',
    result
    // result: newProgression
  };
}

export { auth, api }