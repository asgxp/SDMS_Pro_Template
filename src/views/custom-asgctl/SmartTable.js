import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect, CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilControl, cilX } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js

const SmartTable = () => {
  const [visible, setVisible] = useState(false);
  const [ctlCode, setCTLCode] = useState('');
  const [ctlName, setCTLName] = useState('');
  const [branch, setBranch] = useState('');
  const [ptsmod, setPtsMod] = useState('');
  const [ptsID, setPtsID] = useState('');
  const [comport, setComport] = useState('');
  const [address, setAddress] = useState('');   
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
    //ส่วนทำค่า NULL ใหเ PTSID และ Comport
    let newPtsID = ptsID.trim()
    let newComport = comport
    if (ptsmod === 'Websocket') {
      newComport = 'NULL'
    }
    if (ptsmod === 'Comport') {
      newPtsID = 'NULL'
    }
    //ส่วน handle error
    if (!ctlCode.trim()) {
      alert("กรุณากรอก CODE");
      return;
    }
    if (!ctlName.trim()) {
      alert("กรุณากรอกชื่อหัวจ่าย");
      return;
    }
    if (!branch.trim()) {
      alert("กรุณาเลือกสาขา");
      return;
    }
    if (!ptsmod.trim()) {
      alert("กรุณาเลือก PTS mod");
      return;
    }
    if (!address.trim()) {
      alert("กรุณาระบุที่อยู่");
      return;
    }

    const newCode = ctlCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
    const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    const newUser = {
      id: newId,
      CODE: newCode,
      DISPENSER: ctlName,
      BRANCH: branch,
      PTS_MOD: ptsmod,
      PTS_ID: newPtsID,
      COMPORT: newComport,
      ADDRESS: address,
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
    setCTLCode(user.CODE);
    setCTLName(user.DISPENSER);
    setBranch(user.PTS_CODE || '');
    setPtsMod(user.PTS_MOD || '');
    setPtsID(user.PTS_ID === 'NULL' ? '':user.PTS_ID);
    setComport(user.COMPORT === 'NULL' ? '':user.COMPORT);
    setAddress(user.ADDRESS);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setCTLCode('');
    setCTLName('');
    setBranch('');
    setPtsMod('');
    setPtsID('');
    setComport('');
    setAddress('');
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
            <CIcon icon={cilControl} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }}/>
            <strong>ASG Controller</strong>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT CONTROLLER' : 'CONTROLLER SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={ctlCode} onChange={(e) => setCTLCode(e.target.value)} style={{ width: '200px' }} placeholder="กรุณากรอก CODE" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>DISPENSER :</CFormLabel>
              <CFormInput type="text" value={ctlName} onChange={(e) => setCTLName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อหัวจ่าย" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือกสาขา</option>
                <option value='สาขาปตท.สุขุมวิท'>สาขาปตท.สุขุมวิท</option>
                <option value='สาขาบางจาก เพลินจิต'>สาขาบางจาก เพลินจิต</option>
                <option value='สาขาเชลล์ สีลม'>สาขาเชลล์ สีลม</option>
                <option value='สาขาเอสโซ่ พระราม9'>สาขาเอสโซ่ พระราม9</option>
                <option value='สาขาคาลเท็กซ์ เจริญกรุง'>สาขาคาลเท็กซ์ เจริญกรุง</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS_MOD :</CFormLabel>
              <CFormSelect value={ptsmod} onChange={(e) => setPtsMod(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก PTS_Mod</option>
                <option value="Comport">Comport</option>
                <option value="Websocket">Websocket</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS_ID :</CFormLabel>
              <CFormInput type="text" value={ptsID} onChange={(e) => setPtsID(e.target.value)} style={{ width: '200px' }} placeholder="กรอก PTS-ID" disabled={ptsmod === 'Comport'}/>
            </div>
          

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>COMPORT :</CFormLabel>
              <CFormSelect value={comport} onChange={(e) => setComport(e.target.value)} style={{ width: '200px' }} disabled={ptsmod === 'Websocket'}>
              <option value="">เลือก Port</option>
                <option value="Com1">Com1</option>
                <option value="Com2">Com2</option>
                <option value="Com3">Com3</option>
                <option value="Com4">Com4</option>
                <option value="Com5">Com5</option>
                <option value="Com6">Com6</option>
                
              </CFormSelect>
            </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>ADDRESS :</CFormLabel>
            <CFormTextarea value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }}  placeholder="กรอกที่อยู่"/>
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



