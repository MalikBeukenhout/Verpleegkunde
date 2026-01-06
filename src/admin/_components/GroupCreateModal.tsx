import ReactDOM from "react-dom";
import { useState, useEffect, Dispatch, SetStateAction } from "react";
import { apiRequest, apiRequestReponse } from 'src/_functions/serverRequest';
import notify from 'src/_components/notify';


interface GroupModalProps {
  display: boolean;
  setDisplay: (display: boolean) => void;
  setRefreshTrigger: Dispatch<SetStateAction<number>>
}

export default function GroupCreateModal({ display, setDisplay, setRefreshTrigger }: GroupModalProps) {
  const [groupName, setGroupName] = useState('');
  const [groupCode, setGroupCode] = useState('');

  useEffect(() => {
    if (display) {
      generateRandomCode(); // auto-generate when modal opens
    }
  }, [display]);

  const generateRandomCode = () => {
    const random = Array.from({ length: 5 }, () =>
      String.fromCharCode(65 + Math.floor(Math.random() * 26))
    ).join('');
    setGroupCode(random);
  };

  const handleSave = async () => {
    const response = await apiRequest({ name: 'createGroup', data: {groupName, groupCode}  }) as apiRequestReponse;
    if (response.result) {
        notify.success("Groep is succesvol aangemaakt")
        setRefreshTrigger((prev: number) => prev+1)
        console.log("mmatijs")
    } else {
        notify.error("Er is iets fout gegaan")
    }
    setDisplay(false);
  };

  const portalRoot = document.getElementById("portal-root") as HTMLDivElement;
  if (!portalRoot || !display) {
    portalRoot?.classList.add("hidden");
    return null;
  }
  portalRoot.classList.remove("hidden");

  return ReactDOM.createPortal(
    <div
      className="w-full h-full absolute z-10 bg-black/80 flex items-center justify-center p-6"
      onMouseDown={() => setDisplay(false)}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-semibold text-black mb-6">Nieuwe Groep Aanmaken</h2>

        <div className="flex flex-col gap-6">
          {/* Groepsnaam */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Groepsnaam</label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-4 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Voer groepsnaam in"
            />
          </div>

          {/* Groepcode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Groepcode</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={groupCode}
                readOnly
                className="w-full border border-gray-300 rounded-md px-4 py-2 bg-gray-100 text-gray-800 cursor-not-allowed"
              />
              <button
                type="button"
                onClick={generateRandomCode}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-2 rounded-md"
              >
                Randomize
              </button>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-all self-start"
          >
            Opslaan
          </button>
        </div>
      </div>
    </div>,
    portalRoot
  );
}
