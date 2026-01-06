import shuffleArray from "./shuffleArray";

export default function generateMatchingGame({ questions }: { questions: {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  categoryId: string;
  question: string;
  answer: string;
}[]}) {
  const randomValue = Math.floor(Math.random() * 2) + 4; // Generates random integer between 0-1 and than we add 4 to have a value between 4-5
  const attempts = randomValue - 2; // this will either be 2 or 3
  // if the length of the questions is less than the random value than we return null and the loop continues
  if (questions.length < randomValue) { return; }

  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, randomValue);

  const newQuestions = selected.map((question) => {
    return {
      question: question.question,
      answer: question.answer,
    };
  });

  return {
    attempts: attempts,
    questions: newQuestions,
    shuffledQuestions: shuffleArray(newQuestions)
  }
}