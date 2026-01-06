import { PrismaClient } from '@prisma/client';
import path from 'path';
import { promises as fs } from 'fs';
import * as cheerio from 'cheerio';
import { exec } from 'child_process';
import { fileTypeFromBuffer } from 'file-type';
import { fileURLToPath } from 'url';
import { promisify } from 'util';
import { authSetup, sessionLayout } from 'config';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Functions {
  prisma: PrismaClient;
  saveSession: (sessionId: string, data: Record<string, any>) => Promise<boolean>;
  getSession: (sessionId: string) => Promise<Record<string, any> | {}>;
  deleteSession: (sessionId: string) => Promise<boolean>;
  tryCatch: <T, P>(func: (values: P) => Promise<T> | T, params?: P) => Promise<[any, T | null]>;
  [key: string]: any; // allows for other functions that are not defined as a type but do exist in the functions folder
};

interface Category {
  header: string;
  questions: { left: string, right: string }[];
}

interface ApiParams {
  data: Record<string, any>;
  functions: Functions;
  user: sessionLayout;
};


const auth: authSetup = {
  login: true, //* checks if the session data has an id. 
  additional: []
}

// Utility to delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Utility to safely delete a file with retry on EBUSY
const safeUnlink = async (filePath: string, retries = 5, delay = 300) => {
  for (let i = 0; i < retries; i++) {
    try {
      await fs.unlink(filePath);
      return;
    } catch (err: any) {
      if (err.code === 'EBUSY' && i < retries - 1) {
        await sleep(delay);
      } else {
        throw err;
      }
    }
  }
};

const api = async ({ data }: ApiParams) => {

  const buffer = Buffer.from(data.file as ArrayBuffer);
  const type = await fileTypeFromBuffer(buffer);

  if (!type || !['doc', 'docx', 'odt'].includes(type.ext)) {
    return { success: false, result: 'Unsupported file type' };
  }

  const ext = `.${type.ext}`;
  const baseFileName = `file-${Date.now()}`;
  const wordFilePath = path.join(__dirname, 'uploads', `${baseFileName}${ext}`);
  const htmlFilePath = path.join(__dirname, 'uploads', `${baseFileName}.html`);

  // Save file
  await fs.writeFile(wordFilePath, buffer);
  await fs.chmod(wordFilePath, 0o666);
  // console.log('Saved Word file at:', wordFilePath);

  // for (let i = 0; i < 10; i++) {
    // if (await fs.stat(wordFilePath).then(() => true).catch(() => false)) break;
  //   console.log('waiting for file to appear')
  //   await sleep(500);
  //   if (i == 9) return { success: false, result: 'Timeout waiting for file to appear' };
  // }
  for (let i = 0; i < 10; i++) {
    try {
      await fs.stat(wordFilePath)
      break;
    } catch (err) {
      console.log('kakak1')
      await sleep(500);
      if (i == 9) return { success: false, result: 'Timeout waiting for file to appear' };
    }
  }

  // Convert to HTML using LibreOffice
  // const command = `"C:\\Program Files\\LibreOffice\\program\\soffice.exe" --headless --convert-to html "${wordFilePath}" --outdir "${path.dirname(wordFilePath)}"`;
  const command = `"${process.env.LIBREOFFICEPATH}" --headless --convert-to html "${wordFilePath}" --outdir "${path.dirname(wordFilePath)}"`;

  // console.log("Running command:", command);
  const { stdout, stderr } = await execAsync(command);
  console.log('LibreOffice stdout:', stdout);
  console.log('LibreOffice stderr:', stderr);

  for (let i = 0; i < 10; i++) {
    try {
      await fs.stat(htmlFilePath)
      break;
    } catch (err) {
      console.log('kakak2')
      await sleep(500);
      if (i == 9) return { success: false, result: 'Timeout waiting for file to appear' };
    }
  }

  // Read and parse HTML

  // Wait for file to appear (max 5 seconds)
  // for (let i = 0; i < 10; i++) {
  //   if (await fs.stat(htmlFilePath).then(() => true).catch(() => false)) break;
  //   console.log('waiting for file to appear')
  //   await sleep(500);
  //   if (i == 9) return { success: false, result: 'Timeout waiting for file to appear' };
  // }

  const html = await fs.readFile(htmlFilePath, 'utf8');
  const $ = cheerio.load(html);

  const output: Category[] = []
  // @ts-ignore
  $('table').each((index, element: HTMLElement) => {
    // console.log(element)
    // @ts-ignore
    const previousP = $(element).prev('p').text().trim().replace(/\s+/g, ' ');
    if (!previousP) return;

    const category: Category = { header: previousP, questions: [] };

    // @ts-ignore
    $(element).find('tr').each((_, row: HTMLElement) => {
      // @ts-ignore
      const tds = $(row).find('td');
      const leftText = tds.eq(0).text().trim().replace(/\s+/g, ' ').replace(/^[^\.]+\./, '').replace(/^-\s?/, '');
      const rightText = tds.eq(1).text().trim().replace(/\s+/g, ' ').replace(/^[^\.]+\./, '').replace(/^-\s?/, '');

      if (leftText && rightText) {
        category.questions.push({ left: leftText, right: rightText })
      }
    });

    output.push(category)
  });

  // Cleanup
  // await fs.unlink(wordFilePath);
  // await fs.unlink(htmlFilePath);
// Kick off background cleanup
  // (async () => {
  //   await sleep(1000); // optional initial delay
  //   retryUntilSuccess(() => safeUnlink(wordFilePath));
  //   retryUntilSuccess(() => safeUnlink(htmlFilePath));
  // })();
  (async() => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await safeUnlink(wordFilePath);
      await safeUnlink(htmlFilePath);
    } catch (err) {
      console.error('Error during cleanup:', err);
    }
  })();
  // await safeUnlink(wordFilePath);
  // await safeUnlink(htmlFilePath);
  // console.log('Temporary files deleted');

  return {
    status: 'success',
    result: {
      rawHTMLContent: html,
      output
    },
  };

}

export { auth, api }