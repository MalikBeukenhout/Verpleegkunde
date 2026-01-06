import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import Icon from 'src/_components/icon';
import notify from 'src/_components/notify';
import { apiRequest, apiRequestReponse } from 'src/_functions/serverRequest';

const ROWS_PER_PAGE = 6;

interface Props {
  setRefreshTrigger2: Dispatch<SetStateAction<number>>;
  groups: {
    id: string;
    name: string;
    groupCode: string;
  }[]
}

export default function GroupRequests({ setRefreshTrigger2, groups }: Props) {
  const [requests, setRequests] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: 'fetchGroupRequests' }) as apiRequestReponse;
      if (response.result) {
        setRequests(response.result);
      }
    })();
  }, []);

  const handleAccept = async (request: any) => {
    const response = await apiRequest({
      name: 'handleGroupRequest',
      data: request,
    }) as apiRequestReponse;

    if (response.result) {
      setRequests((prev) => prev.filter((r) => r.id !== request.id));
      if (response.status == "success") {
        setRefreshTrigger2(prev => prev + 1);
        notify.success("Succesvol geaccepteerd")
      } else {
        notify.error("Er is iets fout gegaan")
      }
    }
  };

  // 🔍 Filter the requests
  const [filteredRequests, setFilteredRequests] = useState(requests);
  const totalPages = Math.ceil(filteredRequests.length / ROWS_PER_PAGE);
  const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  const currentRequests = filteredRequests.slice(startIndex, startIndex + ROWS_PER_PAGE);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  useEffect(() => {
    let tempFilteredRequests = requests.filter((request) => {
      const search = searchQuery.toLowerCase();
      return (
        request.user?.name?.toLowerCase().includes(search) ||
        request.user?.email?.toLowerCase().includes(search) ||
        request.group?.name?.toLowerCase().includes(search)
      );
    });

    if (selectedGroup) {
      tempFilteredRequests = tempFilteredRequests.filter((request) => {
        return request?.groupId === selectedGroup
      });
    }

    setFilteredRequests(tempFilteredRequests);

  }, [requests, searchQuery, selectedGroup])

  // const filteredRequests = requests.filter((request) => {
  //   const search = searchQuery.toLowerCase();
  //   return (
  //     request.user?.name?.toLowerCase().includes(search) ||
  //     request.user?.email?.toLowerCase().includes(search) ||
  //     request.group?.name?.toLowerCase().includes(search)
  //   );
  // });

  // // 🧮 Pagination
  // const totalPages = Math.ceil(filteredRequests.length / ROWS_PER_PAGE);
  // const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
  // const currentRequests = filteredRequests.slice(startIndex, startIndex + ROWS_PER_PAGE);

  return (
    <div className=" mx-auto">
      {/* 🔍 Searchbar */}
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

      {/* 📋 Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Group
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentRequests.length > 0 ? (
              currentRequests.map((request) => (
                <tr key={request.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.user?.name || '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.user?.email || '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.group?.name || '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => handleAccept(request)}
                      className="bg-blue-600 text-white px-4 py-1.5 rounded-md text-sm hover:bg-blue-700 transition"
                    >
                      Accept
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="text-center text-gray-500 py-6">
                  Geen resultaten gevonden.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 📄 Pagination */}
      <div className="mt-6 flex justify-between items-center">
        <div className="text-sm text-gray-500">
          Toont {startIndex + 1} tot {Math.min(startIndex + ROWS_PER_PAGE, filteredRequests.length)} van {filteredRequests.length} resultaten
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
    </div>
  );
}
