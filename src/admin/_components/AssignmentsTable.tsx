import { useEffect, useState } from 'react';
import TaskModal from './TaskModal';
import Icon from 'src/_components/icon';
interface Props {
  assignments: {
    id: string;
    name: string;
    description: string;
    groups: string[];
    groupCode: string[];
    createdAt: string;
  }[];
  groups: {
    id: string;
    name: string;
    groupCode: string;
  }[];
}

const ROWS_PER_PAGE = 6;

export default function AssignmentsTable({ assignments, groups }: Props) {
  const [display, setDisplay] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignment, setSelectedAssignment] = useState<string>('');

  const tableHeadings = ['Opdracht', 'Beschrijving', 'Aangemaakt op', 'Acties'];

  // 🔍 Filter assignments
  const [filteredAssignments, setFilteredAssignments] = useState(assignments);
  const totalPages = Math.ceil(filteredAssignments.length / ROWS_PER_PAGE);
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const currentAssignments = filteredAssignments.slice(startIndex, startIndex + ROWS_PER_PAGE);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  useEffect(() => {
    let tempFilteredStudents = assignments.filter((assignment) => {
      const search = searchQuery.toLowerCase();
      return (
        assignment.name.toLowerCase().includes(search) ||
        assignment.description.toLowerCase().includes(search)
      );
    });

    if (selectedGroup) {
      console.log(tempFilteredStudents)
      tempFilteredStudents = tempFilteredStudents.filter((assignment) => {
        const match = assignment.groups.some((group) => {
          console.log(group);
          const isMatch = group === selectedGroup;
          console.log(isMatch ? 'true' : 'false');
          return isMatch;
        });
      
        return match;
      });
    }

    setFilteredAssignments(tempFilteredStudents);

  }, [assignments, searchQuery, selectedGroup])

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
              setCurrentPage(1);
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
            value={''}
          >Alle groepen</option>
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
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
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
            {currentAssignments.length > 0 ? (
              currentAssignments.map((assignment) => (
                <tr key={assignment.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{assignment.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.description}</td>
                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{assignment.groupId}</td> */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(assignment.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500 cursor-pointer">
                    <button>
                      <i className="material-icons"
                         onClick={() => {
                          setDisplay(true);
                          setSelectedAssignment(assignment.id);
                         }}                       
                      >edit</i>
                    </button>
                  </td>
                </tr>
              ))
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
          Toont {startIndex + 1} tot{' '}
          {Math.min(startIndex + ROWS_PER_PAGE, filteredAssignments.length)} van{' '}
          {filteredAssignments.length} resultaten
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
      <TaskModal display={display} setDisplay={setDisplay} selectedAssignment={selectedAssignment} />
    </>
  );
}