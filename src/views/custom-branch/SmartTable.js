import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilUser, cilLocationPin, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'

const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [receiptHead, setReceiptHead] = useState('');
  const [receiptEnd, setReceiptEnd] = useState('');
  const [system, setSystem] = useState('');
  const [nozzle, setNozzle] = useState('');
  const [reset, setReset] = useState('');
  const [newJob, setNewJob] = useState('');
  const [confirm, setConfirm] = useState('');
  const [cancel, setCancel] = useState('');
  const [miles, setMiles] = useState('');
  const [expire, setExpire] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const columns = [
    { header: 'CODE', key: 'CODE', width: 10 },
    { header: 'NAME', key: 'NAME', width: 30 },
    { header: 'DESCRIPTION', key: 'DESCRIPTION', width: 35 },
    { header: 'ADDRESS', key: 'ADDRESS', width: 35 },
    { header: 'SYSTEM', key: 'SYSTEM', width: 15 },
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
  if (!branchName.trim()) {
    alert("กรุณากรอกชื่อสาขา");
    return;
  }
  if (!system.trim()) {
    alert("กรุณาเลือก System")
    return;
  }
  if (!miles.trim()) {
    alert("กรุณาเลือกว่าบันทึกเลขไมล์โดยใคร")
    return;
  }
  if (!expire.trim()) {
    alert("กรุณากำหนดระยะเวลาหมดอายุ")
    return;
  }
  if (isNaN(expire)) {
    alert("กรุณากำหนดระยะเวลาหมดอายุเป็นตัวเลข")
    return;
  }

  const newCode = branchCode.trim() ? branchCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    NAME: branchName,
    DESCRIPTION: description,
    ADDRESS: address,
    RECEIPT_HEAD: receiptHead,
    RECEIPT_END: receiptEnd,
    SYSTEM: system,
    NOZZLE: nozzle,
    RESET: reset,
    NEWJOB: newJob,
    CONFIRM: confirm,
    CANCEL: cancel,
    MILES: miles,
    EXPIRE: expire,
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
    setSystem('SDMS');
    setNozzle('Admin');
    setReset('อนุญาตแตะบัตรเติมต่อ');
    setNewJob('Admin');
    setConfirm('รถ');
    setCancel('อนุญาตให้ยกเลิกการเติม');
    setMiles('ไม่จำเป็น');
    setExpire('300');
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setBranchCode(user.CODE);
    setBranchName(user.NAME);
    setDescription(user.DESCRIPTION);
    setAddress(user.ADDRESS)
    setReceiptHead(user.RECEIPT_HEAD);
    setReceiptEnd(user.RECEIPT_END);
    setSystem(user.SYSTEM || '');
    setNozzle(user.NOZZLE || '');
    setReset(user.RESET || '');
    setNewJob(user.NEWJOB || '');
    setConfirm(user.CONFIRM || '');
    setCancel(user.CANCEL || '');
    setMiles(user.MILES || '');
    setExpire(user.EXPIRE);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setBranchCode('');
    setBranchName('');
    setDescription('');
    setAddress('')
    setReceiptHead('');
    setReceiptEnd('');
    setSystem('');
    setNozzle('');
    setReset('');
    setNewJob('');
    setConfirm('');
    setCancel('');
    setMiles('');
    setExpire('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilLocationPin} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>BRANCH</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPM_Branch?.includes('W')) {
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
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT BRANCH' : 'BRANCH SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormInput type="text" value={branchName} onChange={(e) => setBranchName(e.target.value)} style={{ width: '210px' }} placeholder="กรอกชื่อสาขา" />
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '23px', fontWeight: '500' }}>RECEIPT_HEAD :</CFormLabel>
              <CFormInput type="text" value={receiptHead} onChange={(e) => setReceiptHead(e.target.value)} style={{ width: '170px' }} placeholder="กรอกหัวใบเสร็จ" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '210px' }} placeholder="รายละเอียดสาขา" />
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '14px', fontWeight: '500' }}>RECEIPT_END :</CFormLabel>
              <CFormTextarea type="text" value={receiptEnd} onChange={(e) => setReceiptEnd(e.target.value)} style={{ width: '180px' }} placeholder="กรอกท้ายใบเสร็จ" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>ADDRESS :</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '210px' }} placeholder="กรอกที่อยู่สาขา" />
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', marginLeft: '-25px' , fontWeight: '500' }}>SYSTEM :</CFormLabel>
              <CFormSelect value={system} onChange={(e) => setSystem(e.target.value)} style={{ width: '217px' }}>
                <option value="" disabled>เลือกระบบที่ใช้</option>
                  <option value="SDMS">SDMS</option>
                  <option value="POS">POS</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>CHANGE NOZZLE :</CFormLabel>
              <CFormSelect value={nozzle} onChange={(e) => setNozzle(e.target.value)} style={{ width: '210px' }}>
                <option value="" disabled>เลือกมือจ่าย</option>
                  <option value="Admin">Admin</option>
                  <option value="Kiosk">Kiosk</option>
                  <option value="All">All</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '-7px', fontWeight: '500' }}>JOB RESET :</CFormLabel>
              <CFormSelect value={reset} onChange={(e) => setReset(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>การแตะบัตรใหม่</option>
                  <option value="Allowed">Allowed</option>
                  <option value="Not-Allowed">Not-Allowed</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>


            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>CREATE NEWJOB :</CFormLabel>
              <CFormSelect value={newJob} onChange={(e) => setNewJob(e.target.value)} style={{ width: '210px' }}>
                <option value="" disabled>การสร้างงานใหม่</option>
                  <option value="Admin">Admin</option>
                  <option value="Kiosk">Kiosk</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>CONFIRM MODE :</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(e.target.value)} style={{ width: '165px' }}>
                <option value="" disabled>รูปแบบการแตะบัตร</option>
                  <option value="รถ">รถ</option>
                  <option value="คนขับ">คนขับ</option>
                  <option value="รถ-คนขับ">รถ-คนขับ</option>
                  <option value="คนขับ-รถ">คนขับ-รถ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>


            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>FUELING CANCEL :</CFormLabel>
              <CFormSelect value={cancel} onChange={(e) => setCancel(e.target.value)} style={{ width: '210px' }}>
                <option value="" disabled>การยกเลิกการเติม</option>
                  <option value="Allowed">Allowed</option>
                  <option value="Not-Allowed">Not-Allowed</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '13px', fontWeight: '500' }}>CHECK MILES :</CFormLabel>
              <CFormSelect value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '185px' }}>
                <option value="" disabled>การบันทึกไมล์</option>
                  <option value="No-need">No-need</option>
                  <option value="Admin">Admin</option>
                  <option value="Kiosk">Kiosk</option>
                  <option value="All">All</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>



            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px', fontWeight: '500' }}>JOB EXPIRE :</CFormLabel>
              <CFormInput type="text" value={expire} onChange={(e) => setExpire(e.target.value)} style={{ width: '70px' }} placeholder="กำหนดเวลาหมดอายุ" />
              <CFormLabel style={{ width: '40px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '0px', fontWeight: '500' }}>SEC</CFormLabel>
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