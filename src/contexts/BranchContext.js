// src/contexts/BranchContext.js
import React, { createContext, useState, useContext } from 'react';

// 1. สร้าง Context
const BranchContext = createContext();

// 2. สร้าง Provider Component
export const BranchProvider = ({ children }) => {
  const [selectedBranch, setSelectedBranch] = useState('ทุกสาขา'); // กำหนดค่าเริ่มต้น

  return (
    <BranchContext.Provider value={{ selectedBranch, setSelectedBranch }}>
      {children}
    </BranchContext.Provider>
  );
};

// 3. สร้าง Custom Hook สำหรับใช้งานง่ายๆ (Optional แต่แนะนำ)
export const useBranch = () => {
  const context = useContext(BranchContext);
  if (!context) {
    throw new Error('useBranch must be used within a BranchProvider');
  }
  return context;
};