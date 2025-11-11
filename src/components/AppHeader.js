import React, { useState, useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
  CContainer,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
  CNavLink,
  CNavItem,
  useColorModes,
  CFormSelect, // <--- เพิ่ม CFormSelect
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import '../scss/style.scss'
import {
  cilContrast,
  cilApplicationsSettings,
  cilMenu,
  cilMoon,
  cilSun,
  cilLanguage,
  cifGb,
  cifEs,
  cifPl,
  cifTh,
} from '@coreui/icons'

import {
  AppHeaderDropdown,
  AppHeaderDropdownMssg,
  AppHeaderDropdownNotif,
  AppHeaderDropdownTasks,
} from './header/index'

import { useBranch } from '../contexts/BranchContext'; // <--- นำเข้า useBranch hook
import { useLoading } from '../contexts/LoadingContext';


const AppHeader = () => {
  const headerRef = useRef()
  const { colorMode, setColorMode } = useColorModes('coreui-pro-react-admin-template-theme')
  const { i18n, t } = useTranslation()
  const dispatch = useDispatch()
  const asideShow = useSelector((state) => state.asideShow)
  const sidebarShow = useSelector((state) => state.sidebarShow)
  // ใช้ useBranch hook เพื่อเข้าถึง selectedBranch และ setSelectedBranch
  const [branchOptions, setBranchOptions] = useState([]);
  const { selectedBranch, setSelectedBranch } = useBranch(); // <--- เพิ่มบรรทัด
  const { isLoading } = useLoading();

  // กำหนด list ของสาขา (อาจจะมาจาก API หรือข้อมูลอื่น)
  // const branchList = [
  //   "ทุกสาขา",
  //   "สาขาปตท.สุขุมวิท",
  //   "สาขาบางจาก เพลินจิต",
  //   "สาขาเชลล์ สีลม",
  //   "สาขาเอสโซ่ พระราม9",
  //   "สาขาคาลเท็กซ์ เจริญกรุง",
  // ]

  // branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' }));

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

  }, [ApiBranch])


  useEffect(() => {
    document.addEventListener('scroll', () => {
      headerRef.current &&
        headerRef.current.classList.toggle('shadow-sm', document.documentElement.scrollTop > 0)
    })
  }, [])

  return (
    <CHeader position="sticky" className="mb-4 p-0" ref={headerRef}>
      <CContainer className="border-bottom" fluid>
        <div className="Container">
          <CHeaderToggler
            onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
            style={{ marginInlineStart: '-14px', flexShrink: 0 }}
          >
            <CIcon icon={cilMenu} size="lg" />
          </CHeaderToggler>
          <CHeaderNav className="HeaderNavMenu d-flex">
            <CNavItem>
              <CNavLink to="/dashboard" as={NavLink}>
                {t('dashboard')}
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink className="NavLink" as={NavLink} to='/custom-realtime'>{t('Realtime')} </CNavLink>
            </CNavItem>
            {/* เพิ่ม Dropdown สำหรับ Branch ที่นี่ */}
            <CNavItem>
              <CFormSelect
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="me-3" // ใช้ Bootstrap spacing utility
                aria-label={t('Select Branch')}
                style={{ width: '215px', marginLeft: '10px' }} // ปรับขนาดตามต้องการ
                disabled={isLoading}
              >
                <option value="" disabled={true}>Select Branch</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
            </CNavItem>
          </CHeaderNav >

          <CHeaderNav className="NavTheme d-flex justify-content-end">
            <AppHeaderDropdownNotif />
            {/* <CDropdown variant="nav-item" placement="bottom-end">
              <CDropdownToggle caret={false}>
                <CIcon icon={cilLanguage} size="lg" />
              </CDropdownToggle>
              <CDropdownMenu>
                <CDropdownItem
                  active={i18n.language === 'en'}
                  className="d-flex align-items-center"
                  as="button"
                  onClick={() => i18n.changeLanguage('en')}
                >
                  <CIcon className="me-2" icon={cifGb} size="lg" /> English
                </CDropdownItem>
                <CDropdownItem
                  active={i18n.language === 'th'}
                  className="d-flex align-items-center"
                  as="button"
                  onClick={() => i18n.changeLanguage('th')}
                >
                  <CIcon className="me-2" icon={cifTh} size="lg" /> ภาษาไทย
                </CDropdownItem>
                <CDropdownItem
                  active={i18n.language === 'es'}
                  className="d-flex align-items-center"
                  as="button"
                  onClick={() => i18n.changeLanguage('es')}
                >
                  <CIcon className="me-2" icon={cifEs} size="lg" /> Español
                </CDropdownItem>
                <CDropdownItem
                  active={i18n.language === 'pl'}
                  className="d-flex align-items-center"
                  as="button"
                  onClick={() => i18n.changeLanguage('pl')}
                >
                  <CIcon className="me-2" icon={cifPl} size="lg" /> Polski
                </CDropdownItem>
              </CDropdownMenu>
            </CDropdown> */}
            <CDropdown variant="nav-item" placement="bottom-end">
              <CDropdownToggle caret={false}>
                {colorMode === 'dark' ? (
                  <CIcon icon={cilMoon} size="lg" />
                ) : colorMode === 'auto' ? (
                  <CIcon icon={cilContrast} size="lg" />
                ) : (
                  <CIcon icon={cilSun} size="lg" />
                )}
              </CDropdownToggle>
              <CDropdownMenu>
                <CDropdownItem
                  active={colorMode === 'light'}
                  className="d-flex align-items-center"
                  as="button"
                  type="button"
                  onClick={() => {
                    setColorMode('light')
                    window.location.reload()
                  }}
                >
                  <CIcon className="me-2" icon={cilSun} size="lg" /> {t('light')}
                </CDropdownItem>
                <CDropdownItem
                  active={colorMode === 'dark'}
                  className="d-flex align-items-center"
                  as="button"
                  type="button"
                  onClick={() => {
                    setColorMode('dark')
                    window.location.reload()
                  }}
                >
                  <CIcon className="me-2" icon={cilMoon} size="lg" /> {t('dark')}
                </CDropdownItem>
                <CDropdownItem
                  active={colorMode === 'auto'}
                  className="d-flex align-items-center"
                  as="button"
                  type="button"
                  onClick={() => {
                    setColorMode('auto')
                    window.location.reload()
                  }}
                >
                  <CIcon className="me-2" icon={cilContrast} size="lg" /> Auto
                </CDropdownItem>
              </CDropdownMenu>
            </CDropdown>
            <li className="nav-item py-1">
              <div className="vr h-100 mx-2 text-body text-opacity-75"></div>
            </li>
            <AppHeaderDropdown />
          </CHeaderNav>
        </div>
      </CContainer>
    </CHeader>
  )
}

export default AppHeader
