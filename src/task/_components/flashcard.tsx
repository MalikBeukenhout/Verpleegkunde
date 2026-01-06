import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { progressProps } from "../_interfaces/progression";
import notify from "src/_components/notify";
import { baseQuestion } from "../_interfaces/constructors";

interface Props {
  progression: progressProps;
  setVerifyAnswer: Dispatch<SetStateAction<'correct' | 'wrong' | 'decrease' | false>>;
  setResetFunc: Dispatch<SetStateAction<() => void>>;
}

export default function FlashcardGame({ progression, setVerifyAnswer, setResetFunc }: Props) {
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

  const [flipped, setFlipped] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [timer, setTimer] = useState(8);
  const [hasClicked, setHasClicked] = useState(false);

  useEffect(() => {
    if (!flipped || showInput) return;

    const countdown = setInterval(() => {
      setTimer((prev) => {
        if (prev === 1) {
          clearInterval(countdown);
          setFlipped(false);
          setHasClicked(false);
          setShowInput(true);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [flipped]);

  const handleSubmit = () => {
    if (inputValue == '') {
      notify.error('task.empty');
      return;
    }
    question.answerData = {
      question: displayQuestion,
      answer: answer,
      userAnswer: inputValue,
    };

    const correct = inputValue.toLowerCase() === answer.toLowerCase();
    setVerifyAnswer(correct ? 'correct' : 'wrong');
    // setInputValue('');
    // setShowInput(false);
    // setTimer(8);
    // setHasClicked(false);
    // setFlipped(false);
    setResetFunc(() => () => {
      setInputValue('');
      setShowInput(false);
      setTimer(8);
      setHasClicked(false);
      setFlipped(false);
    });
  };

  return (
    <div className="w-full h-full flex items-center justify-center flex-col gap-10 px-4">
      <h1 className="text-2xl font-bold text-gray-800 animate-fade-in">
        Flashcard
      </h1>

      <p className="text-gray-600 text-lg font-semibold animate-fade-in">
        {!hasClicked && !showInput ? 'Klik op de kaart om hem om te draaien' : !hasClicked ? 'Vul het antwoord in' : 'Onthoud het antwoord!!'}
      </p>

      {/* Flashcard */}
      <div 
        className="relative w-full max-w-md h-60 perspective" 
        onClick={() => {
          if (!hasClicked) {
            if (showInput) { return }
            setFlipped(true);
            setHasClicked(true);
          } else {
            setFlipped(false);
            setTimer(0);
            setHasClicked(false);
            setShowInput(true);
          }
        }}
      >
        <div className={`relative w-full h-full rounded-2xl shadow-xl transition-transform duration-500 ease-in-out transform-style-preserve-3d ${flipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front side */}
          <div className="absolute w-full h-full bg-white cursor-pointer rounded-2xl p-6 flex items-center justify-center text-center text-lg font-semibold text-gray-800 backface-hidden">
            {displayQuestion}
          </div>

          {/* Back side */}
          <div className="absolute w-full h-full bg-white cursor-pointer rounded-2xl p-6 flex flex-col items-center justify-center text-center text-lg backface-hidden transform rotate-y-180 gap-2">
            <div>Antwoord: <span className="font-semibold text-blue-500">{answer}</span></div>
            <div className="text-gray-500 text-sm">({timer})</div>
          </div>
        </div>
      </div>

      {hasClicked && (
        <p className="text-gray-600 max-w-3/5 text-center">Je kunt wachten totdat de timer op 0 staat of je klikt op de flashcard om het om te draaien</p>
      )}


      {/* Answer Input Field */}
      {showInput && (
        <div className="flex flex-col items-center gap-4 animate-fade-in w-full max-w-md">
          <input
            type="text"
            value={inputValue}
            placeholder="Typ hier je antwoord..."
            className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300 text-lg"
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button 
            className="font-semibold bg-blue-500 text-white px-6 py-2 rounded-xl hover:bg-blue-600 transition-all cursor-pointer"
            onClick={handleSubmit}
          >
            Controleer antwoord
          </button>
        </div>
      )}
    </div>
  );
}
