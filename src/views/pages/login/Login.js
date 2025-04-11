import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../../../../src/assets/images/RedSDMS.png'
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
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser } from '@coreui/icons'
import '../../../scss/style.scss'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const navigate = useNavigate()

  // Dummy credential for demonstration (replace with actual authentication logic)
  const validUsername = '1'
  const validPassword = '1'

  const data = {
    "Name": "Admin",
    "Branch_Code": "ALL",
    "Dep_Code": "ALL",
    "LEVEL": {
        "Name": "Admin",
        "Setting_System": "R-E-",
        "MA_LEVEL": "RWED",
        "MA_USER": "RWED",
        "VIPM_Branch": "RWED",
        "VIPM_Department": "RWED",
        "VIPM_Employee": "RWED",
        "VIPM_TruckType": "RWED",
        "VIPM_Truck": "RWED",
        "VIPM_TruckTail": "RWED",
        "VIPM_Route": "RWED",
        "VIPM_Supplier": "RWED",
        "VIPS_PTS": "RWED",
        "VIPS_FuelGradeType": "RWED",
        "VIPS_FuelGrade": "RWED",
        "VIPS_Tank": "RWED",
        "VIPS_Dispenser": "RWED",
        "VIPS_Nozzle": "RWED",
        "VIPT_UnitPrice": "RW--",
        "VIPT_Probe": "R---",
        "VIPT_AdjustOil": "RW--",
        "VIPT_ReceivingOil": "RWED",
        "VIPT_JobAssignment": "RWED",
        "VIPT_JobFueling": "RWE-",
        "VIPT_JobFueling_Miles": 1,
        "VIPT_JobFueling_Cancel": 1,
        "VIPT_LOG": "R---"
    }
}

  /*useEffect(() => {
    document.documentElement.setAttribute('data-coreui-theme', localStorage.getItem('theme') || 'light');
  }, []);*/

  // Handle login logic
  const handleLogin = () => {
  
    // Case login by admin
    if (username === validUsername && password === validPassword) {
      alert('Admin Login Successful')

      // Generate token (you can replace this with a real token, like JWT)
      
      localStorage.setItem('token', JSON.stringify(data)) // Store token in localStorage
      //console.log('Retrieved Token:', token);

      navigate('/dashboard') // Navigate to the dashboard after login
      return
    } else {
      setError('Invalid username or password')
    }
  }

  // Handle the form submission
  const handleSubmit = (e) => {
    e.preventDefault()
    handleLogin()
  }

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (token) {
      navigate('/dashboard')
    } else {
      setCheckingAuth(false) // เสร็จสิ้นการตรวจสอบ แสดงหน้า Login ได้
    }
  
    // ป้องกันการย้อนกลับไปหน้า login
    window.history.pushState(null, '', window.location.href)
    window.onpopstate = () => {
      window.history.pushState(null, '', window.location.href)
    }
  }, [navigate])

  if (checkingAuth) {
    return null //หรือแสดง loading spinner
  }

  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
      <CContainer fluid>
        <CRow className="justify-content-center">
          <CCol md={4} sm={6} xs={12} style={{ paddingLeft: '5px', paddingRight: '5px' }}>
            <CCardGroup>
              <CCard className="p-4 pt-20" style={{ maxWidth: '360px', margin: '0 auto' }}>
                <img
                  className="logo"
                  src={logo}
                  alt="Logo"
                  style={{
                    maxWidth: '45%',
                    height: 'auto',
                    objectFit: 'contain',
                    marginTop: '10px',
                    marginBottom: '0',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    margin: '0 auto',
                  }}
                />
                <CCardBody style={{ padding: '7px' }}>
                  <CForm onSubmit={handleSubmit}>
                    <p
                      className="text-body-secondary d-flex justify-content-center mb-4 "
                      style={{ fontSize: '14px', marginTop: '0px' }}
                    >
                      Please, enter your name and password
                    </p>
                    <CInputGroup className="mb-4">
                      <CInputGroupText style={{ borderRadius: '2px' }}>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        placeholder="Username"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{ height: '50px', fontSize: '14px', borderRadius: '2px' }}
                      />
                    </CInputGroup>
                    <CInputGroup className="mb-4">
                      <CInputGroupText style={{ borderRadius: '2px' }}>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        placeholder="Password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ height: '50px', fontSize: '14px', borderRadius: '2px' }}
                      />
                    </CInputGroup>
                    {error && <p className="text-danger">{error}</p>}
                    <CRow>
                      <CCol xs={12} className="d-flex justify-content-center" style={{ height: '50px' }}>
                        <CButton
                          className="px-4 w-100 h-100"
                          type="submit"
                          style={{
                            height: '50px',
                            fontSize: '15px',
                            borderRadius: '3px',
                            backgroundColor: '#007bff',
                            color: 'white',
                          }}
                        >
                          LOG IN
                        </CButton>
                      </CCol>
                    </CRow>
                  </CForm>
                </CCardBody>
              </CCard>
            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Login
