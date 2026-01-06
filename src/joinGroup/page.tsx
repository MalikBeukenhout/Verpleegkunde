import { useEffect, useState } from 'react';
import notify from 'src/_components/notify';
import { useTemplate } from 'src/_components/templateProvider';
import { apiRequest, apiRequestReponse } from 'src/_functions/serverRequest';

export default function Home() {
  const { setTemplate } = useTemplate();
  const [groupCode, setGroupCode] = useState<string>("");
  const [submitted, setSubmitted] = useState<boolean>(false)

  useEffect(() => {
    setTemplate('student');
  }, []);

  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: "fetchPending" }) as apiRequestReponse;
      if (response.result?.group) {
        setGroupCode(response.result.group?.groupCode)
        setSubmitted(true)
      }
    })() 
  }, [submitted]);

  console.log(groupCode);

  return (
    <div className="h-full flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-semibold text-center text-gray-800 mb-6">
          Typ je groep code
        </h1>
        <div className="flex flex-col gap-4">
          <input
            readOnly={submitted}
            className="border border-blue-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Typ hier je groep code"
            value={groupCode}
            onChange={(e) => setGroupCode(e.target.value)}
          />
          <button
            className={`${submitted ? "bg-blue-500/50 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 cursor-pointer" }  text-white font-semibold py-2 px-4 rounded-full transition`}
            onClick={async () => {
              if (!groupCode) {
                notify.error("joinGroup.enterCode")
              } else {
                const response = await apiRequest({ name: "joinGroup", data: { groupCode } }) as apiRequestReponse;
                if (response.status == "success") {
                  setSubmitted(true)
                  notify.success(response?.message || "joinGroup.success")
                } else if (response.status == "info" && response?.message) {
                  notify.info(response?.message)
                } else if (response.status == "error") {
                  notify.error(response?.message || 'joinGroup.error')
                }
              }
            }}
          >
            {submitted ? "Wachten op toelating" : "Groep toedreden"}
          </button>

          {submitted ? (
            <button
            className="bg-red-500 text-white font-semibold py-2 px-4 rounded-full transition cursor-pointer hover:bg-red-600"
            onClick={async () => {
                const response = await apiRequest({ name: "removePendingRequest"}) as apiRequestReponse
                if (response.status == "success") {
                  setSubmitted(false)
                  setGroupCode("")
                  notify.success("joinGroup.removePending")
                }
            }}
            >
            Andere groep toedreden
            </button>
          ) : (
            <div></div>
          )}
        </div>
      </div>
    </div>
  );
}
