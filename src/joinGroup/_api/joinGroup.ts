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
    { key: 'admin', value: false }, //* checks if admin = false
  ]
}

const api = async ({ data, functions, user }: ApiParams) => {

  console.log(data)
  const groupIdResult = await functions.prisma.group.findFirst({
    where: {
      groupCode: data.groupCode
    }
  })


  if (!groupIdResult) {
    return {
      status: "error",
      message: "joinGroup.noGroupFound"
    }
  } else {
    const exactMatch = groupIdResult.groupCode === data.groupCode;
    if (!exactMatch) {
      return {
        status: "error",
        message: "joinGroup.noGroupFound"
      }
    }
  }
  
  // Check if user already has a pending request
  const existingRequest = await functions.prisma.groupRequest.findUnique({
    where: {
      userId: user.id
    }
  });

  if (existingRequest) {
    return {
      status: "info",
      message: "joinGroup.pendingRequest"
    }
  }
  
  void await functions.prisma.groupRequest.create({
    data: {
      groupId: groupIdResult.id,
      userId: user.id
    }
  })

  return {
    status: "success",
    message: "joinGroup.success"
  };
}

export { auth, api }