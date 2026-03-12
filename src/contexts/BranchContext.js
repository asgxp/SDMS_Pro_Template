import { createContext, useState, useContext, useEffect } from 'react';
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
