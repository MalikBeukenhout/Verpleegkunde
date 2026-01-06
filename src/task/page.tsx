import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import notify from "src/_components/notify";
import { useTemplate } from "src/_components/templateProvider";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";
import generateProgression from "src/task/_functions/generateProgression";
import Flashcard from "./_components/flashcard";
import Matching from "./_components/matching";
import MultipleChoice from "./_components/multipleChoice";
import OpenQuestion from "./_components/openQuestion";
import Scrabble from "./_components/scrabble";
import { completeProgression } from "./_interfaces/progression";
import { createPortal } from "react-dom";
import launchConfetti from "src/_functions/confetti";
import initializeRouter from "src/_components/router";


// let loadingProgress = false;
let counter = 0; // this counter is used to prevent creating new progressions when user is loading the page
export default function Home() {
  const { setTemplate } = useTemplate();
  const router = initializeRouter();

  useEffect(() => {
    setTemplate('student');
  }, []);

  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const queryObject: Record<string, string> = {};
  params.forEach((value, key) => { queryObject[key] = value; });
  const taskId = queryObject.taskId as string;
  const forceNew = queryObject.forceNew === 'true';

  const [progression, setProgression] = useState<completeProgression | 'loading'>('loading')
  const [verifyAnswer, setVerifyAnswer] = useState<'correct' | 'wrong' | 'decrease' | false>(false);
  const [resetFunc, setResetFunc] = useState<() => void>(() => {});
  const [popup, setPopup] = useState<{ show: boolean, correct: boolean, question?: string, answer?: string, submittedAnswer?: string }>({ show: false, correct: false });
  const [closeMenu, setCloseMenu] = useState<true | false>(false); // before we set verifyAnswer to false, we set it to true so we close the menu with an animation
  const [menuData, setMenuData] = useState<{
    question: string;
    answer: string;
    submittedAnswer: string;
  }>({
    question: '',
    answer: '',
    submittedAnswer: '',
  });

  const loadingProgress = useRef<boolean>(false);
  useEffect(() => {
    (async () => {
      if (!taskId) return;
  
      if (loadingProgress.current) { return };
      loadingProgress.current = true;

      counter++;

      if (counter%2 == 1) { return }
      
      // await new Promise(res => setTimeout(res, 2000));

      const tempProgression = await apiRequest({
        name: 'getProgression',
        data: { taskId },
      }) as apiRequestReponse;

      if (tempProgression.status === 'success') {
        // console.log('askdhjaskdsa')
        const progress = tempProgression.result?.progress;
        if (progress?.status !== 'active' && forceNew) {
          await generateProgression({ taskId, setProgression });
        } else if (progress?.status === 'active') {
          // setProgression('temp')
          // setProgression(tempProgression.result as completeProgression);
          console.log('should work')
          setProgression({ ...(tempProgression.result as completeProgression) });
          // const freshProgression = {
          //   ...(tempProgression.result as completeProgression),
          //   _debug: Date.now(),
          // };
          // setProgression(freshProgression);
        }
      } else {
        await generateProgression({ taskId, setProgression });
        
        if (tempProgression.message) {
          notify.error(tempProgression.message);
        } 
      }
    })();
  }, []);

  // useEffect(() => {
  //   (async () => {
  //     if (!taskId) return;
  //     counter++;

  //     if (counter%2 == 1) { return }
  //     console.log('running 2')
  //     setProgression('temp')
  //   })();
  // }, [])

  const updateProgression = () => {
    // setProgression(prev => {
    //   if (!prev) return prev; // or handle this case differently if null shouldn't be possible
    //   return {
    //     ...(prev as completeProgression),
    //     progress: prog
    //   };
    // });
  
    setCloseMenu(true);
    setTimeout(() => {
      const portalRoot = document.getElementById('portal-root') as HTMLDivElement;
      if (portalRoot) { portalRoot.classList.toggle('hidden', true) }
      setPopup({ show: false, correct: false });
      setCloseMenu(false);
    }, 500);
    void apiRequest({ name: 'updateProgression', data: { taskId, progression, finished: typeof progression == 'object' && totalAnswered+1 == progression?.progress.questions.length }})
  };

  const totalAnswered = typeof progression === 'object' && progression?.progress
  ? (progression.progress.correctQuestions || 0) +
    (progression.progress.wrongQuestions || 0) +
    (progression.progress.selfCorrectedQuestions || 0)
  : 0;
  
  useEffect(() => {
    if (progression === 'loading') { return };
    const portalRoot = document.getElementById('portal-root') as HTMLDivElement;

    const prog = progression.progress;
    const recentQuestionIndex = prog.repeatWrong ?
      prog.correctQuestions + prog.selfCorrectedQuestions :
      prog.correctQuestions + prog.selfCorrectedQuestions + prog.wrongQuestions;
    const recentQuestion = prog.questions[recentQuestionIndex];

    if (verifyAnswer) {
      if ((recentQuestion.questionType == 'flashcard' 
        || recentQuestion.questionType == 'openQuestion' 
        || recentQuestion.questionType == 'scrabble' 
        || recentQuestion.questionType =='multipleChoice') && verifyAnswer
      ) {
        if (portalRoot) { portalRoot.classList.toggle('hidden', false) }
        setMenuData({
          question: recentQuestion.answerData?.question as string,
          answer: recentQuestion.answerData?.answer as string,
          submittedAnswer: recentQuestion.answerData.userAnswer as string,
        })
        if (verifyAnswer == 'correct') { launchConfetti(); }
        setPopup({ show: true, correct: verifyAnswer == 'correct' });
      } else if (recentQuestion.questionType =='matching') {
        if (verifyAnswer == 'decrease') {
          recentQuestion.data.attempts--;
        } else {
          if (portalRoot) { portalRoot.classList.toggle('hidden', false) }
          if (verifyAnswer == 'correct') { launchConfetti(); }
          setPopup({ show: true, correct: verifyAnswer == 'correct' });
          recentQuestion.status = verifyAnswer == 'correct'? 'correct' : 'incorrect';
        }
      }
    }
  }, [verifyAnswer])

  useEffect(() => {
    console.log("Progression updated:", progression);
  }, [progression]);
  

  // console.log(progression)

  return (
    // <div>asd</div>
    <div className="w-full h-full flex items-center justify-center bg-blue-50">
      {typeof progression == 'object' && totalAnswered == progression?.progress.questions.length ? (
        <div className="py-10 px-2 flex items-center justify-center gap-8 flex-col">
          <div className="text-2xl font-semibold">Je hebt alle vragen beantwoord!</div>
          <button 
            className="px-6 py-2 bg-blue-500 cursor-pointer rounded-md text-white font-semibold"
            onClick={() => {
              router('/dashboard')
            }}
          >
            Terug naar het hoofdmenu
          </button>
        </div>
      ) : progression === 'loading' ? (
        <div className="py-10 px-2">
          <div className="text-2xl font-semibold">Loading...</div>
        </div>
      ) : (
        (() => {
          const prog = progression.progress;
          const recentQuestionIndex = prog.repeatWrong ?
            prog.correctQuestions + prog.selfCorrectedQuestions :
            prog.correctQuestions + prog.selfCorrectedQuestions + prog.wrongQuestions;
          const recentQuestion = prog.questions[recentQuestionIndex];

          // console.log(prog)
          // console.log(recentQuestionIndex)
          // console.log(recentQuestion)

          const comp = recentQuestion.questionType == 'flashcard' ? <Flashcard progression={{
            ...prog,
            question: recentQuestion,
          }} setVerifyAnswer={setVerifyAnswer} setResetFunc={setResetFunc} /> 
            : recentQuestion.questionType == 'matching' ? <Matching progression={{
              ...prog,
              question: recentQuestion,
            }} setVerifyAnswer={setVerifyAnswer} setResetFunc={setResetFunc} />
            : recentQuestion.questionType == 'multipleChoice' ? <MultipleChoice progression={{
              ...prog,
              question: recentQuestion,
            }} setVerifyAnswer={setVerifyAnswer} setResetFunc={setResetFunc} />
            : recentQuestion.questionType == 'openQuestion' ? <OpenQuestion progression={{
              ...prog,
              question: recentQuestion,
            }} setVerifyAnswer={setVerifyAnswer} setResetFunc={setResetFunc} />
            : <Scrabble progression={{
              ...prog,
              question: recentQuestion,
            }} setVerifyAnswer={setVerifyAnswer} setResetFunc={setResetFunc} />

          const portalRoot = document.getElementById('portal-root') as HTMLDivElement;
          
          return (
            <div className="flex flex-col py-10 px-2 gap-4 w-full h-full items-center relative">
              {/* progress bar */}
              <div className="w-4/5 h-2 rounded-md relative bg-gray-300">
                <div 
                  style={{
                    width: `${(totalAnswered+1)/(prog.questions.length)*100}%`,
                  }}
                  className="h-full absolute rounded-md bg-green-400 transition-all duration-300"
                >
                  <h3
                  style={{
                    transform: `translateX(-${1 + (totalAnswered > 9 ? 1 : 0) + (prog.questions.length > 9 ? 1 : 0)}rem)`
                  }}
                  className={`absolute bottom-full left-full`}
                >{totalAnswered+1}/{prog.questions.length}</h3>
                </div>
              </div>

              {/* game component */}
              <div className="w-full h-full flex items-center justify-center">
                {comp}
              </div>

              { popup.show && portalRoot && createPortal (
                <div 
                  className={`absolute top-0 left-0 w-full h-full bg-black/80 z-50 flex items-center justify-center
                  ${!closeMenu ? 'animate-fade-in' : 'animate-fade-out'}    
                `}
                >
                  <div className={`bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md text-center space-y-4 
                    ${!closeMenu ? 'animate-slide-in animate-fade-in' : 'animate-slide-out animate-fade-out'}
                  `}>
                    {popup.correct ? (
                      <h2 className="text-xl font-bold text-green-500">Goed gedaan!</h2>
                    ) : (
                      <h2 className="text-xl font-bold text-red-500">Goed geprobeerd!</h2>
                    )}
                    {recentQuestion.questionType != 'matching' && (
                      <>
                        <p className="text-gray-700">
                          <span className="font-semibold">Vraag:</span> {menuData.question}
                        </p>
                        <p className="text-gray-700">
                          <span className="font-semibold">Jouw antwoord:</span> {menuData.submittedAnswer}
                        </p>
                        <p className="text-gray-700">
                          <span className="font-semibold">Correct antwoord:</span> {menuData.answer}
                        </p>
                      </>
                    )}
                    {popup.correct ? (
                      <button 
                        className="mt-4 bg-green-500 text-white px-6 py-2 rounded-xl hover:bg-green-600 transition-all cursor-pointer"
                        onClick={() => {
                          setVerifyAnswer(false);
                          resetFunc();
                          setResetFunc(() => {});
                          prog.correctQuestions++;
                          recentQuestion.status = 'correct';
                          updateProgression();
                        }}
                      >
                        Volgende
                      </button>
                    ) : (
                      <div className="flex justify-center gap-4 mt-4">
                        <button 
                          className="bg-red-500 px-4 py-2 rounded-xl hover:bg-red-600 transition-all cursor-pointer"
                          onClick={() => {
                            setVerifyAnswer(false);
                            resetFunc();
                            setResetFunc(() => {});
                            if (!prog.repeatWrong) {
                              prog.wrongQuestions++;
                              recentQuestion.status = 'incorrect';
                            } else {
                              const prog = progression.progress.questions;
                              // console.log(prog[recentQuestionIndex])
                              // const index = prog.findIndex(p => p === recentQuestionIndex); // or by ID or key

                              // if (index !== -1) {
                                const [item] = prog.splice(recentQuestionIndex, 1);
                                const newIndex = Math.min(recentQuestionIndex + 2, prog.length);
                                prog.splice(newIndex, 0, item);
                              // }
                            }
                            updateProgression();
                          }}
                        >
                          Volgende
                        </button>
                        { recentQuestion.questionType == 'flashcard' || recentQuestion.questionType == 'openQuestion' ? (
                          <button 
                            className="bg-blue-500 text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition-all cursor-pointer"
                            onClick={() => {
                              setVerifyAnswer(false);
                              resetFunc();
                              setResetFunc(() => {});
                              prog.selfCorrectedQuestions++;
                              recentQuestion.status = 'selfCorrected';
                              updateProgression();
                            }}
                          >
                            Toch goed rekenen
                          </button>
                        ) : (<></>)}
                      </div>
                    )}
                  </div>
                </div>, portalRoot
              )}

              <button 
                className="bg-orange-500 text-lg font-bold rounded-md px-6 py-2 cursor-pointer text-white"
                onClick={() => { router('/dashboard') }}  
              >Terug naar het hoofdmenu</button>

            </div>
          )
          
        })()
      )}
    </div>
  )
}