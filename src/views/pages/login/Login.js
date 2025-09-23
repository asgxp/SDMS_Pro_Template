import React, { useEffect, useState } from 'react'
import axiosInstance from '../../../utils/axiosInstance'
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
import usersData from '../../custom-level/_data.js'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const navigate = useNavigate()

  // Dummy credential for demonstration (replace with actual authentication logic)
  const handleLogin = () => {

    let data = JSON.stringify({
      "Username": "Admin",
      "Password": "112233"
    });

    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: '/api/login',
      headers: {
        'Content-Type': 'application/json',
      },
      data: data,
      withCredentials: true
    };

    axiosInstance.request(config)
      .then((response) => {
        console.log(response);
        console.log(response.data.data.ID);
        localStorage.setItem('token', JSON.stringify(response.data.data))
        localStorage.setItem('auth_token', JSON.stringify(response.data.data.token.accessToken))
        localStorage.removeItem('logout') //ต้องมีบรรทัดนี้ เพื่อ logout ก่อน login
        navigate('/dashboard')
        return
      })
      .catch((error) => {
        console.log(error);
        setError(error.response.data.Error.message)
      });



    //   const validUsername = 'admin'
    //   const validPassword = '112233'


    // // Case login by admin

    // if (username === validUsername && password === validPassword) {
    //   alert('Admin Login Successful')

    //   const adminData = {
    //     Name: 'Admin',
    //     //Branch_Code: 'ALL',
    //     //Dep_Code: 'ALL',
    //     LEVEL: {
    //       Name: 'Admin',
    //       Setting_System: 'RWED',
    //       MA_LEVEL: 'RWED',
    //       MA_USER: 'RWED',
    //       VIPM_Branch: 'RWED',
    //       VIPM_Department: 'RWED',
    //       VIPM_Employee: 'RWED',
    //       VIPM_TruckType: 'RWED',
    //       VIPM_Truck: 'RWED',
    //       VIPM_TruckTail: 'RWED',
    //       VIPM_Route: 'RWED',
    //       VIPM_Supplier: 'RWED',
    //       VIPS_PTS: 'RWED',
    //       VIPS_FuelGradeType: 'RWED',
    //       VIPS_FuelGrade: 'RWED',
    //       VIPS_Tank: 'RWED',
    //       VIPS_Dispenser: 'RWED',
    //       VIPS_Nozzle: 'RWED',
    //       VIPT_UnitPrice: 'R',
    //       VIPT_Probe: 'R',
    //       VIPT_AdjustOil: 'R',
    //       VIPT_ReceivingOil: 'R',
    //       VIPT_JobAssignment: 'RWED',
    //       VIPT_JobFueling: 'RWED',
    //       //VIPT_JobFueling_Miles: 1,
    //       //VIPT_JobFueling_Cancel: 1,
    //       //VIPT_LOG: 'R',
    //     },
    //   }

    //   localStorage.setItem('token', JSON.stringify(adminData)) // Store token in localStorage
    //   //console.log('Retrieved Token:', token);
    //   navigate('/dashboard') // Navigate to the dashboard after login
    //   return
    // }
    // const foundUser =usersData.find(
    //   (user) => user.CODE === username && user.PASSWORD === password
    // )
    // if (foundUser) {
    //   alert(`${foundUser.NAME} Login Successful`)

    //   const userData = {
    //     Name: foundUser.NAME,
    //     //Branch_Code: 'ALL',
    //     //Dep_Code: 'ALL',
    //     LEVEL: {
    //       Name: foundUser.NAME,
    //       Setting_System: foundUser.SYSTEM,
    //       MA_LEVEL: foundUser.LEVEL,
    //       MA_USER: foundUser.USER,
    //       VIPM_Branch: foundUser.BRANCH,
    //       VIPM_Department: foundUser.DEPARTMENT,
    //       VIPM_Employee: foundUser.EMPLOYEE,
    //       VIPM_TruckType: foundUser.TRUCKTYPE,
    //       VIPM_Truck: foundUser.TRUCK,
    //       VIPM_TruckTail: foundUser.TRUCKTAIL,
    //       VIPM_Route: foundUser.ROUTE,
    //       VIPM_Supplier: foundUser.SUPPLIER,
    //       VIPS_PTS: foundUser.ASGCTL,
    //       VIPS_FuelGradeType: foundUser.FUELTYPE,
    //       VIPS_FuelGrade: foundUser.FUEL,
    //       VIPS_Tank: foundUser.TANK,
    //       VIPS_Dispenser: foundUser.DISPENSER,
    //       VIPS_Nozzle: foundUser.NOZZLE,
    //       VIPT_UnitPrice: foundUser.PRICE,
    //       VIPT_Probe: foundUser.FUELLEVEL,
    //       VIPT_AdjustOil: foundUser.STOCKADJUST,
    //       VIPT_ReceivingOil: foundUser.FUELLOAD,
    //       VIPT_JobAssignment: foundUser.JOBASSIGN,
    //       VIPT_JobFueling: foundUser.CONSUMPTION,
    //       //VIPT_JobFueling_Miles: 1,
    //       //VIPT_JobFueling_Cancel: 1,
    //       //VIPT_LOG: foundUser.FUELLOAD_REPORT,
    //     },
    //   }
    //   localStorage.setItem('token', JSON.stringify(userData))
    //   navigate('/dashboard')
    //   return
    // } else {
    //   setError('Invalid username or password')
    // }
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
