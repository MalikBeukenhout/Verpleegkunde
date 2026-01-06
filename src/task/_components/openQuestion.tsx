import { Dispatch, SetStateAction, useMemo, useState } from "react";
import { progressProps } from "../_interfaces/progression";
import notify from "src/_components/notify";
import { baseQuestion } from "../_interfaces/constructors";

interface Props {
  progression: progressProps;
  setVerifyAnswer: Dispatch<SetStateAction<'correct' | 'wrong' | 'decrease' | false>>;
  setResetFunc: Dispatch<SetStateAction<() => void>>;
}

export default function OpenQuestion({ progression, setVerifyAnswer, setResetFunc } : Props) {
  const question = progression.question as baseQuestion;
  const questionType = useMemo(() => {
    return progression.questionType === 'random'
      ? (Math.random() > 0.5 ? 'question' : 'answer')
      : progression.questionType;
  }, [progression.question]);
  
  const displayQuestion = questionType === 'question'
    ? question.data.question
    : question.data.answer;
  
  const answer = questionType === 'question'
    ? question.data.answer
    : question.data.question;

  const [inputValue, setInputValue] = useState('');

  return (
    <div className="w-full h-full flex items-center justify-center flex-col gap-10 bg-blue-50 px-4">
      {/* Title */}
      <h1 className="text-2xl font-bold text-gray-700 animate-fade-in">
        Vul het antwoord in
      </h1>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md flex flex-col items-center gap-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-gray-700 text-center">
          {displayQuestion}
        </h3>

        {/* Answer Input */}
        <input
          type="text"
          value={inputValue}
          placeholder="Typ hier je antwoord..."
          className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300 text-lg"
          onChange={(e) => setInputValue(e.target.value)}
        />

        {/* Submit Button (optional) */}
        <button 
          className="mt-4 font-semibold bg-blue-500 text-white px-6 py-2 rounded-xl hover:bg-blue-600 transition-all cursor-pointer"
          onClick={() => { 
            if (inputValue == '') {
              notify.error('task.empty')
              return;
            };
            question.answerData = {
              question: displayQuestion,
              answer: answer,
              userAnswer: inputValue,
            };

            const correct = inputValue.toLowerCase() == answer.toLowerCase();
            // if (correct) { setVerifyAnswer('correct'); } 
            // else { setVerifyAnswer('wrong'); }
            setVerifyAnswer(correct ? 'correct' : 'wrong');
            // setInputValue('');
            setResetFunc(() => () => {
              setInputValue('');
            })
          }}
        >
          Controleer antwoord
        </button>
      </div>
    </div>
  )
}