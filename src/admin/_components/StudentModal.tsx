import ReactDOM from "react-dom";
import { Dispatch, ReactNode, SetStateAction, useEffect, useState } from "react";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";
import TaskCard from "src/dashboard/_components/taskCard";
import ProgressionMenu from "src/dashboard/_components/progressionMenu";
import notify from "src/_components/notify";
import ConfirmMenu from "src/_components/confirmMenu";

interface StudentModalProps {
  display: boolean;
  setDisplay: (display: boolean) => void;
  selectedStudent: string;
  setRefreshTrigger2: Dispatch<SetStateAction<number>>;
}

export default function StudentModal({ display, setDisplay, selectedStudent, setRefreshTrigger2 }: StudentModalProps) {
  const [tasksLoaded, setTasksLoaded] = useState<boolean | 'noGroup'>(false);
  const [progressions, setProgressions] = useState<{[key: string]: Record<string, any>[]}>({});
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [tasks, setTasks] = useState<{
    id: string;
    title: string;
    description: string | null;
    categories: {
      id: string;
      name: string;
      questions?: {
        id: string;
        question: string;
        answer: string;
      }[]
    }[];
  }[]>([]);
  const [show, setShow] = useState<{
    show: boolean;
    taskId: string;
    name: string;
    description: string;
    progression: Record<string, any>[] | undefined;
  }>({ show: false, taskId: '', name: '', description: '', progression: undefined });

  const [specificStudent, setSpecificStudent] = useState<any>();
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    id: '',
  });

  // const lastSubmittedFormState: {
  //   name: string;
  //   email: string;
  // } = {
  //   name: '',
  //   email: '',
  // };
  
  const [lastSubmittedFormState, setLastSubmittedFormState] = useState<{
    name: string;
    email: string;
  }>({
    name: '',
    email: '',
  });

  const [cm, setCM] = useState<{
    display: boolean;
    title: string;
    message?: string | ReactNode;
    onCancel: () => void;
    onConfirm: () => void;
  }>({
    display: false,
    title: '',
    message: '',
    onCancel: () => {},
    onConfirm: () => {},
  });

  useEffect(() => {
    (async () => {
      console.log('whwhwhahahahahah')
      const response = await apiRequest({ name: "getTasksWithProgression", data: { id: selectedStudent } }) as apiRequestReponse;
      console.log(response)
      if (response.status == 'success') {
        setTasks(response.result?.tasks);
        setTasksLoaded(true);
        setProgressions(response.result?.progressions);
        setShow({
          ...show,
          progression: response.result?.progressions[show.taskId]
        })
      } else if (response.status == 'error') {
        // if error than the user is not in a group.
        setTasks([]);
        setTasksLoaded('noGroup');
        // notify.error(response.message)
      }
    })()
  }, [refreshTrigger, selectedStudent])

  useEffect(() => {
    (async () => {
      const response = await apiRequest({
        name: "fetchSpecificStudent",
        data: { id: selectedStudent },
      }) as apiRequestReponse;

      if (response.result) {
        setSpecificStudent(response.result);
        setFormState({
          name: response.result.name || '',
          email: response.result.email || '',
          id: response.result.id || '',
        });
        setLastSubmittedFormState({
          name: response.result.name || '',
          email: response.result.email || '',
        });
      }
    })();
  }, [selectedStudent]);

  const portalRoot = document.getElementById("portal-root") as HTMLDivElement;
  if (!portalRoot || !display) {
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
    console.log("Updated student info:", formState);
    console.log("Updated student info:", lastSubmittedFormState);
    if (lastSubmittedFormState?.email == formState.email && lastSubmittedFormState?.name == formState.name) {
      notify.error('Geen gegevens gewijzigd omdat er geen veranderingen zijn geweest')
      return;
    }

    if (formState.email == '') {
      notify.error('Email is verplicht')
      return;
    }

    if (formState.name == '') {
      notify.error('Naam is verplicht')
      return;
    }

    // we check on the server if the users account is a google account it needs to end on @gmail.com and if it is a credentials login it needs to end on @rocgilde.nl or @student.gildeopleidingen.nl
    // if (!formState.email.endsWith('student.gildeopleidingen.nl') && !formState.email.endsWith("rocgilde.nl")) {
    //   notify.error('Email moet eindigen op student.gildeopleidingen.nl of rocgilde.nl')
    //   return;
    // }

    // lastSubmittedFormState.email = formState.email;
    // lastSubmittedFormState.name = formState.name;
    // console.log(lastSubmittedFormState)
    // const message = `weet je zeker dat je de 
      //  ${formState.email != lastSubmittedFormState.email ? `email wilt veranderen naar ${formState.email}` : ''}`
      
    let changes: string[] = [];
    if (formState.email !== lastSubmittedFormState.email) { changes.push(`email naar ${formState.email}`); }

    if (formState.name !== lastSubmittedFormState.name) { changes.push(`naam naar ${formState.name}`); }

    const message = changes.length
      ? `Weet je zeker dat je de ${changes.join(' en ')} wilt veranderen?`
      : '';

    setCM({
      display: true,
      title: 'Bevestig wijzigingen',
      message,
      onCancel: () => {
        setCM({
          display: false,
          title: '',
          message: '',
          onCancel: () => {},
          onConfirm: () => {},
        })
      },
      onConfirm: async () => {
        setLastSubmittedFormState({ name: formState.name, email: formState.email });

        const response = await apiRequest({
          name: "updateStudent",
          data: {
            id: selectedStudent,
            name: formState.name,
            email: formState.email,
            oldEmail: lastSubmittedFormState.email,
          },
        }) as apiRequestReponse;
    
        if (response.status == 'success') {
          setRefreshTrigger2(prev => prev + 1);
          notify.success('Gebruiker succesvol gewijzigd');
          
        } else {
          if (response.message) {
            notify.error(response.message)
          }
        }

        setCM({
          display: false,
          title: '',
          message: '',
          onCancel: () => {},
          onConfirm: () => {},
        })
      }
    })

  };

  return ReactDOM.createPortal(
    <div
      className="w-full h-full absolute z-10 bg-black/80 flex items-center justify-center p-6"
      onMouseDown={() => {
        if (show.show) { return }
        if (cm.display) { return }
        setDisplay(false)
      }}
    >
      <div
        className="bg-blue-50 rounded-2xl shadow-2xl p-8 w-full max-w-5xl max-h-[90vh] overflow-y-auto h-full"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {specificStudent ? (
          <div className="flex flex-col gap-8 text-black h-full">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row h-full justify-between gap-8">
              {/* Editable Info */}
              <div className="flex-1 space-y-4 h-full flex items-center flex-col justify-center w-full">
                <h2 className="text-2xl font-semibold">Gebruiker gegevens</h2>

                <div className="space-y-2 w-3/4">
                  <label className="block text-sm font-medium">Naam</label>
                  <input
                    type="text"
                    name="name"
                    value={formState.name}
                    onChange={handleInputChange}
                    className="w-full border bg-white border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2 w-3/4">
                  <label className="block text-sm font-medium">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formState.email}
                    onChange={handleInputChange}
                    className="w-full border bg-white border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  onClick={handleSave}
                  className="mt-4 bg-blue-600 text-white w-3/4 py-2 rounded-md hover:bg-blue-700 transition-all cursor-pointer"
                >
                  Opslaan
                </button>

                {!specificStudent.admin && (
                  <>
                    <div className="h-10"></div>

                    <div className="space-y-2 w-3/4">
                      <label className="block text-sm font-medium">Groep</label>
                      <input
                        type="text"
                        name="text"
                        value={specificStudent.userAccess?.[0]?.group?.name || 'Geen groep gevonden'}
                        disabled
                        className="w-full border bg-white border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 hover:cursor-not-allowed"
                      />
                    </div>
                    { specificStudent.userAccess?.[0]?.group?.name && (
                      <button 
                        className="w-3/4 bg-red-500 rounded-md py-2 text-white cursor-pointer hover:bg-red-600 transition-all"
                        onClick={() => {
                          setCM({
                            display: true,
                            title: `Gebruiker verwijderen!`,
                            message: <p>
                              Weet je zeker dat je 
                              <span className="font-semibold text-lg"> {formState.name} </span> 
                              uit de groep 
                              <span className="font-semibold text-lg"> {specificStudent.userAccess?.[0]?.group?.name} </span> 
                              wilt verwijderen? Deze actie kan niet ongedaan worden gemaakt
                            </p>,
                            onCancel: () => {
                              setCM({
                                display: false,
                                title: '',
                                message: '',
                                onCancel: () => {},
                                onConfirm: () => {},
                              })
                            },
                            onConfirm: async () => {
                              const response = await apiRequest({
                                name: "removeUserFromGroup",
                                data: {
                                  userId: formState.id
                                },
                              }) as apiRequestReponse;
                          
                              if (response.status === "success") {
                                notify.success("Gebruiker verwijderd uit de groep.");
                              } else {
                                notify.error("Verwijderen mislukt.");
                              }
                              setRefreshTrigger2(prev => prev + 1);
                              // specificStudent.userAccess?.[0]?.group = null;
                              setSpecificStudent({
                                ...specificStudent,
                                userAccess: []
                              })
                              setTasks([]);
                              setCM({
                                display: false,
                                title: '',
                                message: '',
                                onCancel: () => {},
                                onConfirm: () => {},
                              })
                            }
                          })
                        }}
                      >
                        Uit groep verwijderen
                      </button>
                    )}
                  </>
                )}

                <div className="h-10"></div>

                <div className="w-3/4 space-y-2">
                  <p className="text-gray-500">Deze actie kan ongedaan worden gemaakt</p>
                  <button 
                    className="w-full py-2 bg-green-500 rounded-md cursor-pointer text-white text-lg"
                    onClick={() => {
                      setCM({
                        display: true,
                        title: `${specificStudent.admin ? 'Verwijder docent permissies' : 'Docent permissies toewijzen'}`,
                        message: <p>
                          Weet je zeker dat je
                          <span className="font-semibold text-lg"> {formState.name} </span>
                          {specificStudent.admin? ' zijn docent permissies wilt verwijderen' : ' docent permissies wilt geven'}?
                        </p>,
                        onCancel: () => {
                          setCM({
                            display: false,
                            title: '',
                            message: '',
                            onCancel: () => {},
                            onConfirm: () => {},
                          })
                        },
                        onConfirm: async () => {
                          const response = await apiRequest({
                            name: "flipAdminState",
                            data: {
                              id: formState.id,
                              admin: specificStudent.admin
                            }
                          }) as apiRequestReponse;
                          if (response.status == 'success') {
                            notify.success('Gebruikers docent permissies aangepast')
                            setRefreshTrigger(prev => prev + 1);
                            setRefreshTrigger2(prev => prev + 1);
                          } else {
                            notify.error(response?.message || 'Er is iets fout gegaan')
                          }
                          setCM({
                            display: false,
                            title: '',
                            message: '',
                            onCancel: () => {},
                            onConfirm: () => {},
                          })
                          setSpecificStudent({
                            ...specificStudent,
                            admin: !specificStudent.admin
                          })
                          // setTimeout(() => {
                            // setFormState({
                            //   ...formState,
                            // })
                            // setDisplay(false)
                          // }, 100);
                        }
                      })
                    }}
                  >
                    {specificStudent.admin ? 'Docent permissies verwijderen' : 'Docent permissies toewijzen'}
                  </button>
                </div>

                {/* <div className="space-y-2">
                  <label className="block text-sm font-medium">groep</label>
                  <div className="bg-gray-50 border rounded-md p-4 max-h-60 overflow-auto space-y-2">
                    {specificStudent.userAccess?.length > 0 ? (
                      specificStudent.userAccess.map((access: any, index: number) => (
                        <div key={index} className="text-sm text-gray-800">
                          <div className="font-medium">{access.group?.name || "Unnamed Group"}</div>
                          <div className="text-xs text-gray-500">ID: {access.groupId}</div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">No group access assigned.</p>
                    )}
                  </div>
                </div> */}
              </div>

              {/* Group List */}
              <div className="md:w-1/2 overflow-y-auto h-full">
                {!specificStudent.admin && (
                  <>
                    {!tasksLoaded ? (
                      <div className="flex items-center justify-center h-full w-full">
                        <h1 className="font-semibold text-2xl">Loading...</h1>
                      </div>
                    ) : tasks.length == 0 ? (
                        <div className="w-full h-full flex items-center justify-center">
                          <h1 className="text-xl font-semibold text-gray-600">Geen opdrachten gevonden</h1>
                        </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-6">
                        {tasks.map((task, index) => (
                          <TaskCard task={task} progression={progressions[task.id]} index={index} setShow={setShow} setEditMenu={() => {}} teacher={true} />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Spacer for clean bottom */}
            <div className="h-12" />
          </div>
        ) : (
          <p>Loading student data...</p>
        )}
      </div>
      <ConfirmMenu display={cm.display} title={cm.title} message={cm.message} onCancel={cm.onCancel} onConfirm={cm.onConfirm} />
      <ProgressionMenu show={show} setShow={setShow} setRefreshTrigger={setRefreshTrigger} teacher={true} />
    </div>,
    portalRoot
  );
}
