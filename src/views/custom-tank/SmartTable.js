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
  const [ctlCode, setCtlCode] = useState('');
  const [probe, setProbe] = useState('');
  const [capacity, setCapacity] = useState('');
  const [tankType, setTankType] = useState('');
  const [vertical, setVertical] = useState('')
  const [horizontal, setHorizontal] = useState('')
  const [length, setLength] = useState('')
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

const addOrUpdateData = () => {
  //if (!deptName.trim()) return;
  if (!tankCode.trim()) {
    alert("กรุณากรอก CODE");
    return;
  }
  if (!ctlCode.trim()) {
    alert("กรุณาเลือก CTL");
    return;
  }
  if (!tankName.trim()) {
    alert("กรุณากรอกชื่อแทงค์");
    return;
  }
  if (!probe.trim()) {
    alert("กรุณากรอก Probe-ID");
    return;
  }
  if (!capacity.trim()) {
    alert("กรุณากรอกขนาดแทงค์");
    return;
  }
  if (isNaN(capacity)) {
    alert("กรุณากรอกขนาดแทงค์เป็นตัวเลข");
    return;
  }
  if (!heightAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเกิน");
    return;
  }
  if (isNaN(heightAlarm)) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเกินเป็นตัวเลขเท่านั้น");
    return;
  }
  if (!heightAlert.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนน้ำมันสูง");
    return;
  }
  if (isNaN(heightAlert)) {
    alert("กรอกเลขน้ำมันที่เตือนน้ำมันสูงเป็นตัวเลขเท่านั้น");
    return;
  }
  if (!lowAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกิน");
    return;
  }
  if (isNaN(lowAlarm)) {
    alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกินเป็นตัวเลขเท่านั้น");
    return;
  }
  if (!lowAlert.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเริ่มน้อย");
    return;
  }
  if (isNaN(lowAlert)) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเริ่มน้อยเป็นตัวเลขเท่านั้น");
    return;
  }

  const newCode = tankCode.trim();
  const newVolume = parseInt(capacity) - 1000 //คำนวณ volume จาก capacity
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    CTL_CODE: ctlCode,
    NAME: tankName,
    PROBE_ID: probe,
    CAPACITY: capacity,
    VOLUME: newVolume.toString(),
    TYPE: tankType,
    VERTICAL: vertical,
    HORIZONTAL: horizontal,
    LENGTH: length,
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
    setCtlCode(user.CTL_CODE || '')
    setTankName(user.NAME);
    setProbe(user.PROBE_ID);
    setCapacity(user.CAPACITY);
    setTankType(user.TYPE || '');
    setVertical(user.VERTICAL)
    setHorizontal(user.HORIZONTAL)
    setLength(user.LENGTH)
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
    setCtlCode('')
    setTankName('');
    setProbe('');
    setCapacity('');
    setTankType('');
    setVertical('')
    setHorizontal('')
    setLength('')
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
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT TANK' : 'TANK SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={tankCode} onChange={(e) => setTankCode(e.target.value)} style={{ width: '200px' , marginRight: '-30px' }} placeholder="กรอก CODE" />
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK_NAME :</CFormLabel>
              <CFormInput type="text" value={tankName} onChange={(e) => setTankName(e.target.value)} style={{ width: '245px' }} placeholder="กรอกชื่อแทงค์"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>CTL_CODE :</CFormLabel>
              <CFormSelect value={ctlCode} onChange={(e) => setCtlCode(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก CTL</option>
                  <option value="CTL01">CTL01</option>
                  <option value="CTL02">CTL02</option>
                  <option value="CTL03">CTL03</option>
                  <option value="CTL04">CTL04</option>
                  <option value="CTL05">CTL05</option>
                  <option value="CTL06">CTL06</option>
                  <option value="CTL07">CTL07</option>
                  <option value="CTL08">CTL08</option>
                  <option value="CTL09">CTL09</option>
                  <option value="CTL10">CTL10</option>
                  <option value="CTL11">CTL11</option>
                  <option value="CTL12">CTL12</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PROBE_ID :</CFormLabel>
              <CFormInput type="text" value={probe} onChange={(e) => setProbe(e.target.value)} style={{ width: '265px' }} placeholder="ใส่ Probe-ID"/>
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>CAPACITY (L) :</CFormLabel>
              <CFormInput type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="กรอกความจุ"/>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK TYPE :</CFormLabel>
              <CFormSelect value={tankType} onChange={(e) => setTankType(e.target.value)} style={{ width: '255px' }} >
                  <option value="แทงค์แนวนอน">แทงค์แนวนอน</option>
                  <option value="แทงค์แนวตั้ง">แทงค์แนวตั้ง</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>VERTICAL (MM) :</CFormLabel>
              <CFormInput type="text" value={vertical} onChange={(e) => setVertical(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder="เส้นผ่านศูนย์กลางแนวตั้ง"/>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>HORIZONTAL (MM) :</CFormLabel>
              <CFormInput type="text" value={horizontal} onChange={(e) => setHorizontal(e.target.value)} style={{ width: '200px' }} placeholder="เส้นผ่านศูนย์กลางแนวนอน"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK LENGTH (MM) :</CFormLabel>
              <CFormInput type="text" value={length} onChange={(e) => setLength(e.target.value)} style={{ width: '200px' }} placeholder="ความยาวแทงค์"/>

              </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMP_OIL (MM) :</CFormLabel>
              <CFormInput type="text" value={compOil} onChange={(e) => setCompOil(e.target.value)} style={{ width: '200px' , marginRight: '15px'}} placeholder="ความสูงน้ำมัน"/>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMP_WATER (MM) :</CFormLabel>
              <CFormInput type="text" value={compWater} onChange={(e) => setCompWater(e.target.value)} style={{ width: '185px' }} placeholder="ความสูงน้ำ"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>HEIGHT_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={heightAlarm} onChange={(e) => setHeightAlarm(e.target.value)} style={{ width: '200px', marginRight: '10px'  }} placeholder="เตือนน้ำมันเกิน"/>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>HEIGHT_ALERT (L) :</CFormLabel>
              <CFormInput type="text" value={heightAlert} onChange={(e) => setHeightAlert(e.target.value)} style={{ width: '200px' }} placeholder="เตือนน้ำมันสูง"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>LOW_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={lowAlarm} onChange={(e) => setLowAlarm(e.target.value)} style={{ width: '200px' , marginRight: '-12px'  }} placeholder="เตือนน้ำมันน้อยเกิน"/>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>LOW_ALERT (L) :</CFormLabel>
              <CFormInput type="text" value={lowAlert} onChange={(e) => setLowAlert(e.target.value)} style={{ width: '220px' }} placeholder="เตือนน้ำมันเริ่มน้อย"/>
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