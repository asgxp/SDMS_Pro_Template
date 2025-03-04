import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js

const SmartTable = () => {
  const [visible, setVisible] = useState(false);
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [users, setUsers] = useState(usersData); // เริ่มต้นด้วยข้อมูลจาก _data.js
  const [isEditing, setIsEditing] = useState(false); // Flag สำหรับตรวจสอบว่าเป็นการแก้ไขหรือไม่
  const [editingUser, setEditingUser] = useState(null); // เก็บข้อมูลผู้ใช้ที่กำลังจะแก้ไข

  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId)); // แก้ไขให้ใช้ userId และ prevUsers
};


  useEffect(() => {
    // สามารถเพิ่ม logic สำหรับการโหลดข้อมูลจาก API หรือไฟล์ที่มีข้อมูลเก่ามาได้ที่นี่
  }, []);

  // ฟังก์ชันเพิ่มข้อมูลใหม่หรือแก้ไขข้อมูลเดิม
  const addOrUpdateData = () => {
    if (!deptName.trim()) return; // ป้องกันการเพิ่มข้อมูลว่าง

    const newCode = deptCode.trim() ? deptCode : (users.length + 1).toString().padStart(3, '0'); // ใช้ค่าที่กรอก ถ้าไม่มีใช้ index+1
    const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    const newUser = {
      CODE: newCode,
      DEPTNAME: deptName,
      DATE: newDate,
      EDIT_BY: 'Admin', // ผู้บันทึก
      EDIT: '', // ช่องว่าง
    };

    if (isEditing) {
      // ถ้าเป็นการแก้ไข, update ข้อมูล
      setUsers(users.map(user => (user.CODE === editingUser.CODE ? newUser : user)));
    } else {
      // ถ้าเป็นการเพิ่มข้อมูล, เพิ่มลงไป
      setUsers([...users, newUser]);
    }

    setVisible(false); // ปิด modal
    setDeptCode(''); // เคลียร์ค่า DEPT CODE
    setDeptName(''); // เคลียร์ค่า DEPT NAME
    setIsEditing(false); // รีเซ็ตสถานะการแก้ไข
    setEditingUser(null); // รีเซ็ตข้อมูลการแก้ไข
  };

  // ฟังก์ชันเปิด modal สำหรับแก้ไข
  const openEditModal = (user) => {
    setDeptCode(user.CODE);
    setDeptName(user.DEPTNAME);
    setIsEditing(true);
    setEditingUser(user); // เก็บข้อมูลของ user ที่จะทำการแก้ไข
    setVisible(true); // เปิด modal
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '90%', maxWidth: '1500px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>DEPARTMENT</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h5 style={{ margin: 0 }}>📋 รายการข้อมูล</h5>
              <CButton color="light" onClick={() => setVisible(true)}>➕ เพิ่มข้อมูล</CButton>
            </div>
            <SmartTableSelectableExample usersData={users} setUsersData={setUsers} openEditModal={openEditModal} onDelete={deleteUser}   />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={() => setVisible(false)}>
        <CModalHeader style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px' }}>
          <CModalTitle style={{ fontSize: '17px' }}>{isEditing ? 'EDIT DEPARTMENT' : 'DEPARTMENT SETTING'}</CModalTitle>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' }}>DEPT CODE :</CFormLabel>
              <CFormInput type="text" value={deptCode} onChange={(e) => setDeptCode(e.target.value)} style={{ width: '200px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' }}>DEPT NAME :</CFormLabel>
              <CFormInput type="text" value={deptName} onChange={(e) => setDeptName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อแผนก" />
            </div>
          </CForm>
        </CModalBody>

        <CModalFooter>
          <CButton style={{ backgroundColor: '#dddddd'}} onClick={() => setVisible(false)}>❌</CButton>
          <CButton style={{ backgroundColor: '#007bff', borderColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>บันทึก</CButton>
        </CModalFooter>
      </CModal>
    </CRow>
  );
};

export default SmartTable;