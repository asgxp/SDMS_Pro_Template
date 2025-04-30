import React from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  CAvatar,
  CDropdown,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react-pro'
import {
  cilUser,
  cilAccountLogout,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'

import BlueProfile from './../../assets/images/avatars/BlueProfile.png'

const AppHeaderDropdown = () => {
  const { t } = useTranslation()
  const navigate = useNavigate() // ใช้ navigate เพื่อเปลี่ยนหน้า
  const dispatch = useDispatch() // ใช้ dispatch เพื่อล้าง state authentication
  

  const handleLogout = () => {
  // Clear the token from localStorage
  localStorage.removeItem('token')  
  dispatch({ type: 'LOGOUT' })  
  navigate('/login')
  }

  const handleProfile = () => {
    navigate('/custom-profile')
  }
  

  return (
    <CDropdown variant="nav-item" alignment="end">
      <CDropdownToggle className="py-0" caret={false}>
        <CAvatar src={BlueProfile} size="md" />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0">
        <CDropdownHeader className="bg-body-secondary text-body-secondary fw-semibold rounded-top mb-2">
          {t('account')}
        </CDropdownHeader>
        <CDropdownItem onClick={handleProfile}>
          <CIcon icon={cilUser} className="me-2" />
          {t('profile')}
        </CDropdownItem>
        <CDropdownItem onClick={handleLogout}>
          <CIcon icon={cilAccountLogout} className="me-2" />
          {t('logout')}
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdown
