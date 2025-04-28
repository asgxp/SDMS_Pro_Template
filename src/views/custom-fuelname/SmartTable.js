import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilDrop, cilPrint, cilX } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'


const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [fuelCode, setFuelCode] = useState('');
  const [fuelName, setFuelName] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [description, setDescription] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const columns = [
    { header: 'CODE', key: 'CODE', width: 10 },
    { header: 'FUEL', key: 'FUEL', width: 20 },
    { header: 'TYPE', key: 'TYPE', width: 15 },
    { header: 'DESCRIPTION', key: 'DESCRIPTION', width: 80 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    exportStyledExcel(users, columns, fileName, sheetName);
  }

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
    if (!fuelCode.trim()) {
      alert("กรุณากรอก CODE");
      return;
    }
    if (!fuelName.trim()) {
      alert("กรุณากรอกชื่อน้ำมัน");
      return;
    }
    if (!fuelType.trim()) {
      alert("กรุณาเลือกชนิดน้ำมัน");
      return;
    }
    const newCode = fuelCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
    const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    const newUser = {
      id: newId,
      CODE: newCode,
      FUEL: fuelName,
      TYPE: fuelType,
      DESCRIPTION: description,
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
    setFuelCode(user.CODE);    
    setFuelName(user.FUEL);
    setFuelType(user.TYPE || '');
    setDescription(user.DESCRIPTION);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setFuelCode('');
    setFuelName('');
    setFuelType('');
    setDescription('');
    setIsEditing(false);
    setEditingUser(null);
  };


  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilDrop} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }}/>
            <strong>FUEL LIST</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_FuelGrade?.includes('W')) {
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

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT FUEL' : 'FUEL SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={fuelCode} onChange={(e) => setFuelCode(e.target.value)} style={{ width: '200px' }} placeholder="กรุณากรอก CODE" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', fontWeight: '500'  }}>FUEL :</CFormLabel>
              <CFormInput type="text" value={fuelName} onChange={(e) => setFuelName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อน้ำมัน" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', fontWeight: '500'  }}>TYPE :</CFormLabel>
              <CFormSelect value={fuelType} onChange={(e) => setFuelType(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>ประเภทน้ำมัน</option>
                <option value="DIESEL">DIESEL</option>
                <option value="GASOLINE">GASOLINE</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', fontWeight: '500'  }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="รายละเอียดน้ำมัน" />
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



