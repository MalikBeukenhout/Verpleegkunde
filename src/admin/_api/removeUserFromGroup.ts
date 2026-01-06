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
  console.log(data)

  let removedUserFromGroup;
  if (data.id) {
    removedUserFromGroup = await functions.prisma.groupAccess.delete({
      where: { id: data.id }
    });
  } else if (data.userId) {
    removedUserFromGroup = await functions.prisma.groupAccess.deleteMany({
      where: { userId: data.userId }
    });
  } else {
    return { status: 'error' }
  }

  return {
    status: "success" ,
    result: removedUserFromGroup
  };
}

export { auth, api }