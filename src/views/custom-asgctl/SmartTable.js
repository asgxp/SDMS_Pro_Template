import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect, CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilControl, cilPrint, cilX } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'

const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [ctlCode, setCtlCode] = useState('');
  const [ctlName, setCtlName] = useState('');
  const [branch, setBranch] = useState('');
  const [ctlMode, setCtlMode] = useState('');
  const [ctlID, setCtlID] = useState('');
  const [comport, setComport] = useState('');
  const [address, setAddress] = useState('');   
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const columns = [
    { header: 'CODE', key: 'CODE', width: 10 },
    { header: 'CONTROLLER', key: 'CONTROLLER', width: 15 },
    { header: 'BRANCH', key: 'BRANCH', width: 25 },
    { header: 'CTL_MODE', key: 'CTL_MODE', width: 15 },
    { header: 'CTL_ID', key: 'CTL_ID', width: 15 },
    { header: 'COMPORT', key: 'COMPORT', width: 15 },
    { header: 'ADDRESS', key: 'ADDRESS', width: 30 },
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

  const addOrUpdateData = () => {
    //ส่วนทำค่า NULL ใหเ PTSID และ Comport
    let newCtlID = ctlID.trim()
    let newComport = comport
    if (ctlMode === 'Websocket') {
      newComport = 'NULL'
    }
    if (ctlMode === 'Comport') {
      newCtlID = 'NULL'
    }
    //ส่วน handle error
    if (!ctlCode.trim()) {
      alert("กรุณากรอก CODE");
      return;
    }
    if (!ctlName.trim()) {
      alert("กรุณากรอกชื่อ Controller");
      return;
    }
    if (!branch.trim()) {
      alert("กรุณาเลือกสาขา");
      return;
    }
    if (!ctlMode.trim()) {
      alert("กรุณาเลือก CTL Mode");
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
      CONTROLLER: ctlName,
      BRANCH: branch,
      CTL_MODE: ctlMode,
      CTL_ID: newCtlID,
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

  const openAddModal = () => {
    setCtlMode('Websocket');
    setVisible(true)
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setCtlCode(user.CODE);
    setCtlName(user.CONTROLLER);
    setBranch(user.BRANCH || '');
    setCtlMode(user.CTL_MODE || '');
    setCtlID(user.CTL_ID === 'NULL' ? '':user.CTL_ID);
    setComport(user.COMPORT === 'NULL' ? '':user.COMPORT);
    setAddress(user.ADDRESS);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setCtlCode('');
    setCtlName('');
    setBranch('');
    setCtlMode('');
    setCtlID('');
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
              <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_PTS?.includes('W')) {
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT CONTROLLER' : 'CONTROLLER SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={ctlCode} onChange={(e) => setCtlCode(e.target.value)} style={{ width: '200px' }} placeholder="กรุณากรอก CODE" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CONTROLLER :</CFormLabel>
              <CFormInput type="text" value={ctlName} onChange={(e) => setCtlName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อ Controller" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือกสาขา</option>
                <option value='สาขาปตท.สุขุมวิท'>สาขาปตท.สุขุมวิท</option>
                <option value='สาขาบางจาก เพลินจิต'>สาขาบางจาก เพลินจิต</option>
                <option value='สาขาเชลล์ สีลม'>สาขาเชลล์ สีลม</option>
                <option value='สาขาเอสโซ่ พระราม9'>สาขาเอสโซ่ พระราม9</option>
                <option value='สาขาคาลเท็กซ์ เจริญกรุง'>สาขาคาลเท็กซ์ เจริญกรุง</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CTL_MODE :</CFormLabel>
              <CFormSelect value={ctlMode} onChange={(e) => setCtlMode(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือก CTL_Mode</option>
                <option value="Comport">Comport</option>
                <option value="Websocket">Websocket</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CTL_ID :</CFormLabel>
              <CFormInput type="text" value={ctlID} onChange={(e) => setCtlID(e.target.value)} style={{ width: '200px' }} placeholder="กรอก CTL-ID" disabled={ctlMode === 'Comport'}/>
            </div>
          

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMPORT :</CFormLabel>
              <CFormSelect value={comport} onChange={(e) => setComport(e.target.value)} style={{ width: '200px' }} disabled={ctlMode === 'Websocket'}>
              <option value="" disabled>เลือก Port</option>
                <option value="Com1">Com1</option>
                <option value="Com2">Com2</option>
                <option value="Com3">Com3</option>
                <option value="Com4">Com4</option>
                <option value="Com5">Com5</option>
                <option value="Com6">Com6</option>
                
              </CFormSelect>
            </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ADDRESS :</CFormLabel>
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



