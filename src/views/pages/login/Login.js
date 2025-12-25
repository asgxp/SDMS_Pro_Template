import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { CSpinner, useColorModes } from '@coreui/react-pro'
import axiosInstance from '../../../utils/axiosInstance'
import { useNavigate } from 'react-router-dom'
import logo from '../../../../src/assets/images/RedSDMS.png'
// import background from '../../../../src/assets/images/SDMS 1.jpg'
import background from '../../../../src/assets/images/SDMSbandNew.png'
import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CHeaderNav,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser, cilLanguage, cifGb, cifTh } from '@coreui/icons'
import '../../../scss/style.scss'
import usersData from '../../custom-level/_data.js'
import { useTranslation } from 'react-i18next'
// import { backgroundClip } from 'html2canvas/dist/types/css/property-descriptors/background-clip.js'

const Login = () => {
  const { i18n, t } = useTranslation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const dispatch = useDispatch()
  const navigate = useNavigate()


  const { colorMode, setColorMode } = useColorModes('coreui-pro-react-admin-template-theme-default')

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }
    console.log("Username: ", username);

    try {
      // API login
      const data = { Username: username, Password: password };
      const response = await axiosInstance.post('/api/login', data, {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
      });
      // console.log("DayStart", response.data.data.DayStart);
      // console.log("DayEnd", response.data.data.DayEnd);
      if (response.data?.data?.token?.accessToken) {
        const accessToken = response.data.data.token.accessToken
        const dayStart = response.data.data.DayStart
        const dayEnd = response.data.data.DayEnd
        // localStorage.setItem('token', JSON.stringify(response.data.data));
        // localStorage.setItem('auth_token', response.data.data.token.accessToken);
        // localStorage.removeItem('logout');
        dispatch({
          type: 'login',
          username: username,
          token: accessToken,
          dayStart: dayStart,
          dayEnd: dayEnd,
        })

        localStorage.setItem('token', JSON.stringify(response.data.data))
        localStorage.removeItem('logout')
        navigate('/dashboard');
        return;
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      const statusCode =
        error.response?.status || error.response?.data?.Error?.statusCode;

      if (statusCode === 402) {
        // ถ้าเป็น Cloud expired ให้ขึ้นข้อความเฉพาะ
        const message = error.response?.data?.Error?.message || "Cloud expired";
        setError(message);
        return;
      }
      const apiMessage =
        error.response?.data?.Error?.message ||
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Login failed";
      setError(apiMessage);
      // ไม่ return เพราะยังสามารถลอง local usersData ได้
    }

    // Local usersData login (fallback)
    const foundUser = usersData.find(u => u.CODE === username && u.PASSWORD === password);
    if (foundUser) {
      const userData = {
        Name: foundUser.NAME,
        LEVEL: {
          Name: foundUser.NAME,
          Setting_System: foundUser.SYSTEM,
          MA_LEVEL: foundUser.LEVEL,
          MA_USER: foundUser.USER,
          VIPM_Branch: foundUser.BRANCH,
          VIPM_Department: foundUser.DEPARTMENT,
          VIPM_Employee: foundUser.EMPLOYEE,
          VIPM_TruckType: foundUser.TRUCKTYPE,
          VIPM_Truck: foundUser.TRUCK,
          VIPM_TruckTail: foundUser.TRUCKTAIL,
          VIPM_Route: foundUser.ROUTE,
          VIPM_Supplier: foundUser.SUPPLIER,
          VIPS_PTS: foundUser.ASGCTL,
          VIPS_FuelGradeType: foundUser.FUELTYPE,
          VIPS_FuelGrade: foundUser.FUEL,
          VIPS_Tank: foundUser.TANK,
          VIPS_Dispenser: foundUser.DISPENSER,
          VIPS_Nozzle: foundUser.NOZZLE,
          VIPT_UnitPrice: foundUser.PRICE,
          VIPT_Probe: foundUser.FUELLEVEL,
          VIPT_AdjustOil: foundUser.STOCKADJUST,
          VIPT_ReceivingOil: foundUser.FUELLOAD,
          VIPT_JobAssignment: foundUser.JOBASSIGN,
          VIPT_JobFueling: foundUser.CONSUMPTION,
        },
      };
      localStorage.setItem('token', JSON.stringify(userData));
      navigate('/dashboard');
      return;
    }

    // ถ้าไม่ผ่านทั้งสองวิธี
    setError('Invalid username or password');
  };


  const handleSubmit = (e) => {
    e.preventDefault()
    handleLogin()
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      navigate('/dashboard')
    } else {
      setCheckingAuth(false)
    }

    setColorMode('light')

    // ป้องกันการย้อนกลับไปหน้า login
    window.history.pushState(null, '', window.location.href)
    window.onpopstate = () => {
      window.history.pushState(null, '', window.location.href)
    }
  }, [navigate])

  if (checkingAuth) {
    return null
  }


  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-0 m-0 bg-white">
      <div
        style={{
          position: 'fixed',
          top: '16px',
          right: '16px',
          zIndex: 1050,
        }}
      >
        <CDropdown placement="bottom-end">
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
          </CDropdownMenu>
        </CDropdown>
      </div>

      <CContainer fluid className="p-0 m-0 h-100">
        <CRow className="justify-content-end align-items-center h-100 m-0">
          {/* 🔹 ฝั่งซ้าย - รูปเต็มจอ */}
          <CCol
            md={6}
            className="d-none d-md-block p-0 bg-dark"
            style={{ height: '100vh' }}
          >

            <CCardGroup className="w-100 d-flex justify-content-end align-items-center" style={{ height: '100vh' }}>
              <div className="d-flex flex-column align-items-end me-4">
                <h1 className="text-end text-white ">{t('Smart')}</h1>
                <p className="text-end text-white mb-5 text-uppercase" style={{ fontSize: '18px' }}>
                  {t('FUEL MANAGEMENT MADE SIMPLE - ACCESS AND CONTROL YOUR DISPENSING')}<br />
                  {t('AND TANKS FROM THE CLOUD.')}
                </p>
                <p className="text-end text-white" style={{ fontSize: '16px' }}>
                  © 2025 ASG Experience Company Limited
                </p>
              </div>
            </CCardGroup>
          </CCol>
          <CCol
            md={6}
            sm={6}
            xs={12}
            className="p-0 d-flex align-items-center justify-content-center"
            style={{ height: '100vh' }}
          >
            <CCardGroup className="w-100" style={{ maxWidth: '450px' }}>

              <img
                className="logo"
                src={logo}
                alt="Logo"
                style={{
                  maxWidth: '50%',
                  height: 'auto',
                  objectFit: 'contain',
                  margin: '0 auto 40px auto',
                  display: 'block',
                }}
              />
              <CCardBody style={{ padding: '7px' }}>
                <CForm onSubmit={handleSubmit}>
                  <h1 className="text-body-secondary text-center mb-4" style={{ fontSize: '22px' }}>
                    {t('Welcome to')} SDMS
                  </h1>
                  <CInputGroup className="mb-4" >
                    <CInputGroupText style={{ borderRadius: '2px' }}>
                      <CIcon icon={cilUser} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder={t("Username")}
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      style={{ height: '60px', fontSize: '18px', borderRadius: '2px' }}
                    />
                  </CInputGroup>

                  <CInputGroup className="mb-5" >
                    <CInputGroupText style={{ borderRadius: '2px' }}>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type="password"
                      placeholder={t("Password")}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ height: '60px', fontSize: '18px', borderRadius: '2px' }}
                    />
                  </CInputGroup>

                  {error && <p className="text-danger">{error}</p>}
                  <CButton
                    type="submit"
                    className="w-100"
                    style={{
                      height: '60px',
                      fontSize: '18px',
                      borderRadius: '3px',
                      backgroundColor: '#007bff',
                      color: 'white',
                      //marginTop: '0px',
                    }}
                  >
                    {t('LOG IN')}
                  </CButton>
                </CForm>
              </CCardBody>

            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Login
