import ReactDOM from "react-dom";
import { useEffect, useState } from "react";
import { apiRequest, apiRequestReponse } from "src/_functions/serverRequest";
import notify from "src/_components/notify";

interface TaskModalProps {
  display: boolean;
  setDisplay: (display: boolean) => void;
  selectedAssignment: string;
}

interface TaskQuestion {
  id: string;
  question: string;
  answer?: string;
}

interface TaskCategory {
  id?: string;
  name: string;
  taskQuestion: TaskQuestion[];
}

export default function TaskModal({ display, setDisplay, selectedAssignment }: TaskModalProps) {
  const [assignmentData, setAssignmentData] = useState<TaskCategory[]>([]);
  const [savingQuestion, setSavingQuestion] = useState<Record<string, boolean>>({});
  const [savingCategory, setSavingCategory] = useState<Record<number, boolean>>({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newQuestions, setNewQuestions] = useState<Record<number, { question: string; answer: string }>>({});

  const portalRoot = document.getElementById("portal-root") as HTMLDivElement;
  if (!portalRoot) return null;

  useEffect(() => {
    if (!display) return;

    (async () => {
      const response = await apiRequest({
        name: "fetchAssignmentTasks",
        data: { assignmentId: selectedAssignment },
      }) as apiRequestReponse;

      if (response.result && response.result.length > 0) {
        setAssignmentData(response.result[0].taskCategory);
      }
    })();
  }, [display, selectedAssignment]);

  if (!display) {
    portalRoot.classList.add("hidden");
    return null;
  }

  portalRoot.classList.remove("hidden");

  const handleCategoryChange = (index: number, value: string) => {
    setAssignmentData((prev) => {
      const updated = [...prev];
      updated[index].name = value;
      return updated;
    });
  };

  const handleConfirmCategory = async (index: number, name: string, categoryId: string) => {
    setSavingCategory((prev) => ({ ...prev, [index]: true }));

    const response = await apiRequest({
      name: "saveCategory",
      data: { categoryId, name },
    }) as apiRequestReponse;

    if (response.status === "success") {
      notify.success(response.message || "Categorie opgeslagen");
    } else {
      notify.error(response.message || "Kon categorie niet opslaan");
    }

    setSavingCategory((prev) => ({ ...prev, [index]: false }));
  };

  const handleQuestionChange = (catIndex: number, qIndex: number, field: "question" | "answer", value: string) => {
    setAssignmentData((prev) => {
      const updated = [...prev];
      updated[catIndex].taskQuestion[qIndex][field] = value;
      return updated;
    });
  };

  const handleConfirmQuestion = async (question: TaskQuestion) => {
    setSavingQuestion((prev) => ({ ...prev, [question.id]: true }));

    const response = await apiRequest({
      name: "saveQuestion",
      data: {
        questionId: question.id,
        question: question.question,
        answer: question.answer || "",
      },
    }) as apiRequestReponse;

    if (response.status == "success") {
      notify.success(response.message || "Question saved successfully");
    } else {
      notify.error(response.message || "Failed to save question");
    }

    setSavingQuestion((prev) => ({ ...prev, [question.id]: false }));
  };

  const handleAddCategory = async () => {
    const response = await apiRequest({
      name: "addCategory",
      data: { name: newCategoryName, taskId: selectedAssignment },
    }) as apiRequestReponse;

    if (response.status === "success") {
      notify.success(response.message || "Categorie Toegevoegd");
      // Optional: Reload data
    } else {
      notify.error(response.message || "Kon categorie niet opslaan");
    }
    setNewCategoryName("");
  };

  const handleAddQuestion = async (catIndex: number, category: TaskCategory) => {
    const { question, answer } = newQuestions[catIndex] || { question: "", answer: "" };

    const response = await apiRequest({
      name: "addQuestion",
      data: { categoryId: category.id, question, answer },
    }) as apiRequestReponse;

    if (response.status === "success") {
      notify.success(response.message || "Vraag toegevoegd");
      // Optional: Reload questions or push to state
    } else {
      notify.error(response.message || "Kon vraag niet opslaan");
    }

    setNewQuestions((prev) => ({
      ...prev,
      [catIndex]: { question: "", answer: "" },
    }));
  };

  const handleRemoveCategory = async (categoryId?: string) => {
    if (!categoryId) return;

    const response = await apiRequest({
      name: "removeCategory",
      data: { categoryId },
    }) as apiRequestReponse;

    if (response.status === "success") {
      notify.success(response.message || "Categorie verwijderd");
      setAssignmentData(prev => prev.filter(cat => cat.id !== categoryId));
    } else {
      notify.error(response.message || "Kon categorie niet verwijderen");
    }
  };

  const handleRemoveQuestion = async (questionId: string, catIndex: number) => {
    const response = await apiRequest({
      name: "removeQuestion",
      data: { questionId },
    }) as apiRequestReponse;

    if (response.status === "success") {
      notify.success(response.message || "Vraag verwijderd");
      setAssignmentData(prev => {
        const updated = [...prev];
        updated[catIndex].taskQuestion = updated[catIndex].taskQuestion.filter(q => q.id !== questionId);
        return updated;
      });
    } else {
      notify.error(response.message || "Kon vraag niet verwijderen");
    }
  };

  return ReactDOM.createPortal(
    <div
      className="w-full h-full absolute z-10 bg-black/80 flex items-center justify-center p-4"
      onMouseDown={() => setDisplay(false)}
    >
      <div
        className="text-black bg-white rounded-md flex flex-col gap-6 p-6 max-w-6xl w-full overflow-y-auto max-h-[90vh]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {assignmentData.map((category, catIndex) => (
          <div key={catIndex} className="border border-gray-300 rounded-lg p-4 flex flex-col gap-4 bg-gray-50 shadow-sm">
            <div className="flex items-center gap-2">
              <input
                type="text"
                className="text-lg font-semibold border-b border-gray-300 p-2 flex-grow focus:outline-none"
                value={category.name}
                onChange={(e) => handleCategoryChange(catIndex, e.target.value)}
                placeholder="Category Naam"
              />
              <button
                onClick={() => handleConfirmCategory(catIndex, category.name, category?.id || "")}
                disabled={savingCategory[catIndex]}
                className="text-white bg-green-600 hover:bg-green-800 p-1 rounded-md flex items-center justify-center cursor-pointer transition-all duration-200"
              >
                <span className="material-icons text-xl">
                  {savingCategory[catIndex] ? "hourglass_top" : "check"}
                </span>
              </button>
              <button
                onClick={() => handleRemoveCategory(category?.id)}
                className="text-white bg-red-500 hover:bg-red-700 p-1 rounded-md flex items-center justify-center cursor-pointer transition-all duration-200"
              >
                <span className="material-icons text-xl">close</span>
              </button>
            </div>

            {category.taskQuestion.map((q, qIndex) => (
              <div key={q.id} className="flex gap-3 items-center">
                <input
                  type="text"
                  className="border border-gray-300 rounded-md p-2 flex-grow"
                  value={q.question}
                  onChange={(e) =>
                    handleQuestionChange(catIndex, qIndex, "question", e.target.value)
                  }
                  placeholder="Question"
                />
                <input
                  type="text"
                  className="border border-gray-300 rounded-md p-2 flex-grow"
                  value={q.answer || ""}
                  onChange={(e) =>
                    handleQuestionChange(catIndex, qIndex, "answer", e.target.value)
                  }
                  placeholder="Answer"
                />
                <button
                  onClick={() => handleConfirmQuestion(q)}
                  disabled={savingQuestion[q.id]}
                  className="text-white bg-green-600 hover:bg-green-800 p-1 rounded-md flex items-center justify-center cursor-pointer transition-all duration-200"
                >
                  <span className="material-icons text-xl">
                    {savingQuestion[q.id] ? "hourglass_top" : "check"}
                  </span>
                </button>
                <button
                  onClick={() => handleRemoveQuestion(q.id, catIndex)}
                  className="text-white bg-red-500 hover:bg-red-700 p-1 rounded-md flex items-center justify-center cursor-pointer transition-all duration-200"
                >
                  <span className="material-icons text-xl">close</span>
                </button>
              </div>
            ))}

            <label className="font-semibold mt-2">Vraag toevoegen</label>
            <div className="flex gap-3 items-center">
              <input
                type="text"
                className="border border-gray-300 rounded-md p-2 flex-grow"
                placeholder="Vraag"
                value={newQuestions[catIndex]?.question || ""}
                onChange={(e) =>
                  setNewQuestions((prev) => ({
                    ...prev,
                    [catIndex]: {
                      ...(prev[catIndex] || {}),
                      question: e.target.value,
                    },
                  }))
                }
              />
              <input
                type="text"
                className="border border-gray-300 rounded-md p-2 flex-grow"
                placeholder="Antwoord"
                value={newQuestions[catIndex]?.answer || ""}
                onChange={(e) =>
                  setNewQuestions((prev) => ({
                    ...prev,
                    [catIndex]: {
                      ...(prev[catIndex] || {}),
                      answer: e.target.value,
                    },
                  }))
                }
              />
              <button
                onClick={() => handleAddQuestion(catIndex, category)}
                className="text-white bg-green-600 hover:bg-green-800 p-1 rounded-md flex items-center justify-center cursor-pointer transition-all duration-200"
              >
                <span className="material-icons text-xl">check</span>
              </button>
            </div>
          </div>
        ))}

        <div className="flex items-center gap-2 border border-gray-300 bg-gray-50 p-4 rounded-lg shadow-md">
          <input
            type="text"
            className="text-lg font-semibold border-b border-gray-300 p-2 flex-grow focus:outline-none"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Voeg een nieuwe category toe"
          />
          <button onClick={handleAddCategory} className="text-white bg-green-600 hover:bg-green-800 p-1 rounded-md flex items-center justify-center cursor-pointer transition-all duration-200">
            <span className="material-icons text-xl">check</span>
          </button>
        </div>

      </div>
    </div>,
    portalRoot
  );
}
