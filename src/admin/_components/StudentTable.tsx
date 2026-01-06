import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import StudentModal from './StudentModal';
import Icon from 'src/_components/icon';

const ROWS_PER_PAGE = 6;

const tableHeadings = ['Gebruikers', 'Email', 'Voortgang', 'Acties'];

interface Props {
  students: {
    admin: boolean;
    createdAt: string;
    email: string;
    avatar: string;
    id: string;
    name: string;
    provider: string;
    updatedAt: string;
    userAccess?: {
      id: string;
      groupId: string;
      userId: string;
      group: {
        id: string;
        name: string;
        ownerId: string;
        createdAt: string;
        groupCode: string;
        taskAccess: {
          id: string;
          taskId: string;
          groupId: string;
          createdAt: string;
        }[]
      };
    }[];
    userProgression: {
      id: string;
      userId: string;
      taskId: string;
      progress: string; // raw JSON string
      createdAt: string;
      updatedAt: string;
    }[]
  }[];
  setRefreshTrigger2:  Dispatch<SetStateAction<number>>;
  groups: {
    id: string;
    name: string;
    groupCode: string;
  }[];
}

export default function StudentTable({ students, setRefreshTrigger2, groups }: Props) {
  console.log(students)
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [display, setDisplay] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState("")
  const [avatarFallback, setAvatarFallback] = useState<boolean>(false) // used when the user has an avatar in the session but the img fails to load

  // 🔍 Filter de studentenlijst op basis van zoekopdracht
  const [filteredStudents, setFilteredStudents] = useState(students);
  const totalPages = Math.ceil(filteredStudents.length / ROWS_PER_PAGE);
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const currentStudents = filteredStudents.slice(startIndex, startIndex + ROWS_PER_PAGE);
  const [selectedGroup, setSelectedGroup] = useState<string | null>('SHOWALLGROUPS');

  useEffect(() => {
    let tempFilteredStudents = students.filter((student) => {
      const search = searchQuery.toLowerCase();
      return (
        student.name.toLowerCase().includes(search) ||
        student.email.toLowerCase().includes(search) ||
        student.userAccess?.[0]?.group?.name.toLowerCase().includes(search)
      );
    });

    if (selectedGroup == 'SHOWALLGROUPS') {
      tempFilteredStudents = tempFilteredStudents;
    } else if (selectedGroup == 'SHOWALLNOGROUPS') {
      tempFilteredStudents = tempFilteredStudents.filter((student) => {
        return !student.userAccess?.[0]?.groupId && !student.admin
      });
    } else if (selectedGroup == 'USERISADMIN') {
      tempFilteredStudents = tempFilteredStudents.filter((student) => {
        return student.admin
      });
    } else {
      tempFilteredStudents = tempFilteredStudents.filter((student) => {
        return student.userAccess?.[0]?.groupId === selectedGroup
      });
    }
    setCurrentPage(1)

    setFilteredStudents(tempFilteredStudents);

  }, [students, searchQuery, selectedGroup])

  return (
    <>
      {/* 🔍 Zoekbalk */}
      <div className="flex flex-wrap gap-4 mb-6 items-center">
        <div className="relative">
          <input
            type="text"
            placeholder="Zoek..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // Reset naar pagina 1 bij zoeken
            }}
            className="pl-10 bg-white pr-4 py-2 border border-gray-200 shadow-md rounded-lg w-64"
          />
          <Icon name='search' size='22px' customClasses='translate-1/2 absolute top-0 left-0' />
        </div>
        <select 
          className='bg-white py-2 px-6 rounded-md border border-gray-200 shadow-md'
          onChange={(e) => {
            if (e.target.value === '') { setSelectedGroup(null); } 
            else { setSelectedGroup(e.target.value); }
          }}
        >
          <option
            className="bg-white"
            value={'SHOWALLGROUPS'}
          >All</option>
          <option
            className="bg-white"
            value={'SHOWALLNOGROUPS'}
          >Niet in een groep</option>
          <option
            className="bg-white"
            value={'USERISADMIN'}
          >Docent</option>
          <option
            className="bg-white"
            value={''}
          >------------------</option>
          {groups.map((group) => (
            <option
              className="bg-white"
              key={group.id}
              value={group.id}
            >{group.name}</option>
          ))}
        </select>
      </div>

      {/* 📋 Tabel */}
      <div className="bg-white rounded-lg shadow-md">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              {tableHeadings.map((heading) => (
                <th
                  key={heading}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentStudents.length > 0 ? (
              // currentStudents.map((student) => (
              currentStudents.map((student) => {
                const totalAvailableTasksForThisStudent = student.userAccess?.[0]?.group?.taskAccess?.length;
                // const totalCompletedTasksForThisStudent = student.userProgression?.progress ? JSON.parse(student.userProgression?.progress).length : 0;
                // const totalCompletedTasksForThisStudent = student.userProgression.map((progression) => JSON.parse(progression.progress).length).reduce((acc, curr) => acc + curr, 0);
                let totalCompletedTasksForThisStudent: string[] = [];
                for (const progression of student.userProgression) {
                  // totalCompletedTasksForThisStudent += JSON.parse(progress.progress).length;
                  const taskId = progression.taskId;
                  if (totalCompletedTasksForThisStudent.includes(taskId)) { continue; }
                  // totalCompletedTasksForThisStudent.push(taskId);
                  // if (progress.p)
                  const progress = JSON.parse(progression.progress);
                  if (progress.status == "completed") {
                    totalCompletedTasksForThisStudent.push(taskId);
                  }
                }

                return (
                  <tr key={student.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                      <div className="h-10 w-10 rounded-full bg-gray-200 overflow-hidden">
                        {student.avatar && !avatarFallback ? (
                          <img
                            src={student.avatar}
                            alt=""
                            className="h-full w-full object-cover"
                            onError={() => setAvatarFallback(true) }
                          />
                        ) : (
                          <div className='rounded-full h-full w-full bg-gray-200 flex items-center justify-center font-semibold text-lg'>{student.name?.[0]?.toUpperCase() + student.name?.[1]?.toUpperCase() || '?'}</div>
                        )}
                      </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                          <div className="text-sm text-gray-500">
                            {student.admin ? 'Docent' : student.userAccess?.[0]?.group?.name || 'Nog geen groep'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {totalAvailableTasksForThisStudent && !student.admin && (
                        <>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className="bg-blue-600 h-2.5 rounded-full"
                              style={{ width: `${Math.round((totalCompletedTasksForThisStudent.length/totalAvailableTasksForThisStudent)*100)}%` }}
                            ></div>
                          </div>
                          <div className="text-sm text-gray-500 mt-1">{Math.round((totalCompletedTasksForThisStudent.length/totalAvailableTasksForThisStudent)*100)}%</div>
                        </>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                      <button>
                        <i className="material-icons"
                          onClick={() => {
                            setDisplay(true)
                            setSelectedStudent(student.id)
                          }}                       
                        >edit</i>
                      </button>
                    </td>
                  </tr>
                );
              })
              
              // ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-6 text-gray-500">
                  Geen resultaten gevonden.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 📄 Paginering */}
      <div className="mt-6 flex justify-between items-center">
        <div className="text-sm text-gray-500">
          Toont {startIndex + 1} tot {Math.min(startIndex + ROWS_PER_PAGE, filteredStudents.length)} van {filteredStudents.length} resultaten
        </div>
        <nav className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 rounded-lg bg-white shadow-md hover:bg-gray-50 disabled:opacity-50"
          >
            Vorige
          </button>
          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index + 1}
              onClick={() => setCurrentPage(index + 1)}
              className={`px-3 py-1 rounded-lg ${
                currentPage === index + 1
                  ? 'bg-blue-500 text-white'
                  : 'bg-white shadow-md hover:bg-gray-50'
              }`}
            >
              {index + 1}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 rounded-lg bg-white shadow-md hover:bg-gray-50 disabled:opacity-50"
          >
            Volgende
          </button>
        </nav>
      </div>
      <StudentModal display={display} setDisplay={setDisplay} selectedStudent={selectedStudent} setRefreshTrigger2={setRefreshTrigger2} />
    </>
  );
}