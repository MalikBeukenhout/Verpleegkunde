import { Dispatch, useEffect, useState } from "react";

interface Props {
  groupMenuOpen: boolean;
  setGroupMenuOpen: Dispatch<boolean>;
  groups: { id: string, name: string, checked?: boolean }[];
  setGroups: Dispatch<{ id: string, name: string, checked?: boolean }[]>;
}

export default function GroupMenu({ groupMenuOpen, setGroupMenuOpen, groups, setGroups }: Props) {

  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    if (groupMenuOpen) {
      setTimeout(() => {
        setAnimateIn(true);
      }, 10);
    } else {
      setAnimateIn(false);
    }
  })
  
  const updateCheckbox = (i: number) => {
    const tempGroups = [...groups];
    tempGroups[i].checked = tempGroups[i].checked ? false : true;
    setGroups(tempGroups);
  }

  // const [groups, setGroups] = useState<{ id: string, name: string }[]>([]);
  if (!groupMenuOpen) { return null }

  return (
    <div 
      className={`
        absolute w-full h-full top-0 left-0 bg-black/70 z-50 flex items-center justify-center
        transition-all duration-200 ease-in-out
        transform
        ${animateIn? 'opacity-100' : 'opacity-0'}
      `}
      onClick={() => { setGroupMenuOpen(false) }}
    >
      <div 
        className={`
          bg-white p-4 rounded-lg flex flex-col gap-4
          transition-all duration-200 ease-in-out
          transform
          ${animateIn ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-80 translate-y-10'}
        `}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {groups.map((g, i) => (
          <div
            key={g.id}
            onClick={() => updateCheckbox(i)}
            className="flex gap-2 items-center cursor-pointer justify-center p-2 border-2 border-gray-200 rounded-md"
          >
            {/* {g.name} */}
            <h1>{g.name}</h1>
            <input 
              checked={!!g.checked}
              // onChange={() => updateCheckbox(i)}
              readOnly
              className="w-4 h-4 ml-auto cursor-pointer"
              type="checkbox"
            ></input>
          </div>
        ))}
        <button 
          className={`rounded-md text-white p-2 font-semibold px-12 cursor-pointer bg-blue-500`}
          onClick={() => { setGroupMenuOpen(false) }}
        >
          Sluit menu
        </button>
      </div>
    </div>
  );
}