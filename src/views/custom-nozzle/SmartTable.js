import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect, CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilControl, cilX } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import FuelNozzle from '../../assets/images/FuelNozzle.svg'

const SmartTable = () => {
  const [visible, setVisible] = useState(false);
  const [nozzleCode, setNozzleCode] = useState('');
  const [nozzleName, setNozzleName] = useState('');
  const [ptsCode, setPtsCode] = useState('');
  const [fillmode, setFillMode] = useState('');
  const [pump, setPump] = useState('');
  const [nozzat, setNozzAt] = useState('');
  const [authmode, setAuthMode] = useState('');
  const [tank, setTank] = useState('');   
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
    let newPump = pump.trim()
    let newNozzAt = nozzat.trim()
    if (authmode === 'IDLE') {
      newPump = 'NULL'
      newNozzAt = 'NULL'
    }
    //ส่วน handle error
    if (!nozzleCode.trim()) {
      alert("กรุณากรอก CODE");
      return;
    }
    if (!nozzleName.trim()) {
      alert("กรุณากรอกชื่อหัวจ่าย");
      return;
    }
    if (!tank.trim()) {
      alert("กรุณาเลือกถัง");
      return;
    }
    if (!ptsCode.trim()) {
      alert("กรุณาเลือก PTS");
      return;
    }
    if (!fillmode.trim()) {
      alert("กรุณาเลือก Fill Mode");
      return;
    }
    if (!authmode.trim()) {
      alert("กรุณาเลือก Authorize Mode");
      return;
    }
    
    const newCode = nozzleCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
    const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    const newUser = {
      id: newId,
      CODE: newCode,
      NAME: nozzleName,
      TANK: tank,
      PTS_CODE: ptsCode,
      FILL_MODE: fillmode,
      AUTHORIZE_MODE: authmode,
      PUMP: newPump,
      NOZZLE_AT: newNozzAt,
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
    setNozzleCode(user.CODE);
    setNozzleName(user.NAME);
    setTank(user.TANK);
    setPtsCode(user.PTS_CODE || '');
    setFillMode(user.FILL_MODE || '');
    setAuthMode(user.AUTHORIZE_MODE || '');
    setPump(user.PUMP === 'NULL' ? '':user.PUMP);
    setNozzAt(user.NOZZLE_AT === 'NULL' ? '':user.NOZZLE_AT);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setNozzleCode('');
    setNozzleName('');
    setPtsCode('');
    setAuthMode('');
    setAuthMode('');
    setPump('');
    setNozzAt('')
    setFillMode('');
    setIsEditing(false);
    setEditingUser(null);
  };
  /*
  const handlePTSChange = (e) => {
    setDispPTS(e.target.value)
  }
  */
  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={FuelNozzle} alt="Nozzle Icon" className="nav-icon FuelNozzle-icon-title" style={{ fontSize: '20px', width: '20px', height: '20px' }}/>
            <strong>NOZZLE</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h5 style={{ margin: 0 }}>📋 รายการข้อมูล</h5>
              <CButton onClick={() => setVisible(true) }style={{ backgroundColor: '#5856D6'}}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span></CButton>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT NOZZLE' : 'NOZZLE SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={nozzleCode} onChange={(e) => setNozzleCode(e.target.value)} style={{ width: '200px' }} placeholder="กรุณากรอก CODE" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={nozzleName} onChange={(e) => setNozzleName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อหัวจ่าย" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือกถัง</option>
                <option value='ถังน้ำมันเบนซิน 95'>ถังน้ำมันเบนซิน 95</option>
                <option value='ถังน้ำมันดีเซล'>ถังน้ำมันดีเซล</option>
                <option value='ถังน้ำมันแก๊สโซฮอล์ 91'>ถังน้ำมันแก๊สโซฮอล์ 91</option>
                <option value='ถังน้ำมันเบนซิน 91'>ถังน้ำมันเบนซิน 91</option>
                <option value='ถังน้ำมัน E85'>ถังน้ำมัน E85</option>
                <option value='ถังน้ำมันแก๊สโซฮอล์ E20'>ถังน้ำมันแก๊สโซฮอล์ E20</option>
                <option value='ถังน้ำมันเบนซิน 95 สำรอง'>ถังน้ำมันเบนซิน 95 สำรอง</option>
                <option value='ถังน้ำมันเบนซิน 95 สำรอง'>ถังน้ำมันแก๊สโซฮอล์ 95</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS Code :</CFormLabel>
              <CFormSelect value={ptsCode} onChange={(e) => setPtsCode(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก PTS</option>
                <option value='PT001'>PT001</option>
                <option value='PT002'>PT002</option>
                <option value='PT003'>PT003</option>
                <option value='PT004'>PT004</option>
                <option value='PT005'>PT005</option>
                <option value='PT006'>PT006</option>
                <option value='PT007'>PT007</option>
                <option value='PT008'>PT008</option>
                <option value='PT009'>PT009</option>
                <option value='PT010'>PT010</option>
                <option value='PT011'>PT011</option>
                <option value='PT012'>PT012</option>
                <option value='PT013'>PT013</option>
                <option value='PT014'>PT014</option>
                <option value='PT015'>PT015</option>
                <option value='PT016'>PT016</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>FILL_MODE :</CFormLabel>
              <CFormSelect value={fillmode} onChange={(e) => setFillMode(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก FILL_MODE</option>
                <option value="VOLUME">VOLUME</option>
                <option value="AMOUNT">AMOUNT</option>
                <option value="SYSTEM">SYSTEM</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>AUTH_MODE :</CFormLabel>
              <CFormSelect value={authmode} onChange={(e) => setAuthMode(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก AUTH_MODE</option>
                <option value="IDLE">IDLE</option>
                <option value="AUTO">AUTO</option>
                <option value="NOZZLE">NOZZLE</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PUMP :</CFormLabel>
              <CFormSelect value={pump} onChange={(e) => setPump(e.target.value)} style={{ width: '200px' }} disabled={authmode === 'IDLE'}>
              <option value="">เลือก Pump</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>
                <option value="7">7</option>
                <option value="8">8</option>
                <option value="9">9</option>
                <option value="10">10</option>
                <option value="11">11</option>
                <option value="12">12</option>
                <option value="13">13</option>
                <option value="14">14</option>
                <option value="15">15</option>
                <option value="16">16</option>
              </CFormSelect>
            </div>
          

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NOZZLE_AT :</CFormLabel>
              <CFormSelect value={nozzat} onChange={(e) => setNozzAt(e.target.value)} style={{ width: '200px' }} disabled={authmode === 'IDLE'}>
              <option value="">Nozzle-At</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>  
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



