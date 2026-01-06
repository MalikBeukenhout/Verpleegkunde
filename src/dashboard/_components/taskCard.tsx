import { Dispatch, SetStateAction } from "react";

interface Props {
  // task: Assignment;
  task: {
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
    }[]
  };
  progression: Record<string, any>[] | undefined;
  index: number;
  setShow: Dispatch<SetStateAction<{
    show: boolean;
    taskId: string;
    name: string;
    description: string;
    progression: Record<string, any>[] | undefined;
  }>>;
  setEditMenu: Dispatch<SetStateAction<boolean>>;
  teacher?: boolean;
}

export default function TaskCard({ task, progression, index, setShow, setEditMenu, teacher }: Props) {
  let bgClass = "";
  let textColor = "";
  let borderColor = "";
  let mainColor = "";
  let badge = "";

  const lastProgression = progression?.[progression.length - 1];

  if (!progression) {
    bgClass = "bg-white";
    textColor = "text-gray-800";
    borderColor = "border-gray-300";
    mainColor = "bg-gray-500";
    badge = "Nieuw";
  } else if (lastProgression?.status == "active" && progression[0].status == "completed") {
    bgClass = "bg-white";
    textColor = "text-pink-800";
    borderColor = "border-pink-500";
    mainColor = "bg-pink-500";
    badge = "Herhaling";
  } else if (lastProgression?.status == "active") {
    bgClass = "bg-white";
    textColor = "text-blue-800";
    borderColor = "border-blue-500";
    mainColor = "bg-blue-500";
    badge = "Actief";
  } else if (lastProgression?.status == "completed") {
    bgClass = "bg-white";
    textColor = "text-green-800";
    borderColor = "border-green-500";
    mainColor = "bg-green-500";
    badge = "Afgerond";
  }

  return (
    <div
      key={task.id}
      className={`${bgClass} rounded-lg shadow-md p-6 border-l-4 ${borderColor} animate-slide-in animate-fade-in`}
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-lg font-semibold ${textColor}`}>
          {task.title}
        </h3>
        <span
          className={`px-3 py-1 rounded-full text-sm text-white ${mainColor}`}
        >
          {badge}
        </span>
      </div>
      <p className={`${textColor} mb-4`}>{task.description}</p>
      <button
        className={`text-white px-4 py-2 rounded-lg w-full transition cursor-pointer ${mainColor} ${teacher ? 'cursor-not-allowed' : ''}`}
        onClick={() => {
          // if (teacher) { return; }
          if (!lastProgression) {
            // navigate(`/task?taskId=${task.id}`)
            setShow({
              show: false,
              taskId: task.id,
              name: task.title,
              description: task.description || "",
              progression: progression,
            });
            setEditMenu(true);
          } else {
            setShow({
              show: true,
              taskId: task.id,
              name: task.title,
              description: task.description || "",
              progression: progression,
            });
          }
        }}
      >
        {/* {lastProgression?.status === "active" ? "Op" : lastProgression.status === "active" ? "" : "Verdergaan"} */}
        {!lastProgression ? "Opdracht starten" : "Bekijk opdracht"}
        
      </button>
    </div>
  );
}