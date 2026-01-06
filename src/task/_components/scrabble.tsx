import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { progressProps } from "../_interfaces/progression";
import { advancedQuestion } from "../_interfaces/constructors";

interface Props {
  progression: progressProps;
  setVerifyAnswer: Dispatch<SetStateAction<'correct' | 'wrong' | 'decrease' | false>>;
  setResetFunc: Dispatch<SetStateAction<() => void>>;
}

export default function Scrabble({ progression, setVerifyAnswer, setResetFunc }: Props) {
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

  const [pieces, setPieces] = useState<string[]>([])
  const [selectedPieces, setSelectedPieces] = useState<Map<number, boolean>>(new Map());
  const [selectionOrder, setSelectionOrder] = useState<number[]>([]);

  console.log('start', Math.random())
  // console.log(setSelectionOrder)
  console.log(pieces)

  const handleAnswer = () => {
    const answer = selectionOrder.map(i => pieces[i]).join(' ');
    progression.question.answerData = {
      question: displayQuestion,
      answer: correctAnswer,
      userAnswer: answer,
    };

    const isCorrect = answer.toLowerCase() == correctAnswer.toLowerCase();
    setVerifyAnswer(isCorrect ? 'correct' : 'wrong');
    // setSelectedPieces(new Map());
    // setSelectionOrder([]);
    setResetFunc(() => () => {
      setSelectedPieces(new Map());
      setSelectionOrder([]);
    })
  };

  useEffect(() => {
    const newPieces: string[] = [];
    const rightPieces: string[] = [];
  
    for (const temp of question.data) {
      if (questionType === 'question') {
  
        for (const word of temp.answer.split(' ')) {
          if (temp.main) {
            rightPieces.push(word);
          } else {
            newPieces.push(word);
          }
        }
      } else {
        newPieces.push(temp.question);
      }
    }
  
    // const shuffled = [...newPieces].sort(() => Math.random() - 0.5);
    // const shortened = shuffled.splice(0, (12-rightPieces.length));
    // console.log(rightPieces)
    // setPieces([...shortened, ...rightPieces].sort(() => Math.random() - 0.5));
    const count = 12 - rightPieces.length || 0;
    const shuffled = [...newPieces].sort(() => Math.random() - 0.5);
    const shortened = shuffled.slice(0, Math.max(0, count));
    
    // Assuming pieces are strings, adjust if objects
    const rightPiecesSet = new Set(rightPieces);
    
    // Remove from shortened any value already in rightPieces
    const filteredShortened = shortened.filter(piece => !rightPiecesSet.has(piece));
    
    // Combine and shuffle
    const combined = [...filteredShortened, ...rightPieces].sort(() => Math.random() - 0.5);
    
    setPieces(combined);

  }, [progression.question]);

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">{displayQuestion}</h2>

      <p className="text-gray-600">Selecteer de woorden die het antwoord vormen op de vraag</p>

      <div className="min-h-16 border-2 border-dashed border-gray-400 p-2 rounded-md flex items-center justify-center text-lg font-mono text-gray-700 bg-gray-50 gap-2 font-semibold flex-wrap">
        {selectionOrder.map((index, i) => {
          if (!selectedPieces.get(index)) return null;

          return (
            <div
              key={`${index}-${i}`}
              className="cursor-pointer bg-yellow-400 hover:bg-yellow-500 py-2 px-4 rounded-md"
              onClick={() => {
                setSelectedPieces(prev => {
                  const newMap = new Map(prev);
                  newMap.set(index, false);
                  return newMap;
                });
                setSelectionOrder(prev => prev.filter(i => i !== index));
              }}
            >
              {pieces[index]}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        {pieces.map((piece, index) => {
          const selected = selectedPieces.get(index);
          return (
            <button
              key={index}
              type="button"
              className={`px-4 py-2 rounded-md font-bold text-gray-900 shadow-md transition
                ${ selected ? 'bg-gray-400 cursor-default' : 'bg-yellow-400 hover:bg-yellow-500 cursor-pointer' }  
              `}
              disabled={!!selected}
              onClick={() => {
                setSelectedPieces(prev => {
                  const newMap = new Map(prev);
                  newMap.set(index, true);
                  return newMap;
                });
                setSelectionOrder(prev => [...prev, index]);
              }}
            >
              {piece}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-center">
        <button 
          className={`bg-blue-500 text-white font-semibold px-4 py-2 rounded-md transition-all
            ${ selectionOrder.length < 1? 'cursor-default opacity-50' : 'cursor-pointer opacity-100 hover:bg-blue-600' }  
          `}
          onClick={handleAnswer}
        > 
          Controleer antwoord
        </button>
      </div>
    </div>
  );
}
