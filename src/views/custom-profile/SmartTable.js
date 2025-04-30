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

/*
const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [userCode, setUserCode] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dept, setDept] = useState('');
  const [level, setLevel] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };
const getNextCode = () => {
  // หาค่า CODE ล่าสุดที่เป็นตัวเลข
  const lastCode = users
    .map(user => parseInt(user.CODE, 10))
    .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
    .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

  return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
};

const addOrUpdateData = () => {
  //if (!deptName.trim()) return;
  if (!userName.trim()) {
    alert("กรุณากรอก Username");
    return;
  }
  if (!password.trim()) {
    alert("กรุณากรอก Password");
    return;
  }
  if (!name.trim()) {
    alert("กรุณากรอกชื่อ");
    return;
  }
  if (!branch.trim()) {
    alert("กรุณาเลือกสาขา");
    return;
  }
  if (!dept.trim()) {
    alert("กรุณาเลือกแผนก");
    return;
  }
  if (!level.trim()) {
    alert("กรุณาเลือกระดับการเข้าถึง");
    return;
  }

  const newCode = userCode.trim() ? userCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    USERNAME: userName,
    PASSWORD: password,
    NAME: name,
    BRANCH: branch,
    EMAIL: email,
    PHONE: phone,
    DEPARTMENT: dept,
    LEVEL: level,
    EDIT: '',
  };

  setUsers(prevUsers => {
    if (isEditing) {
      return prevUsers.map(user => (user.id === editingUser.id ? newUser : user));
    }
    return [...prevUsers, newUser];
  });

  closeModal();
};

  // ใช้กำหนดค่า default เมื่อมรการกดเพิ่ม Modal
  const openAddModal = () => {
    setLevel('1');
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setUserCode(user.CODE);
    setUserName(user.USERNAME);
    setPassword(user.PASSWORD);
    setName(user.NAME)
    setBranch(user.BRANCH || '');
    setEmail(user.EMAIL);
    setPhone(user.PHONE);
    setDept(user.DEPARTMENT || '');
    setLevel(user.LEVEL || '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setUserCode('');
    setUserName('');
    setPassword('');
    setName('')
    setBranch('');
    setEmail('');
    setPhone('');
    setDept('');
    setLevel('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilUser} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>USER</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.MA_USER?.includes('W')) {
                  setVisible(true);
                } else {
                  alert('คุณไม่มีสิทธิ์ในการเพิ่มข้อมูล');
                  }   
              }}  style={{ backgroundColor: '#5856D6' }}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span>
              </CButton>
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
            />
          </CCardBody>
        </CCard>
      </CCol>

      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT USER' : 'USER SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>USERNAME :</CFormLabel>
              <CFormInput type="text" value={userName} onChange={(e) => setUserName(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Username" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PASSWORD :</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Password" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อ" />
            </div> 
     
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                  <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                  <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                  <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                  <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                  <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>

              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>EMAIL :</CFormLabel>
              <CFormInput type="text" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Email" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PHONE :</CFormLabel>
              <CFormInput type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '200px' }} placeholder="กรอกเบอร์โทรศัพท์" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={dept} onChange={(e) => setDept(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกแผนก</option>
                  <option value="คลังสินค้า">คลังสินค้า</option>
                  <option value="ขนส่ง">ขนส่ง</option>
                  <option value="ซ่อมบำรุง">ซ่อมบำรุง</option>
                  <option value="ลานตู้">ลานตู้</option>
                  <option value="ความปลอดภัย">ความปลอดภัย</option>
                  <option value="โลจิสติกส์">โลจิสติกส์</option>

              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>LEVEL :</CFormLabel>
              <CFormSelect value={level} onChange={(e) => setLevel(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>Access Level</option>
                  <option value="Admin">Admin</option>
                  <option value="Technician">Technician</option>
                  <option value="SuperUser">SuperUser</option>
                  <option value="User">User</option>

              </CFormSelect>
            </div>

          </CForm>
        </CModalBody>

        <CModalFooter>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
    </CRow>
  );
};

export default SmartTable;*/