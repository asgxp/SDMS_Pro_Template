import React from 'react'
import { CFooter } from '@coreui/react-pro'

const AppFooter = () => {
  return (
    <CFooter className="px-4">
      <div>
        <span className="ms-1">Smart Dispensing Management System &copy; 2025 </span>
      </div>
      <div className="ms-auto">

        <a
          href="https://asgexperience.co.th/"
          target="_blank"
          rel="noopener noreferrer"
        >
          ASG Experience Company Limited(THAILAND)
        </a>
      </div>
    </CFooter>
  )
}

export default React.memo(AppFooter)
