import { useRef, useEffect, useState, ReactNode } from "react";
import ConfirmMenu from "src/_components/confirmMenu";
import notify from "src/_components/notify";
import { useTemplate } from "src/_components/templateProvider";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";
import GroupMenu from "src/addTask/_components/GroupMenu";
import processFile from "src/addTask/_functions/processFile";
import "src/scrollbar.css"

interface fileResult {
  header: string,
  questions: { left: string, right: string }[],
  newLeft?: string,
  newRight?: string,
}

export default function Home() {
  const { setTemplate } = useTemplate();
  useEffect(() => {
    setTemplate('teacher'); 
  }, [])

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [groups, setGroups] = useState<{id: string, name: string, checked?: boolean}[]>([]);
  const checkedGroups = groups.filter(g => g.checked);
  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const [validInput, setValidInput] = useState<true | 'noName' | 'noDescription' | 'noQuestions' | 'noGroup'>('noName');
  const [fileResult, setFileResult] = useState<fileResult[]>([]);
  const [newCategorie, setNewCategorie] = useState("");

  const [toggleConfirmMenu, setToggleConfirmMenu] = useState(false);
  const [confirmMenuTitle, setConfirmMenuTitle] = useState('');
  const [confirmMenuMessage, setConfirmMenuMessage] = useState<ReactNode>();
  const [confirmMenuOnCancel, setConfirmMenuOnCancel] = useState<() => void>(() => {});
  const [confirmMenuOnConfirm, setConfirmMenuOnConfirm] = useState<() => void>(() => {});
  // <ConfirmMenu title={confirmMenuTitle} message={confirmMenuMessage} onCancel={confirmMenuOnCancel} onConfirm={confirmMenuOnConfirm} />

  useEffect(() => {
    const totalQuestions = fileResult.reduce((acc, category) => {
      return acc + category.questions.length;
    }, 0);

    if (!name) { return setValidInput('noName'); }
    if (!description) { return setValidInput('noDescription'); }
    if (totalQuestions == 0) { return setValidInput('noQuestions'); }
    if (checkedGroups.length == 0) { return setValidInput('noGroup'); }

    setValidInput(true);
  }, [checkedGroups, name, description, fileResult])

  useEffect(() => {
    (async () => {
      const tempGroups = await apiRequest({ name: 'getGroups' }) as apiRequestReponse;
      if (tempGroups.status != 'success') { return }
      setGroups(tempGroups.result);
    })()
  }, [])

  useEffect(() => {
    if (!file) { return };
    notify.info('addTask.fileIsLoading');
    processFile({ file, setFileResult, fileResult });
  }, [file])
    
  return (
    <div className="h-full flex-col md:flex-row gap-8 p-4 flex flex-grow items-center  md:justify-evenly py-20 bg-slate-100 overflow-y-auto">
      <div className="bg-white p-6 rounded-lg flex w-full max-w-[300px] flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold text-xl">Opdracht naam</h1>
            <input 
              value={name}
              onChange={(e) => { setName(e.target.value) }}
              placeholder="(e.g Organen 1.2)"
              // onChange={(e) => { setNewValues({ ...newValues, name: e.target.value }) }}
              className="rounded-md text-sm border-2 border-gray-400 p-2 relative font-semibold focus:outline-none"
            ></input>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold text-xl">Opdracht omschrijving</h1>
            <textarea 
              value={description}
              onChange={(e) => { setDescription(e.target.value) }}
              placeholder="(e.g Alle organen van hoofdstuk 1 paragraaf 2)"
              // onChange={(e) => { setNewValues({ ...newValues, name: e.target.value }) }}
              className="rounded-md text-sm border-2 border-gray-400 p-2 relative font-semibold focus:outline-none"
            ></textarea>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold text-xl">Word bestand</h1>
            <input 
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                const fileExtension = file?.name.split('.').pop();
                if (fileExtension !== 'docx' && fileExtension !== 'odt' && fileExtension!== 'doc') {
                  notify.error('addTask.wrong_document');
                  return;
                }

                if (!file) return;
                setFile(file);
              }}
              accept=".doc,.docx,.odt"
              ref={fileInputRef}
              className="hidden"
            ></input>
            <div
              className="text-gray-500 rounded-md text-sm border-2 border-gray-400 p-2 relative font-semibold focus:outline-none cursor-pointer"
              onClick={() => { fileInputRef.current?.click() }}
            >
              Bestand: <span className={` ${!file ? 'text-red-500' : 'text-blue-500'} font-semibold`}>{!file ? 'Geen bestand geselecteerd' : file.name}</span>
            </div>
            <p className="text-sm text-gray-600">Het bestand moet een .doc .docx of .odt extensie hebben</p>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-semibold text-xl">Selecteer een groep</h1>
          
          <input
              onClick={() => { setGroupMenuOpen(true) }}
              type="text"
              aria-readonly="true"
              placeholder={`Groep: ${checkedGroups.length == 0 ? 'Geen groep geselecteerd' : checkedGroups.length > 1 ? `${checkedGroups.length} Groepen geselecteerd.` : checkedGroups[0].name}`}
              className="rounded-md text-sm border-2 border-gray-400 p-2 relative font-semibold focus:outline-none cursor-pointer"
              readOnly
            ></input>
        </div>

        <button 
          className={`
            rounded-md text-white p-2 font-semibold transition-all duration-200
            ${validInput == true ? 'cursor-pointer bg-blue-500' : 'cursor-not-allowed bg-blue-500/70'}
          `}
          onClick={() => { 
            if (validInput != true) { return notify.error(`addTask.${validInput}`) }
            // setGroupMenuOpen(false) 
            // console.log(fileResult)
            const filtered = fileResult.filter(cat => cat.questions.length > 0);
            setConfirmMenuTitle('Opdracht aanmaken');
            setConfirmMenuMessage(<>
              Weet je zeker dat je de opdracht wilt aanmaken voor
              <span className="font-semibold"> {checkedGroups.length} </span>
              {checkedGroups.length == 1 ? 'klas' : 'klassen'} ? Alle categorieën met geen vragen worden niet toegevoegd.
            </>);
            setConfirmMenuOnCancel(() => () => { setToggleConfirmMenu(false) });
            setConfirmMenuOnConfirm(() => async () => {
              notify.info('addTask.addingTask');
              setToggleConfirmMenu(false);

              const response = await apiRequest({ name: 'addTask', data: { 
                taskData: filtered, 
                groups: checkedGroups,
                taskName: name,
                taskDescription: description,
              }}) as apiRequestReponse;

              if (response.status == 'error') {
                if (response.message && response.messageParams) {
                  return notify.error(response.message, response.messageParams);
                } else {
                  return notify.error('internalError');
                }
                
              } else if(response.status == 'success') {
                if (response.message) { notify.success(response.message); }
                setName('');
                setDescription('');
                
                setFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }

                setFileResult([]);
                groups.map(g => {
                  g.checked = false;
                })

              } else {
                return notify.error('internalError');

              }
              // notify.success('addTask.categoryRemoved');
            })
            setToggleConfirmMenu(true);
          }}
        >
          Opdracht toevoegen
      </button>
      </div>

      <div className="bg-white h-full w-full max-w-[500px] rounded-md">
        {/* {fileResult.length > 0 ? ( */}
          <div className="flex flex-col p-4 gap-4 w-full h-full overflow-y-auto">
            {fileResult.map((category, i) => (
              <div
                key={`${i}`} 
                className="p-2 rounded-md w-full"
              > 
                <div className="flex items-center justify-between px-2">
                  <h1 className="font-semibold text-lg">{category.header}</h1>
                  <span 
                    style={{ fontSize: '22px', fontWeight: 'lighter' }}
                    className={`material-icons select-none hover:bg-red-500 rounded-full cursor-pointer transition-all duration-100`}
                    onClick={() => {
                      setConfirmMenuTitle('Categorie verwijderen');
                      setConfirmMenuMessage(<>
                        Weet je zeker dat je de categorie 
                        <span className="font-semibold"> {category.header} </span>
                        wilt verwijderen?
                      </>);
                      setConfirmMenuOnCancel(() => () => { setToggleConfirmMenu(false) });
                      setConfirmMenuOnConfirm(() => () => {
                        const temp = [...fileResult];
                        temp.splice(i, 1);
                        setFileResult(temp);
                        setToggleConfirmMenu(false);
                        notify.success('addTask.categoryRemoved');
                      })
                      setToggleConfirmMenu(true);
                    }}>
                    close
                  </span>
                </div>
                <div className="border-2 border-gray-200 p-2 rounded-md flex flex-col gap-2 w-full">
                  {category.questions.map((question, index) => (
                    <div
                      key={`${index}`} 
                      className="flex w-full items-center"
                    >
                      <input 
                        onChange={(e) => {
                          const temp = [...fileResult];
                          temp[i].questions[index].left = e.target.value;
                          setFileResult(temp);
                        }}
                        className="border-2 border-gray-200 flex-grow rounded-md p-1"
                        value={question.left}
                      />
                      <div className="bg-gray-200 h-[2px] min-w-4"></div>
                      <input 
                        onChange={(e) => {
                          const temp = [...fileResult];
                          temp[i].questions[index].right = e.target.value;
                          setFileResult(temp);
                        }}
                        className="border-2 border-gray-200 flex-grow rounded-md p-1"
                        value={question.right}
                      />
                      <div className="min-w-6 h-4 flex items-center justify-end">
                      <span 
                        style={{ fontSize: '22px', fontWeight: 'lighter' }}
                        className={`material-icons select-none hover:bg-red-500 rounded-full cursor-pointer transition-all duration-100`}
                        onClick={() => {
                          const temp = [...fileResult];
                          temp[i].questions.splice(index, 1);
                          setFileResult(temp);
                          notify.success('addTask.questionRemoved');
                        }}>
                        close
                      </span>
                      </div>
                    </div>
                  ))}
                  <div className="rounded-md p-2 w-full"> 
                    <div className="flex gap-4">
                      <input 
                        value={category.newLeft}
                        onChange={(e) => {
                          const temp = [...fileResult];
                          const categoryClone = { ...temp[i], newLeft: e.target.value };
                          temp[i] = categoryClone;
                          setFileResult(temp);
                        }}
                        className="border-2 border-gray-200 w-full rounded-md p-1"
                        placeholder="begrip"
                      />
                      <input 
                        value={category.newRight}
                        onChange={(e) => {
                          const temp = [...fileResult];
                          const categoryClone = { ...temp[i], newRight: e.target.value };
                          temp[i] = categoryClone;
                          setFileResult(temp);
                        }}
                        className="border-2 border-gray-200 w-full rounded-md p-1"
                        placeholder="betekenis"
                      />
                    </div>
                    <div className="flex items-center justify-center">
                      <button 
                        className="bg-blue-500 text-white rounded-md py-1 px-6 translate-y-4"
                        onClick={() => {
                          if (!category.newLeft || !category.newRight) { return notify.error('addTask.emptyQuestion'); }
                          const temp = [...fileResult];
                          const categoryClone = { ...temp[i] };
                          categoryClone.questions = [...categoryClone.questions];
                          categoryClone.questions.push({
                            left: categoryClone.newLeft || "",
                            right: categoryClone.newRight || ""
                          });
                          categoryClone.newLeft = "";
                          categoryClone.newRight = "";
                        
                          temp[i] = categoryClone;
                          setFileResult(temp);
                          notify.success('addTask.questionAdded');
                        }}
                      >
                        Vraag toevoegen
                      </button>
                    </div>
                    <div className="h-2"></div>
                  </div>
                </div>
              </div>
            ))}
            <div className="w-full p-2">
              <div className="border-2 border-gray-200 p-4 flex flex-col items-center justify-center rounded-md gap-2">
                <input
                  className="border-2 border-gray-200 w-full max-w-[300px] rounded-md p-1"
                  placeholder="Categorie naam"
                  value={newCategorie}
                  onChange={(e) => {
                    setNewCategorie(e.target.value);
                  }}
                >
                </input>
                <button 
                  className="py-2 px-6 bg-blue-500 text-white rounded-md"
                  onClick={() => {
                    if (!newCategorie || newCategorie == '') { return notify.error('addTask.categoryEmpty'); }
                    if (fileResult.find(c => c.header == newCategorie)) { return notify.error('addTask.categoryAlreadyExists'); }
                    const temp = [...fileResult];
                    temp.push({ header: newCategorie, questions: [] });
                    setFileResult(temp);
                    setNewCategorie('');
                    notify.success('addTask.categoryAdded');
                  }}
                >
                  Categorie toevoegen
                </button>
              </div>
            </div>
          </div>
        {/* ): (
          <div className="flex items-center justify-center w-full h-full">
            <h1> Geen opdracht geladen </h1>
          </div>
        )} */}
      </div>

      <GroupMenu groupMenuOpen={groupMenuOpen} setGroupMenuOpen={setGroupMenuOpen} groups={groups} setGroups={setGroups} />
      <ConfirmMenu title={confirmMenuTitle} message={confirmMenuMessage} onCancel={confirmMenuOnCancel} onConfirm={confirmMenuOnConfirm} display={toggleConfirmMenu} />
    </div>
  )
}