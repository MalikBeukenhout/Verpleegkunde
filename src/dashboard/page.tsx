import { useEffect, useState } from "react";
import { useTemplate } from "src/_components/templateProvider";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";
import { sessionLayout } from "../../config"
import TaskCard from "./_components/taskCard";
import ProgressionMenu from "./_components/progressionMenu";
import EditNewTask from "./_components/editNewTask";

type AssignmentStatus = "new" | "active" | "completed";

export default function Home() {
  const { setTemplate } = useTemplate();
  
  useEffect(() => {
    setTemplate('student');
  }, []);


  const [editMenu, setEditMenu] = useState(false);
  
  const [session, setSession] = useState<sessionLayout | null>(null);
  const [show, setShow] = useState<{
    show: boolean;
    taskId: string;
    name: string;
    description: string;
    progression: Record<string, any>[] | undefined;
  }>({ show: false, taskId: '', name: '', description: '', progression: undefined });
  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: "session" }) as sessionLayout;
      setSession(response)
    })()
  }, [])

  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  const [tasks, setTasks] = useState<{
    id: string;
    title: string;
    description: string | null;
    categories: {
      id: string;
      name: string;
      questions?: {
        id: string;
        question: string;
        answer: string;
      }[]
    }[];
  }[]>([]);
  const [tasksLoaded, setTasksLoaded] = useState(false);

  // const [progressions, setProgressions] = useState<{[key: string]: JSON[]}>({});
  const [progressions, setProgressions] = useState<{[key: string]: Record<string, any>[]}>({});
  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: "getTasksWithProgression" }) as apiRequestReponse;
      if (response.status == 'success') {
        setTasks(response.result?.tasks);
        setTasksLoaded(true);
        setProgressions(response.result?.progressions);
        setShow({
          ...show,
          progression: response.result?.progressions[show.taskId]
        })
      }
    })()
  }, [refreshTrigger])

  const [activeTab, setActiveTab] = useState<"all" | AssignmentStatus>("all");

  const filteredTasks =
  activeTab === "all"
    ? tasks
    : activeTab === "new"
      ? tasks.filter((task) => !progressions[task.id])
      : tasks.filter((task) =>
          progressions[task.id]?.some((p) => p.status === activeTab)
        );

  const completedTasks = tasks.filter((task) =>
    // progressions[task.id]?.some((p) => p.status === "completed")
    progressions[task.id]?.[0] && progressions[task.id]?.[0].status === "completed"
  );
  const progressValue = Math.round((completedTasks.length / tasks.length) * 100); // Bereken de voortgangsbalkwaarde in procenten

  return (
    <div className="bg-blue-50 h-full">
      {/* Navigatie */}

      <main className="container mx-auto px-6 py-8">
        {/* Banner */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Welkom terug, {session?.name || ''}!</h1>
          <p className="text-gray-600 mt-2">
            Je hebt {completedTasks.length} van de {tasks.length} opdrachten voltooid.
            {/* Je hebt al {progressValue}% van je leerdoelen behaald. Ga zo door! */}
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-in-out w-0"
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex -mb-px">
            {[
              { label: "Alle Opdrachten", value: "all", count: tasks.length },
              { label: "Nieuwe Opdrachten", value: "new", count: tasks.length - Object.values(progressions).length },
              { label: "Actieve Opdrachten", value: "active", count: Object.values(progressions).reduce((acc, prog) => prog[0].status == "active" ? 1 : 0 + acc, 0) },
              { label: "Afgerond", value: "completed", count: Object.values(progressions).reduce((acc, prog) => prog[0].status == "completed" ? 1 : 0 + acc, 0) },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value as any)}
                className={`px-6 py-3 border-b-2 font-medium cursor-pointer ${
                  activeTab === tab.value
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </nav>
        </div>

        {/* searchbar en filter */}
        {/* <div className="flex mb-6 items-center justify-end"> */}
          {/* <div className="relative">
            <input
              type="text"
              placeholder="Zoek opdrachten..."
              className="pl-10 pr-4 py-2 border rounded-lg w-64"
            />
            <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
          </div> */}
          {/* <div className="flex gap-4">
            <select className="border rounded-lg px-4 py-2">
              <option>Sorteer op</option>
              <option>Nieuwste eerst</option>
              <option>Moeilijkheidsgraad</option>
            </select>
          </div> */}
        {/* </div> */}

        {/* Cards */}
        <div className="h-[600px] overflow-y-auto pr-2">
          
          {!tasksLoaded ? (
            <div className="flex items-center justify-center h-full w-full">
              <h1 className="font-semibold text-2xl">Loading...</h1>
            </div>
          ) : filteredTasks.length == 0 ? (
              <div className="w-full h-full flex items-center justify-center">
                <h1 className="text-xl font-semibold text-gray-600">Geen opdrachten gevonden</h1>
              </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredTasks.map((task, index) => (
                <TaskCard task={task} progression={progressions[task.id]} index={index} setShow={setShow} setEditMenu={setEditMenu} />
              ))}
            </div>
          )}
        </div>
      </main>
      <EditNewTask editMenu={editMenu} setEditMenu={setEditMenu} show={show} />
      <ProgressionMenu show={show} setShow={setShow} setRefreshTrigger={setRefreshTrigger} />
    </div>
  );
};