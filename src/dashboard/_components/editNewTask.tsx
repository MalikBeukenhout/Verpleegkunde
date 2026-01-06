import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";

interface Props {
  editMenu: boolean;
  setEditMenu: React.Dispatch<React.SetStateAction<boolean>>;
  show: {
    show: boolean;
    taskId: string;
    name: string;
    description: string;
    progression: Record<string, any>[] | undefined;
  };
  teacher?: boolean;
}

export default function EditNewTask({
  editMenu,
  setEditMenu,
  show,
  teacher
}: Props) {
  const [selectedGames, setSelectedGames] = useState<string[]>(['flashcard', 'scrabble', 'openQuestion', 'multipleChoice', 'matching']);
  const games = ['flashcard', 'scrabble', 'openQuestion', 'multipleChoice', 'matching'];
  const [activePage, setActivePage] = useState<'tasks' | 'questions'>('tasks');
  const [task, setTask] = useState<{ category: string, notSelected: boolean, questions: { question: string, answer: string, notSelected: boolean }[] }[]>([]);
  const [answerType, setAnswerType] = useState<'question' | 'answer' | 'random'>('question');
  const [repeatWrong, setRepeatWrong] = useState<'true' | 'false'>('true');
  const navigate = useNavigate();

  useEffect(() => {
    if (teacher) { return }
    (async () => {
      const response = await apiRequest({ name: 'getTask', data: { taskId: show.taskId } }) as apiRequestReponse
      if (response.status == 'success') {
        const formattedTask: { category: string, notSelected: boolean, questions: { question: string, answer: string, notSelected: boolean }[] }[] = [];
        Object.keys(response.result).map((category) => {
          formattedTask.push({
            category: category,
            notSelected: false,
            questions: response.result[category].map((question: { question: string, answer: string }) => {
              return {
                question: question.question,
                answer: question.answer,
                notSelected: false
              }
            })
          })
        });
        setTask(formattedTask);
      }
    })()
  }, [show])

  if (teacher) return null;
  if (!editMenu) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center"
      onMouseDown={() => {
        setEditMenu(false);
        setActivePage('tasks');
        setSelectedGames(['flashcard', 'scrabble', 'openQuestion', 'multipleChoice', 'matching']);
      }}
    >
      <div
        className="bg-white rounded-lg shadow-lg w-[90%] max-w-2xl h-[800px] flex flex-col gap-2"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex">
          {['tasks', 'questions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActivePage(tab as 'tasks' | 'questions')}
              className={`w-1/2 py-3 font-semibold text-lg border-b-4 transition-all
                ${activePage === tab ? 'border-blue-600 text-blue-600' : 'border-gray-300 text-gray-500 hover:text-blue-400'}`}
            >
              {tab === 'tasks' ? 'Selecteer Opdrachten' : 'Bekijk Vragen'}
            </button>
          ))}
        </div>

        <div className="px-6 py-4 flex-1 h-[calc(100%-150px)]">
          {activePage === 'tasks' ? (
            <TasksLayout games={games} selectedGames={selectedGames} setSelectedGames={setSelectedGames} answerType={answerType} setAnswerType={setAnswerType} repeatWrong={repeatWrong} setRepeatWrong={setRepeatWrong} />
          ) : (
            // <div className="text-center text-gray-500 italic">Vragenpagina hier...</div>
            <QuestionLayout task={task} setTask={setTask} />
          )}
        </div>
        <div className="text-center mb-8">
          <button
            disabled={selectedGames.length < 1}
            className={`px-6 py-2 rounded-md text-white font-semibold transition-all ${
              selectedGames.length < 1
                ? 'bg-green-400/50 cursor-not-allowed'
                : 'bg-green-500 hover:bg-green-600'
            }`}
            onClick={() => {
              const remainingTaskList: Record<string, any[]> = {}
              for (const category of task) {
                if (category.notSelected) { continue }
                remainingTaskList[category.category] = []

                for (const question of category.questions) {
                  if (question.notSelected) { continue }
                  remainingTaskList[category.category].push({
                    question: question.question,
                    answer: question.answer
                  })
                }
              }

              const data = JSON.stringify({
                selectedTasks: selectedGames,
                repeatWrong: repeatWrong == 'true'? true : false,
                answerType: answerType,
                remainingTaskList: Object.entries(remainingTaskList).map(([name, taskQuestion]) => ({
                  name,
                  taskQuestion,
                }))
                // task: task
              })
              sessionStorage.setItem("aditionalTaskData", data)
              navigate(`/task?taskId=${show.taskId}&&forceNew=true`)
            }}
          >
            Nieuwe opdracht starten
          </button>
        </div>
      </div>
    </div>
  );
}

interface TasksLayoutProps {
  games: string[];
  selectedGames: string[];
  setSelectedGames: React.Dispatch<React.SetStateAction<string[]>>;
  answerType: 'question' | 'answer' | 'random';
  setAnswerType: React.Dispatch<React.SetStateAction<'question' | 'answer' | 'random'>>;
  repeatWrong: 'true' | 'false';
  setRepeatWrong: React.Dispatch<React.SetStateAction<'true' | 'false'>>;
}

