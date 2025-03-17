import React, { useState, useEffect } from 'react';
import { useRef, useCallback } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilWc, cilCheckAlt, cilShareAlt, cilCloudDownload } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { QRCodeSVG } from 'qrcode.react';

const SmartTable = () => {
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

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };

  const openQrCodeModal = (code) => {
    setQrCodeData(code)
    setQrCodeModalVisible(true)
  }

  const closeQrCodeModal = () => {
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
    alert("กรุณากรอกเลขรถ");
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
    setTruckNum(user.TRUCK_NUM);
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
      link.download = "qrcode.png";
      link.href = canvas.toDataURL("image/png", 1.0); // ใช้คุณภาพสูงสุด (1.0)
      link.click();
    };
  }, [qrCodeData]);

  const handleShareQRCode = () => {
    const qrCodeUrl = qrCodeRef.current.querySelector("svg").outerHTML;
    const dataUri = 'data:image/svg+xml;base64,' + btoa(qrCodeUrl);
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(dataUri)}`;
    window.open(shareUrl, '_blank');
  };
  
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
              <h5 style={{ margin: 0 }}>📋 รายการข้อมูล</h5>
              <CButton onClick={() => setVisible(true) }style={{ backgroundColor: '#8A2BE2'}}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span></CButton>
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
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={empCode} onChange={(e) => setEmpCode(e.target.value)} style={{ width: '200px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อ" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={empDept} onChange={(e) => setEmpDept(e.target.value)} style={{ width: '200px' }}>
                <option value="">เลือกแผนก</option>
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
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>TRUCK_NUM :</CFormLabel>
              <CFormInput type="text" value={truckNum} onChange={(e) => setTruckNum(e.target.value)} style={{ width: '200px' }} placeholder="กรอกเลขรถ" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>ID CARD :</CFormLabel>
              <CFormInput type="text" value={ID_Card} onChange={(e) => setID_Card(e.target.value)} style={{ width: '200px' }} placeholder="กรอกID-CARD" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PIN :</CFormLabel>
              <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder="กรอก PIN" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>USERNAME :</CFormLabel>
              <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Username" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PASSWORD :</CFormLabel>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>QR Code</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeQrCodeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px'}} />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <div ref={qrCodeRef} style={{ position: 'relative' }}>
          {qrCodeData && <QRCodeSVG className='QRCode' value={qrCodeData} style={{ width: '30vw', height: '30vw' }} />}
        </div>

        <div style={{ position: 'absolute', bottom: '10px', right: '10px', display: 'flex', gap: '10px' }}>
          <CIcon icon={cilShareAlt} onClick={handleShareQRCode} style={{ width: '25px', height: '25px' , cursor: 'pointer'}} /> {/* ไอคอนแชร์ */}
          <CIcon icon={cilCloudDownload} onClick={handleDownloadQRCode} style={{ width: '25px', height: '25px' , cursor: 'pointer'}}/> {/* ไอคอนดาวน์โหลด */}
        </div>
        </CModalBody>
      </CModal>
    </CRow>
  );
};

export default SmartTable;