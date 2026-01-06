import { Dispatch, SetStateAction, useState } from 'react';
import GroupModal from './GroupModal';
import GroupCreateModal from './GroupCreateModal';

const ROWS_PER_PAGE = 6;

const tableHeadings = ['Groep', 'Groepcode', 'Acties'];

interface Props {
  groups: {
    id: string;
    name: string;
    groupCode: string;
  }[];
  setRefreshTrigger: Dispatch<SetStateAction<number>>
}

export default function GroupTable({ groups, setRefreshTrigger }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [display, setDisplay] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredGroups = groups.filter((group) => {
    const search = searchQuery.toLowerCase();
    return (
      group.name.toLowerCase().includes(search) ||
      group.groupCode.toLowerCase().includes(search)
    );
  });

  const totalPages = Math.ceil(filteredGroups.length / ROWS_PER_PAGE);
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const currentGroups = filteredGroups.slice(startIndex, startIndex + ROWS_PER_PAGE);

  return (
    <>
      {/* 🔍 Zoekbalk */}
      <div className="flex flex-wrap gap-4 mb-6 items-center justify-between w-full">
        {/* Left: Search input */}
        <div className="relative">
          <input
            type="text"
            placeholder="Zoek groep..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-10 bg-white pr-4 py-2 border border-gray-200 shadow-md rounded-lg w-64"
          />
          <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
        </div>

      {/* Right: Green Create button */}
      <button
        onClick={() => setShowCreateModal(true)}
        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow-md font-semibold"
      >
        Groep aanmaken
      </button>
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
            {currentGroups.length > 0 ? (
              currentGroups.map((group) => (
                <tr key={group.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {group.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {group.groupCode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">
                    <button onClick={() => {
                      setSelectedGroup(group.id);
                      setDisplay(true);
                      console.log('sdsdsds')
                    }}>
                      <i className="material-icons">edit</i>
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="text-center py-6 text-gray-500">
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
          Toont {startIndex + 1} tot {Math.min(startIndex + ROWS_PER_PAGE, filteredGroups.length)} van {filteredGroups.length} resultaten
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

      {/* 📝 Groep Modal */}
      <GroupCreateModal display={showCreateModal} setRefreshTrigger={setRefreshTrigger} setDisplay={setShowCreateModal} />

      <GroupModal display={display} setDisplay={setDisplay} selectedGroup={selectedGroup} />
    </>
  );
}
