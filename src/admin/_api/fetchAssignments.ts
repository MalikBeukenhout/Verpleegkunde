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

const api = async ({ functions }: ApiParams) => {
  const assignments = await functions.prisma.task.findMany({
    include: {
      taskAccess: {
        include: {
          group: true
        }
      }
    }
  });

  let access: { id: string; groups: string[] }[] = [];
  for (const assignment of assignments) {
    access.push({
      id: assignment.id,
      groups: assignment.taskAccess.map((group) => group.groupId),
    })
  }

  const result = [];

  for (const assignment of assignments) {
    result.push({
      id: assignment.id,
      name: assignment.name,
      description: assignment.description,
      groupCode: assignment.taskAccess.map((group) => group.group.groupCode),
      groups: access.find((a) => a.id === assignment.id)?.groups || [],
      createdAt: assignment.createdAt,
      // groups: assignment.groups
    })
  }

  return {
    status: "success" ,
    result
  };
}

export { auth, api }