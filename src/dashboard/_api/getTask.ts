import { PrismaClient } from '@prisma/client';
import { authSetup, sessionLayout } from 'config';

interface Functions {
  prisma: PrismaClient;

  saveSession: (sessionId: string, data: any) => Promise<boolean>;
  getSession: (sessionId: string) => Promise<any | null>;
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
  login: true,
  additional: []
}

const api = async ({ data, functions }: ApiParams) => {

  const task: Record<string, {question: string, answer: string}[]> = {}

  const categoryResult = await functions.prisma.taskCategory.findMany({
    where: {
      taskId: data.taskId
    }
  })

  for (const category of categoryResult) {
    task[category.name] = []
    const questionResult = await functions.prisma.taskQuestion.findMany({
      where: {
        categoryId: category.id
      }
    })

    for (const question of questionResult) {
      task[category.name].push({
        question: question.question,
        answer: question.answer
      })
    }
  }

  return { status: 'success', result: task }
}

export { auth, api }