import { useEffect, useState } from 'react';
import { useTemplate } from 'src/_components/templateProvider';
import { apiRequest, apiRequestReponse } from 'src/_functions/serverRequest';
import StudentTable from './_components/StudentTable';
import AssignmentsTable from './_components/AssignmentsTable';
import GroupRequests from './_components/groupRequests';
import GroupTable from './_components/GroupTable';

export default function Home() {
  const { setTemplate } = useTemplate();
  const [activeTab, setActiveTab] = useState('students');
  const [groups, setGroups] = useState<{
    id: string;
    name: string;
    groupCode: string;
    // description: string;
    // groups: string[];
    // groupCode: string[];
  }[]>([]);

  const [refreshTrigger, setRefreshTrigger] = useState<number>(0)
  const [refreshTrigger2, setRefreshTrigger2] = useState<number>(0)

  const [requests, setRequests] = useState<{
    id: string;
    userId: string;
    groupId: string;
    createdAt: string;
    updatedAt: string;
  }[]>([]);

  const [assignments, setAssignments] = useState<{
    id: string;
    name: string;
    description: string;
    groups: string[];
    groupCode: string[];
    // groupId: string;
    createdAt: string;
    // updatedAt: string;
  }[]>([]);

  const [students, setStudents] = useState<{
    admin: boolean;
    avatar: string;
    createdAt: string;
    email: string;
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
  }[]>([]);



  useEffect(() => {
    setTemplate('teacher');
  }, [setTemplate]);

  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: 'fetchStudents' }) as apiRequestReponse;
      if (response.result) {
        setStudents(response.result);
      }
    })();
  }, [refreshTrigger2]);

  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: 'fetchAssignments'}) as apiRequestReponse;
      if (response.result) {
        console.log('wjowjjwojwj')
        console.log(response.result)
        setAssignments(response.result)
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: 'fetchGroupRequests'}) as apiRequestReponse;
      if (response.result) {
        setRequests(response.result)
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const response = await apiRequest({ name: 'fetchGroups'}) as apiRequestReponse;
      if (response.result) {
        setGroups(response.result)
      }
    })();
  }, [refreshTrigger]);

  return (
    <div className='bg-blue-50 h-full w-full'>
  
      {/* Hoofdcontent */}
      <div className="container mx-auto px-6 py-8 h-full overflow-hidden">
        {/* Statistieken Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              icon: 'home',
              label: 'Totaal Studenten',
              value: students.length,
            },
            {
              icon: 'task',
              label: 'Actieve Opdrachten',
              value: assignments.length,
            },
            {
              icon: 'schedule',
              label: 'Afwachtende verzoeken',
              value: requests.length,
            },
            {
              icon: 'group',
              label: 'Actieve groepen',
              value: groups.length,
            },
          ].map(({ icon, label, value }) => (
            <div key={label} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500">{label}</p>
                  <p className="text-2xl font-bold text-gray-800">{value}</p>
                </div>

                <span
                  className="material-icons text-black text-4xl"
                  style={{ lineHeight: '2', fontSize: '30px'}}
                >
                  {icon}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Beheer Tabs */}
        <div className="mb-8 border-b border-gray-200">
          <nav className="flex -mb-px">
            {[
              { id: 'students', label: 'Studenten' },
              { id: 'assignments', label: 'Opdrachten' },
              { id: 'requests', label: `Verzoeken (${requests.length})` },
              { id: 'groups', label: 'Groep' },

            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 border-b-2 font-medium ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>    
        {activeTab === 'students' && <StudentTable students={students} setRefreshTrigger2={setRefreshTrigger2} groups={groups} />}

        {activeTab === 'assignments' && <AssignmentsTable assignments={assignments} groups={groups} />}

        {activeTab === 'requests' && <GroupRequests setRefreshTrigger2={setRefreshTrigger2} groups={groups} /> }

        {activeTab === 'groups' && <GroupTable groups={groups} setRefreshTrigger={setRefreshTrigger}/>}
      </div>
    </div>
  );
}