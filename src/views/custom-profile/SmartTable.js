import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance.js';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CAvatar
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilUser } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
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
  const [users, setUsers] = useState({});
  const [error, setError] = useState(null)
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axiosInstance.post('/api/login', {
          Username: 'Admin',
          Password: '112233'
        })
        // response.data = { status, message, data: {...userData...} }
        setUsers(response.data.data)   // ⬅ เก็บเฉพาะ data ชั้นใน
      } catch (err) {
        setError(err.message)
      }
    }
    fetchUser()
  }, [])

  // const fetchProfile = async () => {
  //   try {
  //     const savedUser = JSON.parse(localStorage.getItem('user')); // ⬅ เก็บมาตอน login
  //     if (!savedUser?.ID) {
  //       setError('User not found in localStorage');
  //       return;
  //     }

  //     const config = {
  //       method: 'get',
  //       maxBodyLength: Infinity,
  //       url: `/api/USER/${savedUser.ID}`,
  //       headers: {
  //         'Content-Type': 'application/json',
  //         'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
  //       },
  //       withCredentials: true
  //     };

  //     const response = await axiosInstance.request(config);
  //     const apiData = response.data?.data || {};
  //     console.log('Profile Data:', apiData);
  //     setUser(apiData);

  //   } catch (err) {
  //     console.error('Error loading profile:', err);
  //     setError(err.message);
  //   }
  // };

  // useEffect(() => {
  //   fetchProfile();
  // }, []);



  const handleSave = async () => {
    console.log('Saved user:', users);
    console.log('Saved Name:', users.Name);
    console.log('Saved Email:', users.Email);
    console.log('Saved PhoneNo:', users.PhoneNo);
    try {
      await axiosInstance.patch(`/api/USER/${users.ID}`, {
        // ID: users.ID,
        Name: users.Name,
        Email: users.Email,
        PhoneNo: users.PhoneNo
      });
      alert('User information saved successfully');
      // alert('บันทึกข้อมูลเรียบร้อยแล้ว');
    } catch (err) {
      console.error(err);
      alert('An error occurred while saving.');
      // alert('เกิดข้อผิดพลาดในการบันทึก');
    }
  };

  // const handleSave = () => {
  //   // บันทึกเฉพาะ local state ตัวอย่าง
  //   console.log('Saved user:', users);
  //   alert('บันทึกข้อมูลเรียบร้อยแล้ว');
  // };


  const handleChangePassword = () => {
    setPasswordError('')
    if (newPassword === users.Password) {
      setPasswordError('The new password is the same as the old password.')
      // setPasswordError('รหัสผ่านใหม่ซ้ำกับรหัสผ่านเดิม')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      // setPasswordError('คุณกรอกรหัสผผ่านไม่ตรงกัน')
      return
    }
    alert('Password updated successfully.')
    // alert('ตั้งรหัสผ่านใหม่สำเร็จ')
  }
  return (
    <CRow className="mt-4">
      {/* Sidebar Profile Info */}
      <CCol md={3}>
        <CCard className="text-center">
          <CCardBody>
            <CAvatar src={avatarImg} size="xl" className="mb-3" />
            <h5>{users?.Name ?? ''}</h5>
            <p className="text-medium-emphasis">{users.Email ?? 'No email'}</p>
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
              <CFormInput
                className="mb-3"
                placeholder="enter name"
                value={users?.Name ?? ''}
                onChange={(e) => setUsers({ ...users, Name: e.target.value })}
              />
              <CFormLabel>Role</CFormLabel>
              <CFormInput className="mb-3" placeholder="your role" value={users?.LEVEL?.Name ?? ''} disabled={true} />

              <CFormLabel>Branch</CFormLabel>
              <CFormInput className="mb-3" placeholder="your branch" value={users?.Branch_Code ?? ''} disabled={true} />

              <CFormLabel>Department</CFormLabel>
              <CFormInput className="mb-3" placeholder="your department" value={users?.Dep_Code ?? ''} disabled={true} />

              <CFormLabel>Mobile Number</CFormLabel>
              <CFormInput
                className="mb-3"
                placeholder="enter number"
                value={users.PhoneNo ?? ''}
                onChange={(e) => setUsers({ ...users, PhoneNo: e.target.value })}
              />
              <CFormLabel>Email</CFormLabel>
              <CFormInput
                className="mb-3"
                placeholder="enter email"
                value={users.Email ?? ''}
                onChange={(e) => setUsers({ ...users, Email: e.target.value })}
              />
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
            <CFormInput type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mb-3" placeholder="enter new password" />
            <CFormLabel>Confirm Password</CFormLabel>
            <CFormInput type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="confirm password" />

            {passwordError && (<p className='text-danger mt-2'>{passwordError}</p>)}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default ProfileSettings

