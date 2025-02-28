import React, {useState} from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import logo from '../../../../src/assets/images/SDMSbandNew.png'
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
  const navigate = useNavigate()

  //Dummy credential for demonstration (replace with actual authentication logic)
  const validUsername = 'admin'
  const validPassword = '112233'

  //Handle the form submission
  const handleSubmit = (e) => {
    e.preventDefault()
    const savedUser = JSON.parse(localStorage.getItem('user'))
    //case login by admin
    if (username === validUsername && password === validPassword) {
      alert("Admin Login Successful")
      navigate("/dashboard")
      return
    }
    //case login by user
    if(savedUser && username === savedUser.username && password === savedUser.password) {
      alert("Login successful!")
      navigate('/dashboard')
    } else {
      setError('Invalid username or password')
    }
  }

  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
      <CContainer fluid>
        <CRow className="justify-content-center">
          <CCol md={4} sm={6} xs={12} style={{ paddingLeft: '5px', paddingRight: '5px' }}>
            <CCardGroup>
              <CCard className="p-4 pt-20" style={{ maxWidth: '400px', margin: '0 auto' }}>
                <img 
                    className="logo" 
                    src={logo} 
                    alt="Logo"  
                    style={{ 
                      maxWidth: '100%', 
                      height: 'auto', 
                      objectFit: 'contain',
                      marginTop: '10px',
                      marginBottom: '0'
                  }} 
                />
                <CCardBody style={{ padding:'7px' }}>
                <hr style={{ border: "2px solid #007bff", width: "100%", margin: "20px auto" }}/>
                  <CForm onSubmit={handleSubmit}>
                  <p className="text-body-secondary d-flex justify-content-center mb-4 " style={{ fontSize: '14px'}}>Please, enter your name and password</p>
                    <CInputGroup className="mb-4">
                      <CInputGroupText  style={{borderRadius: '2px'}}>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput placeholder="Username" 
                                  autoComplete="username"
                                  value={username}
                                  onChange={(e) => setUsername(e.target.value)}
                                  style={{ height: '50px' , fontSize: '14px' ,borderRadius: '2px'}}
                      />
                    </CInputGroup>
                    <CInputGroup className="mb-4">
                      <CInputGroupText style={{borderRadius: '2px'}}>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        placeholder="Password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ height: '50px', fontSize: '14px', borderRadius: '2px'}}
                      />
                    </CInputGroup>
                    {error && <p className="text-danger">{error}</p>}
                    <CRow>
                    <CCol xs={12}  className="d-flex justify-content-center" style={{ height: '50px' }}>
                      <CButton CButton className="px-4 w-100 h-100" type="submit" style={{ height: '50px'  , fontSize: '15px' , borderRadius: '3px',backgroundColor:'#007bff',color:'white'}}>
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
