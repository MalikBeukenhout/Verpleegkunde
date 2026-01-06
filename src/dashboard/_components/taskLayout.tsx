interface Props {
  data: Record<string, any>
  questionType: string
  answerData: Record<string, any>
  status: string
}

export default function TaskLayout({ questionType, answerData, data, status }: Props) {

  if (!answerData || !data || Object.keys(answerData).length == 0) return (<div></div>)
    
  // let correct;
  // if (questionType == 'flashcard') {
  //   console.log(answerData)
  //   correct = answerData.answer.toLowerCase() == answerData.userAnswer.toLowerCase()
  // }

  return (
    <div className={`w-full rounded-2xl p-4`}>
      {status == 'notAnswered'? (
        <div></div>
      ) : questionType == 'flashcard' ? (
        <div className="w-full h-full bg-white text-gray-700 shadow-xl rounded-2xl p-6 flex flex-col items-center justify-center text-center text-lg gap-2">
          <div>Vraag: <span className="font-semibold text-blue-500">{answerData.question}</span></div>
          <div>Antwoord: <span className="font-semibold text-green-500">{answerData.answer}</span></div>
          <div>Jouw antwoord: <span className={`font-semibold ${status == 'selfCorrected' ? 'text-yellow-500' : status == 'correct' ? 'text-green-500' : 'text-red-500'}`}>{answerData.userAnswer}</span></div>
        </div>
      ) : questionType == 'multipleChoice' ? (
        <div className="gap-4 flex flex-col text-gray-700">
          <div className="bg-white shadow-md rounded-2xl p-6 max-w-xl w-full text-center text-lg font-semibold text-gray-800">
            {answerData.question}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl">
            {data.map((option: Record<string, any>, idx: number) => (
              <button
                key={idx}
                className={`
                  w-full px-4 py-3 rounded-xl text-lg font-medium border transition-all duration-300
                  hover:shadow-lg cursor-pointer
                  ${answerData.userAnswer == option.answer && status == 'correct' ? 'bg-green-100 border-green-400 text-green-800'
                    : answerData.userAnswer == option.answer && status == 'incorrect'? 'bg-red-100 border-red-400 text-red-800'
                    : status == 'incorrect' && option.answer == answerData.answer ? 'bg-green-100 border-green-400 text-green-800'
                    : 'bg-white border-gray-300 hover:bg-blue-50'
                  }
                `}
                // ${answerData.userAnswer == option.answer
                //   ? 'bg-blue-100 border-blue-400 text-blue-800'
                //   : 'bg-white border-gray-300 hover:bg-blue-50'}
              >
                {/* {questionType === 'question' ? option.answer : option.question} */}
                {option.answer}
              </button>
            ))}
          </div>
        </div>
      ) : questionType == 'openQuestion' ? (
        <div className="w-full h-full bg-white text-gray-700 shadow-xl rounded-2xl p-6 flex flex-col items-center justify-center text-center text-lg gap-2">
          <div>Vraag: <span className="font-semibold text-blue-500">{answerData.question}</span></div>
          <div>Antwoord: <span className="font-semibold text-green-500">{answerData.answer}</span></div>
          {/* <div>Jouw antwoord: <span className={`font-semibold ${correct ? 'text-green-500' : 'text-red-500'}`}>{answerData.userAnswer}</span></div> */}
          <input 
            className={`font-semibold px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all duration-300 text-lg ${status == 'selfCorrected' ? 'text-yellow-500' : status == 'correct' ? 'text-green-500' : 'text-red-500'}`}
            value={answerData.userAnswer}
            disabled
          ></input>
        </div>
      ) : questionType == 'matching' ? (
        <div className="space-y-4 text-gray-700">
          {answerData.answers.map((q: string, i: number) => {
            return (
              <div
                key={i}
                className="flex items-center justify-between border rounded-md p-3 font-normal text-base"
              >
                <span>{answerData?.questions?.[i] || ''}</span>
                <button
                  className={`ml-4 px-4 py-1 rounded-md border-2 transition-all
                    ${answerData.correct[i] === true ? "bg-green-400 border-none cursor-pointer hover:bg-green-500"
                      : answerData.correct[i] === false ? "bg-red-400 border-none cursor-pointer hover:bg-red-500"
                      : status == 'selfCorrected' ? "bg-yellow-300 border-none cursor-pointer hover:bg-yellow-400"
                      : "bg-gray-100 border-gray-400 hover:bg-gray-200 cursor-pointer"
                    }
                  `}
                >
                  {/* {assignedAnswerIndex !== undefined ? answers[assignedAnswerIndex] : "..."} */}
                  {q || ''}
                </button>
              </div>
            );
          })}
        </div>
      ) : questionType == 'scrabble' ? (
        <div className="max-w-md text-gray-700 mx-auto p-6 bg-white rounded-lg shadow-lg space-y-2 text-lg">
          <div>Vraag: <span className="font-semibold text-blue-500">{answerData.question}</span></div>
          <div>Antwoord: <span className="font-semibold text-green-500">{answerData.answer}</span></div>
    
          <div className="font-semibold flex-col rounded-md flex items-center justify-center text-lg font-mono gap-2 flex-wrap">
            <div className="flex items-center justify-center gap-2 border-2 p-2 rounded-md w-full border-dashed border-gray-400 flex-wrap">
              {answerData.userAnswer.split(' ').map((value: string, index: number) => (
                <div
                  key={index}
                  className={`py-2 px-4 rounded-md text-white
                    ${status == 'selfCorrected'? 'bg-yellow-500' : status == 'correct'? 'bg-green-500' : 'bg-red-500'}
                  `}
                >
                  {value}
                </div>
              ))}
            </div>
          </div>
    
        </div>
      ) : <div></div>}
    </div>
  )
}