import { Dispatch, SetStateAction } from "react";
import notify from "src/_components/notify";
import { apiRequest } from "src/_functions/serverRequest";
import { completeProgression } from "../_interfaces/progression";

interface Props {
  taskId: string;
  setProgression: Dispatch<SetStateAction<completeProgression | 'loading'>>;
}

interface AditionalTaskData {
  selectedTasks: string[];
  questionType: 'question' | 'answer' | 'random';
  repeatWrong: boolean;
};

export default async function generateProgression({
  taskId,
  setProgression,
}: Props) {
// }: Props): Promise<completeProgression | null> {
  const defaultAditionalTaskData: AditionalTaskData = {
    selectedTasks: ['flashcard', 'multipleChoice', 'scrabble', 'openQuestion', 'matching'],
    questionType: 'question',
    repeatWrong: false,
  };

  let tempData = sessionStorage.getItem('aditionalTaskData');
  let aditionalTaskData: AditionalTaskData;

  console.log(tempData);
  try {
    aditionalTaskData = {
      ...defaultAditionalTaskData,
      ...(tempData ? JSON.parse(tempData) : {}),
    };
  } catch {
    aditionalTaskData = defaultAditionalTaskData;
  }
  console.log(aditionalTaskData);
  // if (true) { return }

  // console.log('hihihhihihihihhhihhihihihihi')

  const response = await apiRequest({ name: 'generateProgression', data: { taskId, aditionalTaskData } }) as {
    status: string;
    result: completeProgression;
    message?: string;
  };

  console.log(response);
  if (response.status === 'success') {
    notify.success('task.taskStarted');
    setProgression({ ...(response.result as completeProgression) });
    // setProgression('temp')
  } else {
    if (response.message) { notify.error(response.message); }
    setProgression('loading');
  }
}
