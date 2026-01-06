import { sessionLayout } from 'config';
import { createContext, useContext, useEffect, useState } from 'react';
import Middleware from 'src/_components/middleware';
import { apiRequest } from 'src/_functions/serverRequest';
import initializeRouter from './router';
import { useLocation } from 'react-router-dom';

const Templates = {
  plain: PlainTemplate,
  student: StudentTemplate,
  teacher: TeacherTemplate,
}

function TopNavbar({ children, teacher }: { children: React.ReactNode, teacher: boolean }) {

  const router = initializeRouter();
  const location = useLocation();
  const [session, setSession] = useState<sessionLayout | null>(null);
  const [imgError, setImgError] = useState(false);
  const name = session?.name?.[0]?.toUpperCase() || "?"

  useEffect(() => {
    (async() => {
      setSession(await apiRequest({ name: 'session' }) as sessionLayout);
    })()
  }, [])

  return (
    <div className="w-full h-full overflow-hidden flex flex-col text-black">
      <div className='w-full flex justify-between p-2 bg-white h-14 gap-10'>
        {/* <div>1</div> */}
        <div className='flex gap-2 items-center'>
          {!session?.avatar ? (
            <div className="rounded-full bg-gray-300 text-white flex items-center justify-center font-bold w-8 h-8 select-none">
              {!imgError ? name : "?"}
            </div>
          ) : (
            <img
              className="rounded-full w-8 h-8 select-none"
              src={session?.avatar}
              alt="avatar"
              onError={() => { setImgError(true) }}
            />
          )}
          <h1 className='font-semibold text-lg'>{session?.name.replace(session?.name?.[0], session?.name?.[0]?.toUpperCase())}</h1>
        </div>

        {teacher && (
          <div className='flex-1 flex gap-2'>
            <div 
              className={`rounded-md py-2 px-6 cursor-pointer font-semibold ${location.pathname === "/admin" ? "bg-gray-100" : "bg-transparent"}`}
              onClick={() => {
                router("admin")
              }}
            >Hoofdpagina</div>
            <div 
              className={`rounded-md py-2 px-6 cursor-pointer font-semibold ${location.pathname === "/addTask"? "bg-gray-100" : "bg-transparent"}`}
              onClick={() => {
                router("addTask")
              }}
            >Opdracht aanmaken</div>
          </div>
        )}

        <button 
          className='bg-gray-100 rounded-md py-2 px-6 cursor-pointer font-semibold'
          onClick={() => apiRequest({ name:'logout' })}
        >Uitloggen</button>
      </div>
      <div className='overflow-x-hidden overflow-y-auto w-full h-[calc(100%-56px)]'>
        <Middleware>
          {children}
        </Middleware>
      </div>
    </div>
  )
}

function StudentTemplate({ children }: { children: React.ReactNode }) {
  return <TopNavbar children={children} teacher={false} />
}

function TeacherTemplate({ children }: { children: React.ReactNode }) {
  return <TopNavbar children={children} teacher={true} />
}

function PlainTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full h-full">
      {children}
    </div>
  )
}

type Template =  'plain' | 'student' | 'teacher';
const TemplateContext = createContext<{ setTemplate: (template: Template) => void; }>({ setTemplate: () => { return; } });

export function useTemplate() {
  return useContext(TemplateContext);
}

export default function TemplateProvider({ children }: { children: React.ReactNode }) {
  const [template, setTemplate] = useState<Template>('plain');

  const SelectedTemplate = Templates[template] || PlainTemplate;

  return (
    <TemplateContext.Provider value={{ setTemplate }}>
      <SelectedTemplate>{children}</SelectedTemplate>
    </TemplateContext.Provider>
  );
}