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
    {key: "admin", value: true}
  ]
}
const api = async ({ functions }: ApiParams) => {
  const students = await functions.prisma.user.findMany({
    // where: {
    //   admin: false,
    // },
    include: {
      userAccess: {
        include: {
          group: {
            include: {
              taskAccess: true
            }
          }
        },
      },
      userProgression: true
    },
  });
  return {
    status: "success" ,
    result: students
  };
}

export { auth, api }