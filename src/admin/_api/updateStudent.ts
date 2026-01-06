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

  if (data.email == '') {
    return { status: "error", message: "Email is verplicht" };
  }

  if (data.name == '') {
    return { status: "error", message: "Naam is verplicht" };
  }

  const foundUser = await functions.prisma.user.findFirst({
    where: {
      email: data.oldEmail,
    },
  })

  let newData: {name: string, email?: string} = {name: data.name};

  console.log(foundUser)
  if (foundUser?.provider == 'credentials') {
    if (!data.email.endsWith('@student.gildeopleidingen.nl') && !data.email.endsWith("@rocgilde.nl")) {
      return { status: "error", message: "Email moet eindigen op @student.gildeopleidingen.nl of @rocgilde.nl" };
    }
    data.email = data.email;
  } else if (foundUser?.provider == 'google') {
    console.log(1)
    if (data.email != foundUser.email) {
      console.log(2)
      return { status: "error", message: "Je kan geen email aanpassen van een gmail account" };
    }
  }

  const updateUser = await functions.prisma.user.update({
    where: {
      id: data.id,
    },
    data: newData
  });

  return {
    status: "success",
    result: updateUser
  };
}

export { auth, api }