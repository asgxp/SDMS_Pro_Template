import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js

const SmartTable = () => {
  const [visible, setVisible] = useState(false);
  const [dispCode, setDispCode] = useState('');
  const [dispName, setDispName] = useState('');
  const [dispPTS, setDispPTS] = useState('');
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
    if (!dispName.trim()) return; // ป้องกันการเพิ่มข้อมูลว่าง

    const newCode = dispCode.trim() ? dispCode : (users.length + 1).toString().padStart(3, '0'); // ใช้ค่าที่กรอก ถ้าไม่มีใช้ index+1
    const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    const newUser = {
      CODE: newCode,
      DISP_NAME: dispName,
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
    setDispCode(''); // เคลียร์ค่า DISP CODE
    setDispPTS(''); // เคลียร์ค่า DISP PTS
    setDispName(''); // เคลียร์ค่า DISP NAME
    setIsEditing(false); // รีเซ็ตสถานะการแก้ไข
    setEditingUser(null); // รีเซ็ตข้อมูลการแก้ไข
  };

  // ฟังก์ชันเปิด modal สำหรับแก้ไข
  const openEditModal = (user) => {
    setDispCode(user.CODE);
    setDispPTS(user.PTS_CODE || ''); 
    setDispName(user.DISP_NAME);
    setIsEditing(true);
    setEditingUser(user); // เก็บข้อมูลของ user ที่จะทำการแก้ไข
    setVisible(true); // เปิด modal
  };

  const handlePTSChange = (e) => {
    setDispPTS(e.target.value);
  }

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '90%', maxWidth: '1500px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>DISPENSER</strong>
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

      {/* MODAL - DISPENSER SETTING */}
      <CModal visible={visible} onClose={() => setVisible(false)}>
        <CModalHeader style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px' }}>
          <CModalTitle style={{ fontSize: '17px' }}>{isEditing ? 'EDIT DISPENSER' : 'DISPENSER SETTING'}</CModalTitle>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' }}>DISP CODE :</CFormLabel>
              <CFormInput type="text" value={dispCode} onChange={(e) => setDispCode(e.target.value)} style={{ width: '200px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' }}>PTS CODE :</CFormLabel>
              <CFormSelect value={dispPTS} onChange={(e) => setDispPTS(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก PTS</option>
                <option value="electronics">PT001</option>
                <option value="clothing">PT002</option>
                <option value="books">PT003</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' }}>DISP NAME :</CFormLabel>
              <CFormInput type="text" value={dispName} onChange={(e) => setDispName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อหัวจ่าย" />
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