const TasksLayout = ({ games, selectedGames, setSelectedGames, answerType, setAnswerType, repeatWrong, setRepeatWrong }: TasksLayoutProps) => {
  const gameTranslation: Record<string, string> = {
    flashcard: 'Flashcard',
    scrabble: 'Scrabble',
    openQuestion: 'Open vraag',
    multipleChoice: 'Meerkeuze vraag',
    matching: 'Koppel de woorden',
  };

  const toggleGame = (game: string) => {
    setSelectedGames((prev) =>
      prev.includes(game)
        ? prev.filter((g) => g !== game)
        : [...prev, game]
    );
  };


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-1">Configureer uw opdracht</h2>
        <p className="text-sm text-gray-600">Selecteer welke opdrachten je wilt gebruiken</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 select-none">
        {games.map((game, index) => (
          <div
            key={game}
            className={`relative border-2 rounded-lg p-2 cursor-pointer transition hover:shadow-md select-none group ${
              selectedGames.includes(game) ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
            onClick={() => toggleGame(game)}
          >
            <img src={`${game}.png`} alt={game} className="w-full h-24 object-contain mb-2 pointer-events-none" />
            <h3 className="text-center font-medium">{gameTranslation[game]}</h3>

            <div className="absolute top-2 right-2 select-none">
              <input
                type="checkbox"
                readOnly
                checked={selectedGames.includes(game)}
                className="form-checkbox text-blue-600"
              />
            </div>

            <div className={`absolute z-50 hidden group-hover:flex bg-white p-1 border border-gray-300 rounded shadow-lg top-2 w-[350px] select-none
              ${index == 2 ? 'right-full mr-4' : index == 0 || index == 3 ? 'left-full ml-4' : 'top-full mt-4'}  
            `}
              onMouseEnter={(e) => e.currentTarget.classList.remove('group-hover:flex')}
              onMouseLeave={(e) => e.currentTarget.classList.add('group-hover:flex')}
            >
              <img src={`${game}.png`} alt={`${game} preview`} className="w-full h-auto object-contain" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4 mt-4">
        <div>
          <h4 className="font-semibold mb-2">Foute antwoorden herhalen?</h4>
          <label className="block mb-1">
            <input
              type="radio"
              name="repeatWrong"
              value="true"
              checked={repeatWrong === "true"}
              onChange={(e) => setRepeatWrong(e.target.value as "true" | "false")}
              className="mr-2"
            />
            Ja, fout beantwoorde vragen opnieuw
          </label>
          <label className="block mb-1">
            <input
              type="radio"
              name="repeatWrong"
              value="false"
              checked={repeatWrong === "false"}
              onChange={(e) => setRepeatWrong(e.target.value as "true" | "false")}
              className="mr-2"
            />
            Nee, gewoon doorgaan
          </label>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Welk type vraag wil je oefenen?</h4>
          <label className="block mb-1">
            <input
              type="radio"
              name="questionDirection"
              value="question"
              checked={answerType === "question"}
              onChange={(e) => setAnswerType(e.target.value as "question" | "answer" | "random")}
              className="mr-2"
            />
            Ik zie het medisch begrip, ik geef de betekenis
          </label>
          <label className="block mb-1">
            <input
              type="radio"
              name="questionDirection"
              value="answer"
              checked={answerType === "answer"}
              onChange={(e) => setAnswerType(e.target.value as "question" | "answer" | "random")}
              className="mr-2"
            />
            Ik zie de betekenis, ik geef het medisch begrip
          </label>
          <label className="block">
            <input
              type="radio"
              name="questionDirection"
              value="random"
              checked={answerType === "random"}
              onChange={(e) => setAnswerType(e.target.value as "question" | "answer" | "random")}
              className="mr-2"
            />
            Willekeurig
          </label>
        </div>
      </div>
    </div>
  );
};

interface QuestionLayoutProps {
  task: { category: string, notSelected: boolean, questions: { question: string, answer: string, notSelected: boolean }[] }[]
  setTask: React.Dispatch<React.SetStateAction<{ category: string, notSelected: boolean, questions: { question: string, answer: string, notSelected: boolean }[] }[]>>
}

const QuestionLayout = ({ task, setTask }: QuestionLayoutProps) => {
  return (
    <div className="flex flex-col gap-4 w-full h-full overflow-y-auto">
      {/* {Object.keys(task).map((item, index) => ( */}
      {task.map((item, index) => (
        <div 
          key={item.category}
          className="p-2 rounded-md w-full">

          {/* header */}
          <div className="flex items-center text-lg font-semibold justify-between px-2">
            <h1 className="">{item.category}</h1>
            <input 
              type="checkbox"
              className="form-checkbox accent-blue-600 w-4 h-4"
              checked={!item.notSelected}
              onChange={() => {
                // console.log(123)
                // console.log(task)
                setTask(prev =>
                  prev.map((cat, i) =>
                    i === index
                      ? { ...cat, notSelected: !cat.notSelected, questions: cat.questions.map(q => ({...q, notSelected:!cat.notSelected})) }
                      : cat
                  )
                );
              }}
            ></input>
          </div>

          {/* questions */}
          <div className="border-2 border-gray-200 p-2 rounded-md flex flex-col gap-2 w-full">
            {/* {task[category].map((question, index) => ( */}
            {item.questions.map((question, index2) => (
              <div 
                key={index2}
                className="flex w-full items-center">
                <input
                  className="border-2 border-gray-200 flex-grow rounded-md p-1"
                  type="text"
                  value={question.question}
                  disabled={true}
                ></input>
                <div className="bg-gray-200 h-[2px] min-w-4"></div>
                <input
                  className="border-2 border-gray-200 flex-grow rounded-md p-1"
                  type="text"
                  value={question.answer}
                  disabled={true}
                ></input>
                <input 
                  type="checkbox"
                  className="form-checkbox ml-2 accent-blue-600"
                  checked={!question.notSelected}
                  onChange={() => {
                    setTask(prev =>
                      prev.map((cat, i) => 
                        i === index 
                          ? { ...cat, questions: cat.questions.map((q, index3) => ( index3 === index2 ? {...q, notSelected: !q.notSelected } : q )) }
                          : cat
                      )
                    );
                  }}
                ></input>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>   
  )
}