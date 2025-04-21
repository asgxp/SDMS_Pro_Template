import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilBeaker, cilSettings } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';



const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(true);
  const [systemCode, setSystemCode] = useState('');
  const [branchCode, setBranchCode] = useState('0');
  const [newyearCode, setNewyearCode] = useState('1');
  const [versions, setVersions] = useState('');
  const [editBy, setEditBy] = useState('')
  const [users, setUsers] = useState([]);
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
  const newCode = systemCode.trim() ? systemCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;



  const newUser = {

    id: newId,
    CODE: newCode,
    BRANCH_CODE: branchCode,
    NEWYEAR_CODE: newyearCode,
    VERSIONS: versions,
    EDIT_BY: editBy,
  };

  setUsers(prevUsers => [...prevUsers, newUser]); //เก็บข้อมูลลงใน users
  alert('ข้อมูลถูกเตรียมพร้อมสำหรับการส่งไปยัง API');
  closeModal();
    // ล้างค่าในฟอร์มหลังจากบันทึก (ถ้าต้องการ)
    setSystemCode('');
    setBranchCode('');
    setNewyearCode('');
    setVersions('');
    setEditBy('');
    
};


  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setSystemCode(user.CODE);
    setBranchCode(user.BRANCH_CODE || '');
    setNewyearCode(user.NEWYEAR_CODE || '');
    setVersions(user.VERSIONS);
    setEditBy(user.EDIT_BY);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setSystemCode('');
    setBranchCode('');
    setNewyearCode('');
    setVersions('');
    setEditBy('');
    setIsEditing(false);
    setEditingUser(null);
  };


  return (
    <CRow>
      <CCol>
        <CCard className="mb-4" style={{ width: '600px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilSettings} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>SETTING</strong>
          </CCardHeader>

          <CCardBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px', marginTop: '30px' }}>
              <CFormLabel style={{ width: '190px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL PREFIX (BRANCH) :</CFormLabel>
              <CFormSelect value={branchCode} onChange={(e) => setBranchCode(e.target.value)} style={{ width: '230px' }}>
                <option value="" disabled>เลือกคำขึ้นรหัสด้วยสาขา</option>
                  <option value="0">ไม่ขึ้นต้นด้วยรหัสสาขา</option>
                  <option value="1">ขึ้นต้นด้วยรหัสสาขา</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '190px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL PREFIX (YEAR) :</CFormLabel>
              <CFormSelect value={newyearCode} onChange={(e) => setNewyearCode(e.target.value)} style={{ width: '230px' }}>
                <option value="" disabled>เลือกคำขึ้นรหัสด้วยปี</option>
                  <option value="0">ไม่ขึ้นต้นด้วยเลขท้ายปี</option>
                  <option value="1">ขึ้นต้นด้วยเลขท้ายปี</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'center', marginRight: '0px' , fontWeight: '500' }}>VERSIONS :</CFormLabel>
              <CFormInput type="text" value="1.0.0" onChange={(e) => setVersions(e.target.value)} style={{ width: '90px' , marginLeft: '0px' }} placeholder='กรอกเวอร์ชัน' disabled={true}/>
            </div>

     
          </CForm>
          <CModalFooter className="d-flex justify-content-end" style={{ marginTop: '20px'}}> 
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={() => {
                if (user?.LEVEL?.Setting_System?.includes('E')) {
                  addOrUpdateData();
                } else {
                  alert('คุณไม่มีสิทธิ์แก้ไขข้อมูล');
                  }   
              }}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
          </CModalFooter>
          </CCardBody>
        </CCard>
      </CCol>

      {/* แสดงข้อมูลที่ถูกเก็บมา */}
      {users.length > 0 && (
        <CCol xs ={12} className="mt-3">
          <h5>ข้อมูลที่เตรียมพร้อมสำหรับการส่ง API:</h5>
          <ul className="list-group">
            {users.map((item, index) => (
              <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <span className="fw-bold">รหัส:</span> {item.CODE} |  <span className="fw-bold">การจัดเรียง:</span> {item.BRANCH_CODE} | <span className="fw-bold">รูปแบบ Job ปีใหม่:</span> {item.NEWYEAR_CODE}
                </div>
                {/*อาจมีปุ่มสำหรับแก้ไขหรือลบข้อมูลที่เตรียมไว้*/}
              </li>
            ))}
          </ul>
        </CCol>
      )}
    </CRow>
  );
};

export default SmartTable;