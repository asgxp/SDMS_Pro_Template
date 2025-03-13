import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilX } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGasPump } from '@fortawesome/free-solid-svg-icons';

const SmartTable = () => {
  const [visible, setVisible] = useState(false);
  const [fuelTypeCode, setFuelTypeCode] = useState('');
  const [fuelTypeName, setFuelTypeName] = useState('');
  const [fuelName, setFuelName] = useState('');
  const [flamability, setFlamability] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };

  useEffect(() => {
    // สามารถเพิ่ม logic สำหรับการโหลดข้อมูลจาก API หรือไฟล์ที่มีข้อมูลเก่ามาได้ที่นี่
  }, []);

  const getNextCode = () => {
    // หาค่า CODE ล่าสุดที่เป็นตัวเลข
    const lastCode = users
      .map(user => parseInt(user.CODE, 10))
      .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
      .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

    return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
  };

  const addOrUpdateData = () => {
    if (!fuelTypeCode.trim()) {
      alert("กรุณากรอก CODE");
      return;
    }
    if (!fuelTypeName.trim()) {
      alert("กรุณากรอกชนิดน้ำมัน");
      return;
    }
    if (!fuelName.trim()) {
      alert("กรุณากรอกชื่อน้ำมัน");
      return;
    }
    if (!flamability.trim()) {
      alert("กรุณาเลือกระดับความไวไฟ");
      return;
    }
    const newCode = fuelTypeCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
    const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    const newUser = {
      id: newId,
      CODE: newCode,
      TYPE: fuelTypeName,
      FUELNAME: fuelName,
      FLAMABILITY: flamability,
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

  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setFuelTypeCode(user.CODE);    
    setFuelTypeName(user.TYPE);
    setFuelName(user.FUELNAME);
    setFlamability(user.FLAMABILITY || '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setFuelTypeCode('');
    setFuelTypeName('');
    setFuelName('');
    setFlamability('');
    setIsEditing(false);
    setEditingUser(null);
  };


  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FontAwesomeIcon icon={faGasPump} className="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }}/>
            <strong>FUEL_GROUP</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h5 style={{ margin: 0 }}>📋 รายการข้อมูล</h5>
              <CButton onClick={() => setVisible(true) }style={{ backgroundColor: '#8A2BE2'}}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span></CButton>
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

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT FUELTYPE' : 'TYPE SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={fuelTypeCode} onChange={(e) => setFuelTypeCode(e.target.value)} style={{ width: '200px' }} placeholder="กรุณากรอก CODE" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>TYPE :</CFormLabel>
              <CFormInput type="text" value={fuelTypeName} onChange={(e) => setFuelTypeName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกประเภทน้ำมัน" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={fuelName} onChange={(e) => setFuelName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อน้ำมัน" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>FLAMABILITY :</CFormLabel>
              <CFormSelect value={flamability} onChange={(e) => setFlamability(e.target.value)} style={{ width: '200px' }}>
              <option value="">ระดับความไวไฟ</option>
                <option value="-">-</option>
                <option value="ไวไฟน้อย">ไวไฟน้อย</option>
                <option value="ไวไฟปานกลาง">ไวไฟปานกลาง</option>
                <option value="สูง(ติดไฟเมื่อรั่วไหล)">สูง-ติดไฟเมื่อรั่วไหล</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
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

export default SmartTable;



