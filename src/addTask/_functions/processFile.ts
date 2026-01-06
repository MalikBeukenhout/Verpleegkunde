import { Dispatch, SetStateAction } from "react";
import notify from "src/_components/notify";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";

interface fileResult {
  header: string,
  questions: { left: string, right: string }[],
  newLeft?: string,
  newRight?: string,
}

interface Props{
  file: File | null,
  setFileResult: Dispatch<SetStateAction<fileResult[]>>,
  fileResult: fileResult[],
}

export default function processFile({ file, setFileResult, fileResult }: Props) {
  console.log(file)
  if (!file) { return };
  const reader = new FileReader();
  reader.onload = async () => {
    const response = await apiRequest({name: 'processFile', data: {file: reader.result} }) as apiRequestReponse
    if (response.status == 'success') {
      setFileResult([...fileResult, ...response.result?.output])
      notify.success('addTask.fileLoaded')
      // setFileResult(response.result?.output)
    } else {
      notify.error('failed to load file')
    }
  }
  reader.readAsArrayBuffer(file);
}