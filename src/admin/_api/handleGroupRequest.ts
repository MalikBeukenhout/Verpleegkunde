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
const api = async ({ functions, data }: ApiParams) => {
    const removeRequest = await functions.prisma.groupRequest.delete({
        where: {
          userId: data.userId,
          groupId: data.groupId 
        }
      });

      const giveAccess = await functions.prisma.groupAccess.create({
        data: {
            groupId: data.groupId,
            userId: data.userId
        }
      })


  return {
    status: "success" ,
    result: removeRequest, giveAccess
  };
}

export { auth, api }