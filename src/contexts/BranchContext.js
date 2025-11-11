// // src/contexts/BranchContext.js
// import React, { createContext, useState, useContext } from 'react';

// // 1. สร้าง Context
// const BranchContext = createContext();

// // 2. สร้าง Provider Component
// export const BranchProvider = ({ children }) => {
//   const [selectedBranch, setSelectedBranch] = useState('ALL'); // กำหนดค่าเริ่มต้น

//   return (
//     <BranchContext.Provider value={{ selectedBranch, setSelectedBranch }}>
//       {children}
//     </BranchContext.Provider>
//   );
// };

// // 3. สร้าง Custom Hook สำหรับใช้งานง่ายๆ (Optional แต่แนะนำ)
// export const useBranch = () => {
//   const context = useContext(BranchContext);
//   if (!context) {
//     throw new Error('useBranch must be used within a BranchProvider');
//   }
//   return context;
// };
// contexts/BranchContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useSelector } from 'react-redux';

const BranchContext = createContext();

export const BranchProvider = ({ children }) => {
  const ApiBranch = useSelector((state) => state.ApiBranch);

  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [branchOptions, setBranchOptions] = useState([]);

  useEffect(() => {
    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch]);
  }, [ApiBranch]);

  return (
    <BranchContext.Provider value={{ selectedBranch, setSelectedBranch, branchOptions }}>
      {children}
    </BranchContext.Provider>
  );
};

export const useBranch = () => {
  const context = useContext(BranchContext);
  if (!context) throw new Error('useBranch must be used within a BranchProvider');
  return context;
};
