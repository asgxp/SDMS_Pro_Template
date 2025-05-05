import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CAvatar
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilUser } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook

import avatarImg from '../../assets/images/avatars/BlueProfile.png'

const ProfileSettings = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [userCode, setUserCode] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dept, setDept] = useState('');
  const [level, setLevel] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(()=>{
    const user = usersData[0] // หรือเลือกจาก ID ก็ได้ เช่น usersData.find(u => u.id === 1)
    if(user) {
      setUserCode(user.CODE)
      setUserName(user.USERNAME)
      setPassword(user.PASSWORD)
      setName(user.NAME)
      setBranch(user.BRANCH)
      setEmail(user.EMAIL)
      setPhone(user.PHONE)
      setDept(user.DEPARTMENT)
      setLevel(user.LEVEL)
    }
  },[])

  const handleSave = () => {
    const updatedUser = {
      CODE: userCode,
      USERNAME: userName,
      PASSWORD: password,
      NAME: name,
      EMAIL: email,
      BRANCH: branch,
      LEVEL: level,
      DEPARTMENT: dept,
      PHONE: phone
    }
      // กรณีอยากอัปเดต users array ด้วยข้อมูลใหม่
  setUsers((prevUsers) =>
    prevUsers.map((u) =>
      u.CODE === userCode ? { ...u, ...updatedUser } : u
    )
  )

  alert('บันทึกข้อมูลเรียบร้อยแล้ว')
  }
  const handleChangePassword = () => {
    setPasswordError('') //เคลียร์ error เดิม
      if (newPassword === password) {
        setPasswordError('รหัสผ่านใหม่ซ้ำกับรหัสผ่านเดิม')
        return
      }
      if (newPassword !== confirmPassword) {
        setPasswordError('คุณกรอกรหัสผผ่านไม่ตรงกัน')
        return
      }
    alert('ตั้งรหัสผ่านใหม่สำเร็จ')
  }
  return (
    <CRow className="mt-4">
      {/* Sidebar Profile Info */}
      <CCol md={3}>
        <CCard className="text-center">
          <CCardBody>
            <CAvatar src={avatarImg} size="xl" className="mb-3" />
            <h5>{name}</h5>
            <p className="text-medium-emphasis">{email}</p>
          </CCardBody>
        </CCard>
      </CCol>

      {/* Profile Form */}
      <CCol md={6}>
        <CCard>
          <CCardHeader>
            <strong>Profile Settings</strong>
          </CCardHeader>
          <CCardBody>
            <CForm>

              <CFormLabel>Name</CFormLabel>
              <CFormInput className="mb-3" placeholder="enter name" value={name} onChange={(e) => setName(e.target.value)}/>

              <CFormLabel>Role</CFormLabel>
              <CFormInput className="mb-3" placeholder="your role" value={level} onChange={(e) => setLevel(e.target.value)} disabled={true}/>

              <CFormLabel>Branch</CFormLabel>
              <CFormInput className="mb-3" placeholder="your branch" value={branch} onChange={(e) => setBranch(e.target.value)} disabled={true}/>

              <CFormLabel>Department</CFormLabel>
              <CFormInput className="mb-3" placeholder="your department" value={dept} onChange={(e) => setDept(e.target.value)} disabled={true} />

              <CFormLabel>Mobile Number</CFormLabel>
              <CFormInput className="mb-3" placeholder="enter number" value={phone} onChange={(e) => setPhone(e.target.value)} />

              <CFormLabel>Email</CFormLabel>
              <CFormInput className="mb-3" placeholder="enter email" value={email} onChange={(e) => setEmail(e.target.value)} />

              <CButton color="primary" className="mt-3" onClick={handleSave}>
                Save Profile
              </CButton>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>

      {/* Experience Card */}
      <CCol md={3}>
        <CCard>
          <CCardHeader className="d-flex justify-content-between align-items-center">
            <strong>Change Password</strong>
            <CButton color="light" size="sm" onClick={handleChangePassword}>
              Confirm
            </CButton>
          </CCardHeader>
          <CCardBody>
            <CFormLabel>New Password</CFormLabel>
            <CFormInput type="password" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} className="mb-3" placeholder="enter new password" />
            <CFormLabel>Confirm Password</CFormLabel>
            <CFormInput type="password" value={confirmPassword} onChange={(e)=>setConfirmPassword(e.target.value)} placeholder="confirm password" />

            {passwordError && (<p className ='text-danger mt-2'>{passwordError}</p>)}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default ProfileSettings

