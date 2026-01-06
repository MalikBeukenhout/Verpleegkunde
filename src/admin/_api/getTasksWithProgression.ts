import { PrismaClient } from '@prisma/client';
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
    { key: 'admin', value: true }
    // { key: 'groupId', mustBeFalsy: false }, //* checks if the groupId is truethy, so if groupId is an empty string or 0 it will not pass
  ]
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  categories: {
    id: string;
    name: string;
    questions?: {
      id: string;
      question: string;
      answer: string;
    }[]
  }[];
}

interface getTaskDataProps {
  accessableTasks: {
    taskId: string;
    id: string;
    groupId: string;
    createdAt: Date;
  }[],
  functions: Functions;
}

const getTaskData = async ({ accessableTasks, functions }: getTaskDataProps) => {
  const tasks: Task[] = [];

  // we loop over these tasks and get the data for each task
  for (const task of accessableTasks) {
    const taskData = await functions.prisma.task.findUnique({
      where: {
        id: task.taskId,
      },
    })

    if (!taskData) { continue; }

    // if we found the task with the id we get the categories for that task
    const categories = await functions.prisma.taskCategory.findMany({
      where: {
        taskId: task.taskId,
      },
    })

    if (!categories || categories.length === 0) { continue; }

    // if we found the categories we get the questions for each category
    const tempQuestions: any = [];
    for (const category of categories) {
      const questions = await functions.prisma.taskQuestion.findMany({
        where: {
          categoryId: category.id,
        },
      })

      if (!questions || questions.length === 0) { continue; }

      // we store the questions in a temporary array so we can push them to the categories array after we have collected all the questions for each category
      tempQuestions.push({
        id: category.id,
        questions
      })
    }

    console.log(tempQuestions)
    const flattenedQuestions = tempQuestions.flat();

    tasks.push({
      id: taskData.id,
      title: taskData.name,
      description: taskData.description,
      // categories: categories.map((category: Task["categories"][number]) => ({
      //   id: category.id,
      //   name: category.name,
      //   questions: tempQuestions.find((tempQuestion: any) => tempQuestion.id === category.id).questions
      // }))
      categories: categories.map((category: Task["categories"][number]) => {
        const found = flattenedQuestions.find((tempQuestion: any) => tempQuestion.id === category.id);
        return {
          id: category.id,
          name: category.name,
          questions: found ? found.questions : [] // fallback if not found
        };
      })
    
    })
  }
  return tasks;
}

interface Progression {
  //key is the taskId
  [key: string]: JSON[];
}

interface getProgressionProps {
  accessableTasks: {
    taskId: string;
    id: string;
    groupId: string;
    createdAt: Date;
  }[],
  functions: Functions;
  data: Record<string, any>;
}

const getProgression = async ({ accessableTasks, functions, data }: getProgressionProps) => {
  const progression: Progression = {} 

  // we loop over each task and get the progression for each task
  for (const task of accessableTasks) {
    const tempProgression = await functions.prisma.userProgression.findMany({
      where: {
        taskId: task.taskId,
        userId: data.id,
      },
      orderBy: {
        createdAt: 'asc',
      }
    })

    if (!tempProgression || tempProgression.length == 0) { continue; }

    progression[task.taskId] = tempProgression.map((progression: any) => JSON.parse(progression.progress))
  }
  return progression;
}

const api = async ({ functions, data }: ApiParams) => {

  // first we get the groupId of the given userId stored in data
  const groupId = await functions.prisma.groupAccess.findFirst({
    where: {
      userId: data.id,
    },
    select: {
      groupId: true,
    }
  })

  if (!groupId) {
    return {
      status: 'error',
      error: 'No group found',
    }
  }

  // first we get the tasks that the group the user is in has access to
  const accessableTasks = await functions.prisma.taskAccess.findMany({
    where: {
      groupId: groupId.groupId,
    },
  })

  // then we call the getTaskData function to get the tasks with the categories and questions
  const tasks: Task[] = await getTaskData({ accessableTasks, functions });
  
  // then we get the progression for each task
  const progressions: Progression = await getProgression({ accessableTasks, functions, data });

  return {
    status: 'success',
    result: {
      tasks,
      progressions
    }
  };
}

export { auth, api }