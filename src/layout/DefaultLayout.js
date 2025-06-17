import React from 'react'
import { AppAside, AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'
import { BranchProvider } from '../contexts/BranchContext'; 

const DefaultLayout = () => {

  return (
    <BranchProvider> 
      <>
        <AppSidebar />
        <div className="wrapper d-flex flex-column min-vh-100">
          <AppHeader />
          <div className="body flex-grow-1">
            <AppContent />
          </div>
          <AppFooter />
        </div>
        <AppAside />
      </>
    </BranchProvider>  
  )
}

export default DefaultLayout
