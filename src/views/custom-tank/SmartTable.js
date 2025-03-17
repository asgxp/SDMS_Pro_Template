import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faToiletsPortable } from '@fortawesome/free-solid-svg-icons';

const SmartTable = () => {
  const [visible, setVisible] = useState(false);
  const [tankCode, setTankCode] = useState('');
  const [tankName, setTankName] = useState('');
  const [ptsCode, setPtsCode] = useState('');
  const [probe, setProbe] = useState('');
  const [capacity, setCapacity] = useState('');
  const [compOil, setCompOil] = useState('');
  const [compWater, setCompWater] = useState('');
  const [heightAlarm, setHeightAlarm] = useState('');
  const [heightAlert, setHeightAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [lowAlert, setLowAlert] = useState('');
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
  if (!tankCode.trim()) {
    alert("กรุณากรอก CODE");
    return;
  }
  if (!ptsCode.trim()) {
    alert("กรุณาเลือก PTS");
    return;
  }
  if (!tankName.trim()) {
    alert("กรุณากรอกชื่อถัง");
    return;
  }
  if (!probe.trim()) {
    alert("กรุณากรอก Probe-ID");
    return;
  }
  if (!capacity.trim()) {
    alert("กรุณากรอกขนาดถัง");
    return;
  }
  if (!compOil.trim()) {
    alert("กรอกระดับความสูงน้ำมัน");
    return;
  }
  if (!compWater.trim()) {
    alert("กรอกระดับความสูงน้ำ");
    return;
  }
  if (!heightAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่แสดงการล้น");
    return;
  }
  if (!heightAlert.trim()) {
    alert("กรอกเลขน้ำมันที่แสดงการเตือน");
    return;
  }
  if (!lowAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่แสดงว่าน้อยเกิน");
    return;
  }
  if (!lowAlert.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกิน");
    return;
  }

  const newCode = tankCode.trim();
  const newVolume = parseInt(capacity) - 1000 //คำนวณ volume จาก capacity
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    PTS_CODE: ptsCode,
    NAME: tankName,
    PROBE_ID: probe,
    CAPACITY: capacity,
    VOLUME: newVolume.toString(),
    COMP_OIL: compOil,
    COMP_WATER: compWater,
    HEIGHTALARM: heightAlarm,
    HEIGHTALERT: heightAlert,
    LOWALARM: lowAlarm,
    LOWALERT: lowAlert,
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
    setTankCode(user.CODE);
    setPtsCode(user.PTS_CODE || '')
    setTankName(user.NAME);
    setProbe(user.PROBE_ID);
    setCapacity(user.CAPACITY);
    setCompOil(user.COMP_OIL);
    setCompWater(user.COMP_WATER);
    setHeightAlarm(user.HEIGHTALARM);
    setHeightAlert(user.HEIGHTALERT);
    setLowAlarm(user.LOWALARM);
    setLowAlert(user.LOWALERT);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setTankCode('');
    setPtsCode('')
    setTankName('');
    setProbe('');
    setCapacity('');
    setCompOil('');
    setCompWater('');
    setHeightAlarm('');
    setHeightAlert('');
    setLowAlarm('');
    setLowAlert('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FontAwesomeIcon icon={faToiletsPortable} className="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>TANK</strong>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT TANK' : 'TANK SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={tankCode} onChange={(e) => setTankCode(e.target.value)} style={{ width: '120px' }} placeholder="กรอก CODE" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS_CODE :</CFormLabel>
              <CFormSelect value={ptsCode} onChange={(e) => setPtsCode(e.target.value)} style={{ width: '120px' }}>
                <option value="">เลือก PTS</option>
                  <option value="PT001">PT001</option>
                  <option value="PT002">PT002</option>
                  <option value="PT003">PT003</option>
                  <option value="PT004">PT004</option>
                  <option value="PT005">PT005</option>
                  <option value="PT006">PT006</option>
                  <option value="PT007">PT007</option>
                  <option value="PT008">PT008</option>
                  <option value="PT009">PT009</option>
                  <option value="PT010">PT010</option>
                  <option value="PT011">PT011</option>
                  <option value="PT012">PT012</option>
                  <option value="PT013">PT013</option>
                  <option value="PT014">PT014</option>
                  <option value="PT015">PT015</option>
                  <option value="PT016">PT016</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div> 
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>TANK_NAME :</CFormLabel>
              <CFormInput type="text" value={tankName} onChange={(e) => setTankName(e.target.value)} style={{ width: '150px' }} placeholder="กรอกชื่อถัง"/>
            </div> 
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PROBE_ID :</CFormLabel>
              <CFormInput type="text" value={probe} onChange={(e) => setProbe(e.target.value)} style={{ width: '120px' }} placeholder="ใส่ Probe-ID"/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CAPACITY :</CFormLabel>
              <CFormInput type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={{ width: '120px' }} placeholder="กรอกความจุ"/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>COMP_OIL :</CFormLabel>
              <CFormInput type="text" value={compOil} onChange={(e) => setCompOil(e.target.value)} style={{ width: '120px' }} placeholder="ความสูงน้ำมัน"/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>COMP_WATER :</CFormLabel>
              <CFormInput type="text" value={compWater} onChange={(e) => setCompWater(e.target.value)} style={{ width: '120px' }} placeholder="ความสูงน้ำ"/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>HEIGHT_ALARM :</CFormLabel>
              <CFormInput type="text" value={heightAlarm} onChange={(e) => setHeightAlarm(e.target.value)} style={{ width: '150px' }} placeholder="เขตน้ำมันล้น"/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>HEIGHT_ALERT :</CFormLabel>
              <CFormInput type="text" value={heightAlert} onChange={(e) => setHeightAlert(e.target.value)} style={{ width: '150px' }} placeholder="เตือนน้ำมันล้น"/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '130px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>LOW_ALARM :</CFormLabel>
              <CFormInput type="text" value={lowAlarm} onChange={(e) => setLowAlarm(e.target.value)} style={{ width: '130px' }} placeholder="เขตน้ำมันน้อย"/>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '130px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>LOW_ALERT :</CFormLabel>
              <CFormInput type="text" value={lowAlert} onChange={(e) => setLowAlert(e.target.value)} style={{ width: '130px' }} placeholder="เตือนน้ำมันน้อย"/>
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