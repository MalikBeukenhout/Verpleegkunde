// src/dashboard/_api/saveUser.ts
import { PrismaClient } from '@prisma/client';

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
  user: Record<string, any>;
};


const auth = {
  login: true, // if true than it will check if your session data contains the values you get when logging in, the values that are on default applied to your session when logging in are stored in the config.ts file in the userData array 
  additional: [ // you can add additional checks to your session, below we check if the user that called the api is an admin and if the user is has a groupId
    // { key: 'admin', value: true }
    // { key: 'groupId', type: 'string' }
  ]
}

const api = async ({ data, functions }: ApiParams) => {
    console.log("Called saveCategory API", data);
  
    if (!data.categoryId || typeof data.name !== "string") {
      return {
        status: "error",
        message: "Invalid input",
      };
    }
  
    try {
      const updatedCategory = await functions.prisma.taskCategory.update({
        where: { id: data.categoryId },
        data: { name: data.name },
      });
  
      return {
        status: "success",
        message: "Categorie opgeslagen",
        data: updatedCategory,
      };
    } catch (error) {
      console.error("Error saving category:", error);
      return {
        status: "error",
        message: "Kon categorie niet opslaan",
      };
    }
  };
  
  export { auth, api };