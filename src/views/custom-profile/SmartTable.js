import { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance.js';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton,
  CForm, CFormLabel, CFormInput, CAvatar
} from '@coreui/react-pro';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { useSelector } from 'react-redux'
import avatarImg from '../../assets/images/avatars/BlueProfile.png'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'


const ProfileSettings = () => {
  const { t } = useTranslation()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [users, setUsers] = useState({});
  const [error, setError] = useState(null)
  const username = useSelector(state => state.username);

  // ดึงข้อมูลผู้ใช้จาก API เมื่อ component ถูก mount
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      try {
        const response = await axiosInstance.get('/api/login', {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        })
        setUsers(response.data)   // ⬅ เก็บเฉพาะ data ชั้นใน
      } catch (err) {
        setError(err.message)
      }
    }
    fetchUser()
  }, [])

  const handleSave = async () => {
    setPasswordError('');

    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    const payload = {
      Name: users.Name,
      Email: users.Email,
      PhoneNo: users.PhoneNo,
    };

    if (newPassword) {
      if (newPassword !== confirmPassword) {
        setPasswordError('Passwords do not match.');
        return;
      }
      payload.Password = newPassword; // ส่งไป API
    }

    try {
      const response = await axiosInstance.patch(`/api/USER/${username}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        withCredentials: true,
      });

      Swal.fire({
        icon: "success",
        title: t("Data saved successfully"),
        showConfirmButton: false,
        timer: 1800
      });
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      if (err.response?.data?.message) {
        setPasswordError(err.response.data.message); // แสดง error จาก API
      } else {
        console.error(err);
        alert(err?.response?.data?.Error?.message ||
          err?.message ||
          t("An unexpected error occurred"));
      }
    }
  };

  return (
    <CRow className="mt-4">
      {/* Sidebar Profile Info */}
      <CCol md={3}>
        <CCard className="text-center">
          <CCardBody>
            <CAvatar src={avatarImg} size="xl" className="mb-3" />
            <h5>{users?.Name ?? ''}</h5>
            <p className="text-medium-emphasis">{users.Email ?? t('No email')}</p>
          </CCardBody>
        </CCard>
      </CCol>

      {/* Profile Form */}
      <CCol md={6}>
        <CCard>
          <CCardHeader>
            <strong>{t('Profile Settings')}</strong>
          </CCardHeader>
          <CCardBody>
            <CForm>

              <CFormLabel>{t('Name')}</CFormLabel>
              <CFormInput
                className="mb-3"
                placeholder={t("enter name")}
                value={users?.Name ?? ''}
                onChange={(e) => setUsers({ ...users, Name: e.target.value })}
              />
              <CFormLabel>{t('Role')}</CFormLabel>
              <CFormInput className="mb-3" placeholder={t("your role")} value={users?.LEVEL?.Name ?? ''} disabled={true} />

              <CFormLabel>{t('Branch')}</CFormLabel>
              <CFormInput className="mb-3" placeholder={t("your branch")} value={users?.Branch_Code ?? ''} disabled={true} />

              <CFormLabel>{t('Department')}</CFormLabel>
              <CFormInput className="mb-3" placeholder={t("your department")} value={users?.Dep_Code ?? ''} disabled={true} />

              <CFormLabel>{t('Mobile Number')}</CFormLabel>
              <CFormInput
                className="mb-3"
                placeholder={t("enter number")}
                value={users.PhoneNo ?? ''}
                onChange={(e) => setUsers({ ...users, PhoneNo: e.target.value })}
              />
              <CFormLabel>{t('Email')}</CFormLabel>
              <CFormInput
                className="mb-3"
                placeholder={t("enter email")}
                value={users.Email ?? ''}
                onChange={(e) => setUsers({ ...users, Email: e.target.value })}
              />
              <CButton color="primary" className="mt-3" onClick={handleSave}>
                {t('Save Profile')}
              </CButton>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>

      {/* Experience Card */}
      <CCol md={3}>
        <CCard>
          <CCardHeader className="d-flex justify-content-between align-items-center">
            <strong>{t('Change Password')}</strong>
          </CCardHeader>
          <CCardBody>
            <CFormLabel>{t('New Password')}</CFormLabel>
            <CFormInput type={t("password")} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mb-3" placeholder={t("enter new password")} />
            <CFormLabel>{t('Confirm Password')}</CFormLabel>
            <CFormInput type={t("password")} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t("confirm password")} />

            {passwordError && (<p className='text-danger mt-2'>{passwordError}</p>)}
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  )
}

export default ProfileSettings

