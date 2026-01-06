import { PrismaClient } from '@prisma/client';

interface Functions {
  prisma: PrismaClient;
  saveSession: (sessionId: string, data: Record<string, any>) => Promise<boolean>;
  getSession: (sessionId: string) => Promise<Record<string, any> | {}>;
  deleteSession: (sessionId: string) => Promise<boolean>;
  tryCatch: <T, P>(func: (values: P) => Promise<T> | T, params?: P) => Promise<[any, T | null]>;
  [key: string]: any;
}

interface ApiParams {
  data: Record<string, any>;
  functions: Functions;
  user: Record<string, any>;
}

const auth = {
  login: true,
  additional: []
};

const api = async ({ data, functions }: ApiParams) => {
  console.log("Called addQuestion API", data);

  const { question, answer, categoryId } = data;

  if (typeof question !== "string" || typeof answer !== "string" || typeof categoryId !== "string") {
    return {
      status: "error",
      message: "Invalid input",
    };
  }

  try {
    const newQuestion = await functions.prisma.taskQuestion.create({
      data: {
        question,
        answer,
        categoryId,
      },
    });

    return {
      status: "success",
      message: "Vraag toegevoegd",
      data: newQuestion,
    };
  } catch (error) {
    console.error("Error adding question:", error);
    return {
      status: "error",
      message: "Kon vraag niet toevoegen",
    };
  }
};

export { auth, api };
