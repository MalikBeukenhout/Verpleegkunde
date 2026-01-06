import { Dispatch, SetStateAction, useMemo, useState } from "react";
import { progressProps } from "../_interfaces/progression";
import { advancedQuestion } from "../_interfaces/constructors";

interface Props {
  progression: progressProps;
  setVerifyAnswer: Dispatch<SetStateAction<'correct' | 'wrong' | 'decrease' | false>>;
  setResetFunc: Dispatch<SetStateAction<() => void>>;
}

export default function MultipleChoiceGame({ progression, setVerifyAnswer, setResetFunc }: Props) {
  const question = progression.question as advancedQuestion;
  const main = question.data.find(q => q.main == true)

  const questionType = useMemo(() => {
    return progression.questionType === 'random'
      ? (Math.random() > 0.5 ? 'question' : 'answer')
      : progression.questionType;
  }, [progression.question]);
  
  const displayQuestion = questionType === 'question'
    ? main?.question || ''
    : main?.answer || '';
  
  const correctAnswer = questionType === 'question'
    ? main?.answer || ''
    : main?.question || '';

  const [selected, setSelected] = useState<string | null>(null);
  const handleAnswer = (answer: string) => {
    progression.question.answerData = {
      question: displayQuestion,
      answer: correctAnswer,
      userAnswer: answer,
    };

    const isCorrect = answer.toLowerCase() == correctAnswer.toLowerCase();
    setVerifyAnswer(isCorrect ? 'correct' : 'wrong');
    // setSelected(null);
    setResetFunc(() => () => {
      setSelected(null);
    })
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-8 px-4">
      <h1 className="text-2xl font-bold text-gray-800 animate-fade-in">
        Meerkeuzevraag
      </h1>

      <p className="text-gray-600 text-lg font-semibold text-center animate-fade-in">
        Kies het juiste antwoord
      </p>

      <div className="bg-white shadow-md rounded-2xl p-6 max-w-xl w-full text-center text-lg font-semibold text-gray-800">
        {displayQuestion}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">
        {question.data.map((option, idx) => (
          <button
            key={idx}
            onClick={() => {
              if (selected == (questionType === 'question'? option.answer : option.question)) {
                setSelected(null);
                return; 
              }
              setSelected(questionType === 'question'? option.answer : option.question);
            }}
            className={`
              w-full px-4 py-3 rounded-xl text-lg font-medium border transition-all duration-300
              hover:shadow-lg cursor-pointer
              ${selected == (questionType === 'question'? option.answer : option.question)
                ? 'bg-blue-100 border-blue-400 text-blue-800'
                : 'bg-white border-gray-300 hover:bg-blue-50'}
            `}
          >
            {questionType === 'question' ? option.answer : option.question}
          </button>
        ))}
      </div>
      <button 
        className={`px-6 py-2 rounded-md cursor-pointer text-white transition-all duration-300
        ${selected ? 'bg-blue-500' : 'bg-blue-500/50' }`}
        onClick={() => {
          if (!selected) { return}
          handleAnswer(selected);
        }}
      >
        Submit Answer
      </button>
    </div>
  );
}
