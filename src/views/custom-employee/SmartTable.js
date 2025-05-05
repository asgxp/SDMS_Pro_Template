import React, { useState, useEffect } from 'react';
import { useRef, useCallback } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilWc, cilCheckAlt, cilCloudDownload, cilInput, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'

const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [empDept, setEmpDept] = useState('');
  const [truckNum, setTruckNum] = useState('');
  const [ID_Card, setID_Card] = useState('');
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [qrCodeData, setQrCodeData] = useState('');
  const [qrCodeModalVisible, setQrCodeModalVisible] = useState(false)
  const [selectedUserForQr, setSelectedUserForQr] = useState(null)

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
    { header: 'NAME', key: 'NAME', width: 30 },
    { header: 'DEPARTMENT', key: 'DEPARTMENT', width: 20 },
    { header: 'TRUCK_NUM', key: 'TRUCK_NUM', width: 15 },
    { header: 'ID_CARD', key: 'ID_CARD', width: 15 },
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

  const openQrCodeModal = (user) => {
    setSelectedUserForQr(user)
    setQrCodeData(user.CODE)
    setQrCodeModalVisible(true)
  }

  const closeQrCodeModal = () => {
    setSelectedUserForQr(null)
    setQrCodeModalVisible(false)
    setQrCodeData('')
  }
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
  if (!empName.trim()) {
    alert("กรุณากรอกชื่อ");
    return;
  }
  if (!empDept.trim()) {
    alert("กรุณาเลือกแผนก");
    return;
  }
  if (!truckNum.trim()) {
    alert("กรุณาเลือกรถ");
    return;
  }
  if (!ID_Card.trim()) {
    alert("กรุณากรอกID-CARD");
    return;
  }
  if (!pin.trim()) {
    alert("กรุณากรอก Pin");
    return;
  }
  if (isNaN(pin)) {
    alert("กรุณากรอก Pin เป็นตัวเลขเท่านั้น");
    return;
  }
  if (!username.trim()) {
    alert("กรุณากรอก Username");
    return;
  }
  if (!password.trim()) {
    alert("กรุณากรอก Password");
    return;
  }
  

  const newCode = empCode.trim() ? empCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    NAME: empName,
    DEPARTMENT: empDept,
    TRUCK_NUM: truckNum,
    ID_CARD: ID_Card,
    PIN: pin,
    USERNAME: username,
    PASSWORD: password,
    //DATE: newDate,
    //EDIT_BY: 'Admin',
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
    setEmpCode(user.CODE);
    setEmpName(user.NAME);
    setEmpDept(user.DEPARTMENT || '');
    setTruckNum(user.TRUCK_NUM || '');
    setID_Card(user.ID_CARD);
    setPin(user.PIN);
    setUsername(user.USERNAME);
    setPassword(user.PASSWORD);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setEmpCode('');
    setEmpName('');
    setEmpDept('');
    setTruckNum('');
    setID_Card('');
    setPin('');
    setUsername('');
    setPassword('');
    setIsEditing(false);
    setEditingUser(null);
  };
  const qrCodeRef = useRef(null);

  const handleDownloadQRCode = useCallback(() => {
    if (!qrCodeData) return;
  
    const svg = qrCodeRef.current.querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    const svg64 = btoa(xml);
    const imgSrc = `data:image/svg+xml;base64,${svg64}`;
  
    const img = new Image();
    img.src = imgSrc;
    img.onload = () => {
      const scale = 5; // เพิ่มความละเอียด 5 เท่า
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
  
      const context = canvas.getContext("2d");
      context.scale(scale, scale); // ขยายขนาดภาพ
  
      context.drawImage(img, 0, 0);
  
      // ดาวน์โหลดเป็น PNG
      const link = document.createElement("a");
      link.download = `${selectedUserForQr.NAME}.png`;
      link.href = canvas.toDataURL("image/png", 1.0); // ใช้คุณภาพสูงสุด (1.0)
      link.click();
    };
  }, [qrCodeData]);
  
  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilWc} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>EMPLOYEE</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <CButton style={{ width: "110px" , backgroundColor: '#daa520' , color: 'white'  }} onClick={handleImport}><CIcon icon={cilInput}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px'}} />Import</CButton>{' '}
                <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              </div>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPM_Employee?.includes('W')) {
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
              openQrCodeModal={openQrCodeModal}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT EMPLOYEE' : 'EMPLOYEE SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={empCode} onChange={(e) => setEmpCode(e.target.value)} style={{ width: '200px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อ" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={empDept} onChange={(e) => setEmpDept(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกแผนก</option>
                  <option value="คลังสินค้า">คลังสินค้า</option>
                  <option value="ขนส่ง">ขนส่ง</option>
                  <option value="ซ่อมบำรุง">ซ่อมบำรุง</option>
                  <option value="ลานตู้">ลานตู้</option>
                  <option value="ความปลอดภัย">ความปลอดภัย</option>
                  <option value="โลจิสติกส์">โลจิสติกส์</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TRUCK_NUM :</CFormLabel>
              <CFormSelect value={truckNum} onChange={(e) => setTruckNum(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกรถ</option>
                  <option value="หก5461">หก5461</option>
                  <option value="ฟห6546">ฟห6546</option>
                  <option value="32ปป4687">32ปป4687</option>
                  <option value="44ปด9874">44ปด9874</option>
                  <option value="หท4621">หท4621</option>
                  <option value="สท1354">สท1354</option>
                  <option value="ทส4873">ทส4873</option>
                  <option value="8อป3487">8อป3487</option>
                  <option value="หก4798">หก4798</option>
                  <option value="ผป4687">ผป4687</option>
                  <option value="98ผป9845">98ผป9845</option>
                  <option value="21ปท3246">21ปท3246</option>
                  <option value="97กห3215">97กห3215</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ID CARD :</CFormLabel>
              <CFormInput type="text" value={ID_Card} onChange={(e) => setID_Card(e.target.value)} style={{ width: '200px' }} placeholder="กรอกID-CARD" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PIN :</CFormLabel>
              <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder="กรอก PIN" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>USERNAME :</CFormLabel>
              <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Username" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PASSWORD :</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Password" />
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
      {/* MODAL - QR code */}
      <CModal visible={qrCodeModalVisible} onClose={closeQrCodeModal} size="lg" >
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white' , padding: '10px 10px', display: 'flex', alignItems: 'center'}} className = "position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{selectedUserForQr ? `QR Code  (${selectedUserForQr.NAME})` : 'QR Code'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeQrCodeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px'}} />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <div ref={qrCodeRef} style={{ position: 'relative' }}>
          {qrCodeData && <QRCodeSVG className='QRCode' value={qrCodeData} style={{ width: '30vw', height: '30vw' }} />}
        </div>

        <div style={{ position: 'absolute', bottom: '10px', right: '10px', display: 'flex', gap: '10px' }}>
          <CIcon icon={cilCloudDownload} onClick={handleDownloadQRCode} style={{ width: '25px', height: '25px' , cursor: 'pointer'}}/> {/* ไอคอนดาวน์โหลด */}
        </div>
        </CModalBody>
      </CModal>
    </CRow>
  );
};

export default SmartTable;