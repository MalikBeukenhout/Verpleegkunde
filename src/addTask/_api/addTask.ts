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
  additional: []
}

const api = async ({ data, functions }: ApiParams) => {

  if (!data.taskData || data.taskData.length === 0) {
    return {
      status: 'error',
      message: 'addTask.server.noTaskData',
    }
  }

  if (!data.groups || data.groups.length === 0) {
    return {
      status: 'error',
      message: 'addTask.server.noGroups',
    }
  }

  if (!data.taskName) {
    return {
      status: 'error',
      message: 'addTask.server.noTaskName',
    }
  }

  const taskData = data.taskData;
  const groups = data.groups;
  const taskName = data.taskName;
  const taskDescription = data.taskDescription;

  console.log(1)

  const newTask = await functions.prisma.task.create({
    data: {
      name: taskName,
      description: taskDescription,
    }
  })

  if (!newTask) {
    return {
      status: 'error',
      message: 'addTask.server.createTaskError',
      messageParams: {
        taskName: taskName,
      }
    }
  }

  for (const group of groups) {
    const linkedTaskToGroup = await functions.prisma.taskAccess.create({
      data: {
        taskId: newTask.id,
        groupId: group.id,
      }
    })

    if (!linkedTaskToGroup) {
      return {
        status: 'error',
        message: 'addTask.server.linkTaskToGroupError',
        messageParams: {
          groupName: group.name,
        }
      }
    }
  }

  console.log(1.1)

  for (const category of taskData) {
    if (!category.header) { continue; }
    const newCategory = await functions.prisma.taskCategory.create({
      data: {
        name: category.header,
        taskId: newTask.id,
      }
    })

    if (!newCategory) {
      return {
        status: 'error',
        message: 'addTask.server.createCategoryError',
        messageParams: {
          categoryName: category.header,
        }
      }
    }

    console.log(2)

    for (const question of category.questions) {
      if (!question.left || !question.right) { continue; }
      const newQuestion = await functions.prisma.taskQuestion.create({
        data: {
          categoryId: newCategory.id,
          question: question.left,
          answer: question.right,
        }
      })
      if (!newQuestion) {
        return {
          status: 'error',
          message: 'addTask.server.createQuestionError',
          messageParams: {
            question: `${question.left} - ${question.right}`
          }
        }
      }
    }

    console.log(3)
  }

  return {
    status: 'success',
    message: 'addTask.server.success',
  };
}

export { auth, api }