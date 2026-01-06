import { useEffect, useState } from "react";
import ConfirmMenu from "src/_components/confirmMenu";
import notify from "src/_components/notify";
import initializeRouter from "src/_components/router";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";
import TaskLayout from "./taskLayout";
import EditNewTask from "./editNewTask";

interface Props {
  show:{
    show: boolean;
    taskId: string;
    name: string;
    description: string;
    progression: Record<string, any>[] | undefined;
  },
  setShow: React.Dispatch<React.SetStateAction<{
    show : boolean;
    taskId: string;
    name: string;
    description: string;
    progression: Record<string, any>[] | undefined;
  }>>,
  setRefreshTrigger: React.Dispatch<React.SetStateAction<number>>;
  teacher?: boolean;
}

const questionName: Record<string, string> = {
  'flashcard': 'Flashcard',
  'multipleChoice': 'Meerkeuze vraag',
  'openQuestion': 'Open vraag',
  'matching': 'Koppel vragen',
  'scrabble': 'Scrabble',
}

export default function ProgressionMenu({ show, setShow, setRefreshTrigger, teacher } : Props){
  // Dummy data
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAttempt, setSelectedAttempt] = useState<number>(0);

  const totalQuestions = show.progression && show.progression[selectedAttempt]?.totalQuestions || 0;
  const correctQuestions = show.progression && show.progression[selectedAttempt]?.correctQuestions || 0;
  const wrongQuestions = show.progression && show.progression[selectedAttempt]?.wrongQuestions || 0;
  const selfCorrectedQuestions = show.progression && show.progression[selectedAttempt]?.selfCorrectedQuestions || 0;
  const answeredQuestions = correctQuestions+selfCorrectedQuestions+wrongQuestions
  // const taskType = "Flashcard"; 

  const router = initializeRouter();
  // Show delete button (controlled by condition)
  // const showDelete = true;

  const [continueTaskClicked, setContinueTaskClicked] = useState(false);
  const [deleteTaskClicked, setDeleteTaskClicked] = useState(false);

  const [showDelete, setShowDelete] = useState(false); // show delete when selectedAttempt is the last one and it is not finished yet
  const [showNewTask, setShowNewTask] = useState(false); // show new task button when the last attempt is selected and finshed
  const [showContinue, setShowContinue] = useState(false); // show continue button when the last attempt is selected but not finished yet
  const [cm, setCm] = useState({
    title: '',
    message: '',
    onCancel: () => {},
    onConfirm: () => {},
    display: false
  })
  const [editMenu, setEditMenu] = useState(false);
  const [asd, setAsd] = useState(false);

  const currentQuestion = show.progression && show.progression[selectedAttempt]?.questions[currentQuestionIndex];
  const correctionRate = ((correctQuestions + selfCorrectedQuestions) / totalQuestions) * 100;

  useEffect(() => {
    console.log(asd)
    console.log(show.progression)
    console.log(selectedAttempt)
    console.log(currentQuestionIndex)
    console.log(show.progression?.[selectedAttempt])
    console.log(show.progression?.[selectedAttempt]?.questions[currentQuestionIndex])
    console.log(currentQuestion)

    if (show.progression) {
      setSelectedAttempt(show.progression.length-1)
      setAsd(true) 
    }
  }, [show, show.progression])

  useEffect(() => {
    if (!show.progression) { 
      setShow({...show, show: false})
    }

    if (show.progression && selectedAttempt == show.progression?.length-1) {
      if (show.progression?.[selectedAttempt]?.status != 'active') {
        setShowNewTask(true);
        setShowContinue(false);
      } else {
        if (!teacher) { 
          setShowDelete(true); 
        } else {
          setShowDelete(false);
        }
        setShowContinue(true);
        setShowNewTask(false);
      }
    } else {
      setShowDelete(false);
      if (show.progression?.[show.progression.length-1]?.status != 'active') { 
        setShowNewTask(true);
        setCurrentQuestionIndex(0);
        setShowContinue(false);
      } else {
        setShowNewTask(false);
        setShowContinue(true);
      }
    }
    if (currentQuestionIndex > answeredQuestions) {
      setCurrentQuestionIndex(0)
    // } else if (currentQuestionIndex == 0 && answeredQuestions > 0) {
      // setCurrentQuestionIndex(0)
    }
  }, [selectedAttempt, show.progression])


  const handlePrev = () => {
    // const newQuestion = currentQuestionIndex < 0 ? 0 : currentQuestionIndex - 1;
    // setCurrentQuestionIndex(newQuestion < 0 ? 0 : newQuestion);
    setCurrentQuestionIndex((prev) => Math.max(0, prev-1));
  };

  const handleNext = () => {
    console.log(answeredQuestions)
    console.log(currentQuestionIndex)
    setCurrentQuestionIndex((prev) => prev+1 >= answeredQuestions ? prev : prev + 1);
  };

  if (!show.show) { return };
  return (
    <>
    <div 
      className="bg-black/80 z-40 absolute top-0 left-0 h-full w-full flex items-center justify-center"
      onMouseDown={() => { setShow({
        show: false,
        taskId: '',
        name: '',
        description: '',
        progression: undefined
      }) }}
    >
      <div 
        className="mx-auto p-6 space-y-6 bg-white rounded-md w-4/5 max-w-[800px]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Header Section */}
        {/* <div>
           { teacher ? ( */}
            <div className="flex justify-between text-black items-center">
              <div>
                <h1 className="text-2xl font-bold text-black">{show.name}</h1>
                <p className="text-gray-600">{show.description}</p>
              </div>
              <div className="items-end flex flex-col">
                <h1 className={`${show.progression?.[selectedAttempt]?.status != 'active' ? 'text-green-500' : 'text-blue-500'} text-2xl text-black font-semibold`}>{show.progression?.[selectedAttempt]?.status != 'active' ? 'Afgerond' : 'Actief'}</h1>
                <p className="text-gray-600">Fouten antwoorden herhalen: <span className="font-semibold">{show.progression?.[selectedAttempt]?.repeatWrong ? 'ja' : 'nee'}</span></p>
              </div>
            </div>
          {/* ) : (
            <>
              <h1 className="text-2xl font-bold text-black">{show.name}</h1>
              <p className="text-gray-600">{show.description}</p>
            </>
          )}
        </div> */}

        {/* Stats Section */}
        <div className="gap-6 grid grid-cols-2">
          <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg">✅ Goed:  {correctQuestions}</div>
          <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg">❌ Fout: {wrongQuestions}</div>
          <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg">✏️ Zelf goedgekeurd: {selfCorrectedQuestions}</div>
          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">📊 Correctie percentage: {correctionRate.toFixed(1)}%</div>
        </div>

        {/* Attempt Dropdown */}
        <div className="w-full flex gap-10">
          <div className="flex flex-col w-1/2 justify-between text-black">
            <h1 className="font-medium text-gray-700">Huidige herhaling:</h1>
            <select
              value={`Herhaling ${selectedAttempt+1}`}
              onChange={(e) => {
                console.log(e.target.options[e.target.selectedIndex].dataset.index)
                const selectedOption = e.target.options[e.target.selectedIndex];
                const index = selectedOption.dataset.index;
                setSelectedAttempt(Number(index) || 0);
              }}
              className="w-full p-2 border rounded text-black bg-white"
            >
              {Array.from({ length: show.progression?.length || 1 }).map((_, index) => (
                <option key={index} data-index={index}>Herhaling {index + 1}</option>
              ))}
            </select>
          </div>
          {/* Conditional Buttons */}
          <div className="w-1/2 flex flex-col gap-2">
            {/* {showDelete ? (
              <>
                <h1 className="font-medium text-gray-700">Verwijder je laatste progressie</h1>
                <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded shadow">
                  Delete Progression
                </button>
              </>
            ) : (
              <>
                <h1 className="font-medium text-gray-700">Start de taak opnieuw</h1>
                <button className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded shadow">
                  Start New Task
                </button>
              </>
            )} */}
              <h1 className={`font-medium ${showDelete ? 'text-gray-700' : 'text-gray-400'}`}>Verwijder je laatste Herhaling</h1>
              <button 
                disabled={deleteTaskClicked}
                className={`text-white px-4 py-2 rounded shadow
                ${showDelete ? 'bg-red-500 hover:bg-red-600 cursor-pointer' : 'bg-red-500/50 cursor-not-allowed'}`}
                onClick={() => {
                  if (teacher) { return; }
                  if (!showDelete) { return }
                  if (deleteTaskClicked) { return }
                  setDeleteTaskClicked(true)
                  setCm({
                    title: 'Verwijder Herhaling',
                    message: 'Weet je zeker dat je je laatste herhaling wilt verwijderen?',
                    onCancel: () => {
                      setCm({
                        title: '',
                        message: '',
                        onCancel: () => {},
                        onConfirm: () => {},
                        display: false
                      })
                      setDeleteTaskClicked(false)
                    },
                    onConfirm: async () => {
                      const result = await apiRequest({ name: 'deleteProgression', data: { taskId: show.taskId } }) as apiRequestReponse
                      setRefreshTrigger(prev => prev+1)
                      if (result.status == 'success') {
                        setCm({
                          title: '',
                          message: '',
                          onCancel: () => {},
                          onConfirm: () => {},
                          display: false
                        })
                        setSelectedAttempt(selectedAttempt-1);
                        notify.success('Herhaling verwijderd')
                      } else {
                        notify.error('Herhaling kon niet verwijderd worden')
                      }
                      setDeleteTaskClicked(false)
                    },
                    display: true
                  })
                }}
              >
                Verwijder Herhaling
              </button>
          </div>
        </div>

        {/* Task Info Container */}
        <div className="bg-gray-100 p-6 rounded-lg space-y-4 shadow">
          {/* Top bar with info */}
          <div className="flex justify-between items-center text-gray-700 font-medium">
            <div className="flex flex-col gap-1 text-sm w-1/3">
              <span>Vraag {currentQuestionIndex == 0 && currentQuestion?.status == "notAnswered" ? 0 : currentQuestionIndex+1}/{answeredQuestions}</span>
              <span>Totaal aantal vragen: {totalQuestions}</span>
            </div>
            <span className={`${currentQuestion?.status == 'correct' ? 'text-green-500' : currentQuestion?.status == 'selfCorrected' ? 'text-yellow-500' : 'text-red-500'} w-1/3 flex justify-center`}>
              {currentQuestion?.status == 'correct' ? 'Goed' : currentQuestion?.status =='selfCorrected'? 'Zelf goedgekeurd' : currentQuestion?.status == 'incorrect' ? 'Fout' : ''}
            </span>
            <span className="italic w-1/3 justify-end flex">{questionName[currentQuestion?.questionType] || currentQuestion?.questionType}</span>
          </div>

          {/* Navigation Arrows and Task View */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePrev}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-l"
            >
              ◀
            </button>

            <div className="flex-1 text-center font-bold text-xl">
              <TaskLayout 
                questionType={currentQuestion?.questionType} 
                answerData={currentQuestion?.answerData}
                data={currentQuestion?.data}
                status={currentQuestion?.status}
              />
            </div>

            <button
              onClick={handleNext}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded-r"
            >
              ▶
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center">
          {showContinue ? (
            teacher ? (
              <div></div>
            ) : (
              <button 
                disabled={continueTaskClicked}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded shadow cursor-pointer"
                onClick={() => {
                  if (teacher) { return; }
                  if (continueTaskClicked) { return }
                  setContinueTaskClicked(true)

                  setShow({
                    show: false,
                    taskId: '',
                    name: '',
                    description: '',
                    progression: undefined
                  })
                  router(`/task?taskId=${show.taskId}`)
                }}
              >
                {`Herhaling ${show.progression?.length} voortzetten`}
              </button>
            )
          ) : showNewTask ? (
            teacher ? (
              <div></div>
            ) : (
              <button 
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded shadow cursor-pointer"
                onClick={() => {

                  if (teacher) { return; }
                  setEditMenu(true)
                  // setShow({...show, show:false})
                  // setShow({
                  //   show: false,
                  //   taskId: '',
                  //   name: '',
                  //   description: '',
                  //   progression: undefined
                  // })
                  // router(`/task?taskId=${show.taskId}&&forceNew=true`)
                }}
              >
                Nieuwe taak starten
              </button>
            )
          ) : (<div></div>)}
        </div>

      </div>
    </div>
    <EditNewTask editMenu={editMenu} setEditMenu={setEditMenu} show={show} teacher={teacher || false} />
    <ConfirmMenu title={cm.title} message={cm.message} onCancel={cm.onCancel} onConfirm={cm.onConfirm} display={cm.display} />
    </>
  );
};