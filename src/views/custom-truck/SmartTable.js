import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea,
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import MultiSelect from './MultiSelect';
import CIcon from '@coreui/icons-react';
import { cilX, cilTruck, cilCheckAlt, cilInput, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'

const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [truckCode, setTruckCode] = useState('');
  const [truckName, setTruckName] = useState('');
  const [branch, setBranch] = useState('');
  const [limit, setLimit] = useState('');
  const [unit, setUnit] = useState('');
  const [fuelbranch, setFuelBranch] = useState([]);
  const [type, setType] = useState('');
  const [fuel, setFuel] = useState('');
  const [miles, setMiles] = useState('');
  const [IDCard, setIDCard] = useState('');
  const [pin, setPin] = useState('');
  const [distance, setDistance] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".xlsx,.xls"; // รับไฟล์ Excel
  
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
  
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
  
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
  
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' }); // defval: '' ป้องกัน undefined
        // ตรวจสอบว่า jsonData มีโครงสร้างตรงกับ fields ที่ต้องการ
        const formattedData = jsonData.map((row, index) => ({
          id: index,
          CODE: row.CODE || '',
          DEPARTMENT: row.DEPARTMENT || '',
          DATE: row.DATE || '',
          EDIT_BY: row.EDIT_BY || '',
          EDIT: '',
        }));
  
        setUsers(formattedData);
      };
      reader.readAsArrayBuffer(file); // อ่านเป็น binary buffer
    };
  
    input.click();
  };
  
  const columns = [
    { header: 'CODE', key: 'CODE', width: 10 },
    { header: 'NAME', key: 'NAME', width: 20 },
    { header: 'TYPE', key: 'TYPE', width: 20 },
    { header: 'LIMIT', key: 'LIMIT', width: 15 },
    { header: 'UNIT', key: 'UNIT', width: 15 },
    { header: 'FUEL', key: 'FUEL', width: 15 },
    { header: 'BRANCH', key: 'BRANCH', width: 30 },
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
  if (!truckName.trim()) {
    alert("กรุณากรอกเลขรถ");
    return;
  }
  if (!type.trim()) {
    alert("กรุณาเลือกประเภทรถ");
    return;
  }
  if (!limit.trim()) {
    alert("กรุณากรอกปริมาณน้ำมันที่เติมได้");
    return;
  }
  if (!unit.trim()) {
    alert("กรุณาเลือกหน่วย");
    return;
  }
  if (isNaN(limit)) {
    alert("กรุณากรอกปริมาณน้ำมันที่เติมได้เป็นตัวเลข");
    return;
  }
  if (!fuel.trim()) {
    alert("กรุณาเลือกประเภทน้ำมัน");
    return;
  }
  if (!miles.trim()) {
    alert("กรุณากรอกเลขไมล์");
    return;
  }
  if (isNaN(miles)) {
    alert("กรุณากรอกเลขไมล์เป็นตัวเลข");
    return;
  }

  if (!distance.trim()) {
    alert("กรุณากรอกอัตรากินน้ำมัน");
    return;
  }
  if (isNaN(distance)) {
    alert("กรุณากรอกอัตรากินน้ำมันเป็นตัวเลข");
    return;
  }
  if (!branch.trim()) {
    alert("กรุณาเลือกสาขา");
    return;
  }

  
  /*if (!fuelbranch || fuelbranch.length === 0) {
    alert("กรุณาเลือกสาขาที่เติมได้");
    return;
  }*/

  const newCode = truckCode.trim() ? truckCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    NAME: truckName,
    TYPE: type,
    LIMIT: limit,
    UNIT: unit,
    FUEL: fuel,
    MILES: miles,
    DISTANCE: distance,
    ID_CARD: IDCard,
    PIN: pin,
    BRANCH: branch,
    FUEL_BRANCH: fuelbranch,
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

  const openAddModal = () => {
    setUnit('L/DAY');
    setLimit('0');
    setMiles('0');
    setDistance('0');
    setFuelBranch([
      "สาขาปตท.สุขุมวิท",
      "สาขาบางจาก เพลินจิต",
      "สาขาเชลล์ สีลม",
      "สาขาเอสโซ่ พระราม9",
      "สาขาคาลเท็กซ์ เจริญกรุง",
    ]);
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setTruckCode(user.CODE);
    setTruckName(user.NAME);
    setType(user.TYPE || '');
    setLimit('');
    setUnit(user.UNIT || '');
    setFuel(user.FUEL || '');
    setMiles(user.MILES);
    setDistance(user.DISTANCE);
    setIDCard(user.ID_CARD);
    setPin(user.PIN);
    setBranch(user.BRANCH || '');
    setFuelBranch(user.FUEL_BRANCH || [])
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setTruckCode('');
    setTruckName('');
    setType('');
    setLimit('');
    setUnit('');
    setFuel('');
    setMiles('');
    setDistance('');
    setIDCard('');
    setPin('');
    setBranch('');
    setFuelBranch([]);
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilTruck} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>TRUCK</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <CButton style={{ width: "110px" , backgroundColor: '#daa520' , color: 'white'  }} onClick={handleImport}><CIcon icon={cilInput}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px'}} />Import</CButton>{' '}
                <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              </div>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPM_Truck?.includes('W')) {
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT TRUCK' : 'TRUCK SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={truckCode} onChange={(e) => setTruckCode(e.target.value)} style={{ width: '200px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={truckName} onChange={(e) => setTruckName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกเลขรถ" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TYPE :</CFormLabel>
              <CFormSelect value={type} onChange={(e) => setType(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือกประเภทรถ</option>
                  <option value="รถบรรทุก10ล้อ">รถบรรทุก10ล้อ</option>
                  <option value="รถปิคอัพ">รถปิคอัพ</option>
                  <option value="รถบรรทุก8ล้อ">รถบรรทุก8ล้อ</option>
                  <option value="รถกระบะ">รถกระบะ</option>
                  <option value="รถบรรทุก6ล้อ">รถบรรทุก6ล้อ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>LIMIT :</CFormLabel>
              <CFormInput type="text" value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: '80px' }} placeholder="ปริมาณ" />
              <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>UNIT :</CFormLabel>
              <CFormSelect value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '140px' }}>
                <option value="" disabled>เลือกหน่วย</option>
                  <option value="L/DAY">L/DAY</option>
                  <option value="L/MONTH">L/MONTH</option>
                  <option value="L/YEAR">L/YEAR</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormSelect value={fuel} onChange={(e) => setFuel(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือกชนิดน้ำมัน</option>
                  <option value="ดีเซล">ดีเซล</option>
                  <option value="เบนซิน">เบนซิน</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '105px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>MILES :</CFormLabel>
              <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '140px' }} placeholder="กรอกเลขไมล์" />
              <CFormLabel style={{ width: '35px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CONS. RATE :</CFormLabel>
              <CFormInput type="text" value={distance} onChange={(e) => setDistance(e.target.value)} style={{ width: '140px' }} placeholder="อัตราการใช้น้ำมัน" />
              <CFormLabel style={{ width: '50px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM/L</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ID_CARD :</CFormLabel>
              <CFormInput type="text" value={IDCard} onChange={(e) => setIDCard(e.target.value)} style={{ width: '200px' }} placeholder="กรอกหมายเลขบัตร" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PIN :</CFormLabel>
              <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder="กรอกรหัส Pin" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px'  }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                  <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                  <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                  <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                  <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                  <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginLeft: '10px'  }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL STATION :</CFormLabel>
              <MultiSelect value={fuelbranch}  onChange={(selectedValues) => setFuelBranch(selectedValues)} selectedValues={fuelbranch} style={{ width: '200px' }}
                options = {[
                  { value: "สาขาปตท.สุขุมวิท", label: "สาขาปตท.สุขุมวิท" },
                  { value: "สาขาบางจาก เพลินจิต", label: "สาขาบางจาก เพลินจิต" },
                  { value: "สาขาเชลล์ สีลม", label: "สาขาเชลล์ สีลม" },
                  { value: "สาขาเอสโซ่ พระราม9", label: "สาขาเอสโซ่ พระราม9" },
                  { value: "สาขาคาลเท็กซ์ เจริญกรุง", label: "สาขาคาลเท็กซ์ เจริญกรุง" }
                ]}
              />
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