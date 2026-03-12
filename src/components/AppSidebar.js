import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import RedLogo from '../assets/images/RedSDMS.png'
import CIcon from '@coreui/icons-react'
import { Translation } from 'react-i18next'

import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarHeader,
  CSidebarFooter,
  CSidebarToggler,
} from '@coreui/react-pro'

import { CNavItem } from '@coreui/react-pro'

import { AppSidebarNav } from './AppSidebarNav'

// sidebar nav config
import navigation from '../_nav'
import { cilExternalLink, cilLibrary } from '@coreui/icons'

const AppSidebar = () => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  return (
    <CSidebar
      className="border-end"
      colorScheme="light"
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => {
        dispatch({ type: 'set', sidebarShow: visible })
      }}
    >
      <CSidebarHeader style={{ marginLeft: '1rem', paddingBottom: '0' }}>
        <CSidebarBrand href="https://asgexperience.co.th/" target="_blank" rel="noopener noreferrer">
          <img className="sidebar-brand-full " src={RedLogo} alt="Logo" height={70} />
        </CSidebarBrand>
        <CCloseButton
          className="d-lg-none"
          dark
          onClick={() => dispatch({ type: 'set', sidebarShow: false })}
        />
      </CSidebarHeader>
      <AppSidebarNav items={navigation} />
      <CSidebarFooter className="border-top d-flex flex-column align-items-start py-3">
        <CNavItem
          href={`/files/${encodeURIComponent('คู่มือการใช้งาน-ASG_SDMS_V02.pdf')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-decoration-none d-flex align-items-center"
          style={{ fontSize: '1.0rem' }}
        >
          <CIcon icon={cilExternalLink} className="me-2 ms-3" style={{ width: '1.2rem', height: '1.2rem' }} />
          <Translation>{(t) => t('User Manual')}</Translation>
        </CNavItem>

      </CSidebarFooter>
    </CSidebar>
  )
}

export default React.memo(AppSidebar)
