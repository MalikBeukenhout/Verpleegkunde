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
    { key: 'groupId', mustBeFalsy: false }, //* checks if the groupId is truethy, so if groupId is an empty string or 0 it will not pass
  ]
}

const api = async ({ data, functions, user }: ApiParams) => {

  if (!data.taskId) {
    return {
      status: 'error',
    }
  }

  const taskAccess = await functions.prisma.taskAccess.findFirst({
    where: {
      taskId: data.taskId,
      groupId: user.groupId
    }
  })

  if (!taskAccess) {
    return {
      status: 'error',
    }
  }

  if (data.finished) {
    data.progression.progress.status = 'completed'
  }

  void await functions.prisma.userProgression.update({
    where: {
      id: data.progression.id
    },
    data: {
      progress: JSON.stringify(data.progression.progress),
    }
  })

  return {
    status: 'success',
  };
}

export { auth, api }