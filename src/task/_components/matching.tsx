import { Dispatch, SetStateAction, useMemo, useState } from "react";
import { progressProps } from "../_interfaces/progression";
import { matching } from "../_interfaces/matching";

interface Props {
  progression: progressProps;
  setVerifyAnswer: Dispatch<SetStateAction<'correct' | 'wrong' | 'decrease' | false>>;
  setResetFunc: Dispatch<SetStateAction<() => void>>;
}

export default function Matching({ progression, setVerifyAnswer, setResetFunc }: Props) {
  const question = progression.question as matching;
  console.log(question)
  const leftSide = question.data.questions;
  const rightSide = question.data.shuffledQuestions;

  const questions = useMemo(() => { return leftSide.map(p => p.question) }, [leftSide]);
  const answers = useMemo(() => { 
    const temp = rightSide.map(p => p.answer) 
    for (let i = temp.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [temp[i], temp[j]] = [temp[j], temp[i]];
    }
    return temp
  }, [rightSide] )

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [matches, setMatches] = useState<Map<number, number>>(new Map());
  const [correct, setCorrect] = useState<(boolean|null)[]>([])
  const [attemptsLeft, setAttemptsLeft] = useState(question.data.attempts);

  // When user clicks a question placeholder
  const onSelectQuestionPlaceholder = (qIndex: number) => {
    if (selectedAnswer !== null) {
      setMatches(prev => {
        // Avoid duplicate answer assignments
        const newMap = new Map(prev);
        // Remove old question that had this answer (if any)
        for (const [q, a] of newMap.entries()) {
          if (a === selectedAnswer) {
            newMap.delete(q);
            break;
          }
        }
        newMap.set(qIndex, selectedAnswer);
        return newMap;
      });
      setSelectedAnswer(null);
    }
  };

  // Check if answer is assigned already
  const isAnswerAssigned = (answerIndex: number) => {
    return Array.from(matches.values()).includes(answerIndex);
  }

  const handleSubmit = () => {

    let temp = [];
    let isCorrect = true;
    for (let i = 0; i < questions.length; i++) {
      const index = matches.get(i) as number;
      const submittedAnswer = answers[index];
      const expectedAnswer = leftSide[i].answer;
      if (submittedAnswer.toLowerCase() === expectedAnswer.toLowerCase()) {
        temp.push(true)
      } else {
        isCorrect = false;
        temp.push(false)
      }
    }
    setCorrect(temp);

    const userAnswers: string[] = [];
    for (let i = 0; i < questions.length; i++) {
      const index = matches.get(i) as number;
      userAnswers.push(answers[index]);
    }

    question.answerData = {
      questions,
      answers: userAnswers,
      correct: temp
    }; 

    const reset = isCorrect || ( 1 >= attemptsLeft && !isCorrect ) ? true : false;
    if (!reset) { 
      setAttemptsLeft(prev => prev - 1);
      setVerifyAnswer("decrease");
    } else {
      setAttemptsLeft(prev => prev - 1);
      setVerifyAnswer(isCorrect ? "correct" : "wrong");
      setResetFunc(() => () => {
        setSelectedAnswer(null);
        setMatches(new Map());
        setCorrect([]);
        setAttemptsLeft(question.data.attempts+1);
      })
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg space-y-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">
        Koppel de vragen met de juiste antwoorden
      </h2>

      <div className="flex flex-col gap-8">
        {/* Questions with placeholders */}
        <div>
          <h3 className="text-gray-600 font-semibold mb-2">Vragen</h3>
          <div className="space-y-4">
            {questions.map((q, i) => {
              const assignedAnswerIndex = matches.get(i);
              return (
                <div
                  key={i}
                  className="flex items-center justify-between border rounded-md p-3"
                >
                  <span>{q}</span>
                  <button
                    onClick={() => {
                      if (assignedAnswerIndex !== undefined) {
                        // Remove the link if already assigned
                        setMatches(prev => {
                          const newMap = new Map(prev);
                          newMap.delete(i);
                          return newMap;
                        });
                        setCorrect(prev => {
                          const newArray = [...prev];
                          newArray[i] = null;
                          return newArray; 
                        })
                      } else if (selectedAnswer !== null) {
                        // Assign selected answer if no answer assigned yet
                        onSelectQuestionPlaceholder(i);
                      }
                    }}
                    className={`ml-4 px-4 py-1 rounded-md border-2 transition-all
                      ${correct[i] === true ? "bg-green-400 border-none cursor-pointer hover:bg-green-500"
                        : correct[i] === false ? "bg-red-400 border-none cursor-pointer hover:bg-red-500"
                        : assignedAnswerIndex !== undefined ? "bg-yellow-300 border-none cursor-pointer hover:bg-yellow-400"
                        : "bg-gray-100 border-gray-400 hover:bg-gray-200 cursor-pointer"
                      }
                      ${selectedAnswer === null && assignedAnswerIndex === undefined ? "opacity-70" : ""}
                    `}
                    title={
                      assignedAnswerIndex !== undefined
                        ? `Klik om antwoord te verwijderen: ${answers[assignedAnswerIndex]}`
                        : "Klik om geselecteerd antwoord toe te wijzen"
                    }
                  >
                    {assignedAnswerIndex !== undefined ? answers[assignedAnswerIndex] : "..."}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Answers list */}
        <div>
          <h3 className="text-gray-600 font-semibold mb-2">Antwoorden</h3>
          <div className="space-y-2">
            {answers.map((a, i) => {
              const assigned = isAnswerAssigned(i);
              const selected = selectedAnswer === i;
              return (
                <button
                  key={i}
                  className={`w-full px-4 py-2 rounded-md text-left transition
                    ${assigned
                      ? "bg-gray-300 cursor-default line-through"
                      : selected
                      ? "bg-yellow-300 cursor-pointer"
                      : "bg-yellow-100 hover:bg-yellow-200 cursor-pointer"
                    }
                  `}
                  disabled={assigned}
                  onClick={() => setSelectedAnswer(i)}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-6">
        <div>Pogingen over: <span className="font-semibold">{attemptsLeft}</span></div>
        <button
          onClick={handleSubmit}
          disabled={matches.size < leftSide.length}
          className={`px-6 py-3 rounded-md font-semibold text-white transition
            ${matches.size < leftSide.length
              ? "bg-gray-400"
              : "bg-blue-600 hover:bg-blue-700 cursor-pointer"
            }
          `}
        >
          Controleer antwoord
        </button>
        <div></div>
      </div>
    </div>
  );
}
