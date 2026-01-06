import ReactDOM from "react-dom";
import { useEffect, useState } from "react";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";
import notify from "src/_components/notify";
import ConfirmMenu from "src/_components/confirmMenu";

interface GroupModalProps {
  display: boolean;
  setDisplay: (display: boolean) => void;
  selectedGroup: string;
}

export default function GroupModal({ display, setDisplay, selectedGroup }: GroupModalProps) {
  const [specificGroup, setSpecificGroup] = useState<any>();
  const [formState, setFormState] = useState({
    name: '',
    groupCode: '',
  });

  useEffect(() => {
    if (!selectedGroup) return;
    fetchGroup();
  }, [selectedGroup]);

  const fetchGroup = async () => {
    const response = await apiRequest({
      name: "fetchSpecificGroup",
      data: { id: selectedGroup },
    }) as apiRequestReponse;

    if (response.result) {
      setSpecificGroup(response.result);
      setFormState({
        name: response.result.name || '',
        groupCode: response.result.groupCode || '',
      });
    }
  };

  const [cm, setCm] = useState({
    display: false,
    message: "",
    title: "",
    onConfirm: () => { },
    onCancel: () => { },
  });

  const portalRoot = document.getElementById("portal-root") as HTMLDivElement;
  if (!portalRoot || !display) {
    // console.log("portalRoot:", portalRoot)
    // console.log("display:", display)
    portalRoot?.classList.add("hidden");
    return null;
  }
  portalRoot.classList.remove("hidden");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormState(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSave = async () => {
    const response = await apiRequest({
      name: "updateGroup",
      data: {
        id: selectedGroup,
        ...formState,
      },
    }) as apiRequestReponse;

    if (response.status === "success") {
      notify.success("Groep succesvol bijgewerkt.");
      setDisplay(false);
    } else {
      notify.error("Er is iets misgegaan bij het opslaan.");
    }
  };

  const handleRemoveUser = async (id: string) => {
    const response = await apiRequest({
      name: "removeUserFromGroup",
      data: {
        id: id,
      },
    }) as apiRequestReponse;

    if (response.status === "success") {
      notify.success("Gebruiker verwijderd uit de groep.");
      fetchGroup(); // Refresh list
    } else {
      notify.error("Verwijderen mislukt.");
    }
  };

  return ReactDOM.createPortal(
    <div
      className="w-full h-full absolute z-10 bg-black/80 flex items-center justify-center p-6"
      onMouseDown={() => {
        if (cm.display) { return }
        setSpecificGroup(undefined)
        setDisplay(false)
      }}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {specificGroup ? (
          <div className="flex flex-col gap-6 text-black">
            <h2 className="text-2xl font-semibold">Bewerk Groep</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium">Groepsnaam</label>
                <input
                  type="text"
                  name="name"
                  value={formState.name}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Groepcode</label>
                <input
                  type="text"
                  name="groupCode"
                  value={formState.groupCode}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-all"
              >
                Opslaan
              </button>
            </div>

            {/* User List */}
            <div className="mt-8">
              <h3 className="text-xl font-medium mb-2">Gebruikers met toegang</h3>
              <div className="space-y-3">
                {specificGroup.groupAccess?.length > 0 ? (
                  specificGroup.groupAccess.map((access: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-white border border-gray-200 shadow-sm rounded-lg px-4 py-3"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">{access.user?.name || "Onbekende gebruiker"}</p>
                        <p className="text-sm text-gray-500">Email: {access?.user?.email || "?"}</p>
                      </div>
                      <button
                        // onClick={() => handleRemoveUser(access.id)}
                        onClick={() => {
                          setCm({
                            display: true,
                            message: "Weet je zeker dat je deze gebruiker wilt verwijderen?",
                            title: "Gebruiker verwijderen",
                            onConfirm: () => {
                              handleRemoveUser(access.id)
                              setCm({
                                display: false,
                                message: "",
                                title: "",
                                onConfirm: () => { },
                                onCancel: () => { },
                              })
                            },
                            onCancel: () => {
                              setCm({
                                display: false,
                                message: "",
                                title: "",
                                onConfirm: () => { },
                                onCancel: () => { },
                              })
                            },
                          })
                        }}
                        className="text-red-500 text-xl hover:text-red-700 transition"
                        title="Verwijder gebruiker"
                      >
                        ❌
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">Geen gebruikers gekoppeld aan deze groep.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p>Bezig met laden...</p>
        )}
      </div>
      <ConfirmMenu title={cm.title} message={cm.message} display={cm.display} onConfirm={cm.onConfirm} onCancel={cm.onCancel} />
    </div>,
    portalRoot
  );
}
