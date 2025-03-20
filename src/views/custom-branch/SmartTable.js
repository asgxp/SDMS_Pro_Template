import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilUser, cilLocationPin } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js

const SmartTable = () => {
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
  const [continues, setContinues] = useState('');
  const [newJob, setNewJob] = useState('');
  const [confirm, setConfirm] = useState('');
  const [cancel, setCancel] = useState('');
  const [miles, setMiles] = useState('');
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
  if (!branchName.trim()) {
    alert("กรุณากรอกชื่อสาขา");
    return;
  }
  if (!address.trim()) {
    alert("กรุณากรอกที่อยู๋");
    return;
  }
  if (!system.trim()) {
    alert("กรุณาเลือกระบบ");
    return;
  }
  if (!nozzle.trim()) {
    alert("อนุญาตแก้ไข nozzle หรือไม่");
    return;
  }
  if (!reset.trim()) {
    alert("สามารถแตะบัตรใหม่ได้หรือไม่");
    return;
  }
  if (!continues.trim()) {
    alert("สามารถเติมต่อได้หรือไม่");
    return;
  }
  if (!newJob.trim()) {
    alert("เลือกโหมดสร้าง Job");
    return;
  }
  if (!confirm.trim()) {
    alert("เลือกรูปแบบการแตะบัตร");
    return;
  }
  if (!cancel.trim()) {
    alert("อนุญาตให้ cancel การเติมได้หรือไม่");
    return;
  }
  if (!miles.trim()) {
    alert("เลือกรูปแบบการบันทึกเลขไมล์");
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
    CONTINUE: continues,
    NEWJOB: newJob,
    CONFIRM: confirm,
    CANCEL: cancel,
    MILES: miles,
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
    setBranchCode(user.CODE);
    setBranchName(user.NAME);
    setDescription(user.DESCRIPTION);
    setAddress(user.ADDRESS)
    setReceiptHead(user.RECEIPT_HEAD);
    setReceiptEnd(user.RECEIPT_END);
    setSystem(user.SYSTEM || '');
    setNozzle(user.NOZZLE || '');
    setReset(user.RESET || '');
    setContinues(user.CONTINUE || '');
    setNewJob(user.NEWJOB || '');
    setConfirm(user.CONFIRM || '');
    setCancel(user.CANCEL || '');
    setMiles(user.MILES || '');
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
    setContinues('');
    setNewJob('');
    setConfirm('');
    setCancel('');
    setMiles('');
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT BRANCH' : 'BRANCH SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>BRANCH :</CFormLabel>
              <CFormInput type="text" value={branchName} onChange={(e) => setBranchName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อสาขา" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="ราบละเอียดสาขา" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>ADDRESS :</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }} placeholder="กรอกที่อยู่สาขา" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>RECEIPT_HEAD :</CFormLabel>
              <CFormInput type="text" value={receiptHead} onChange={(e) => setReceiptHead(e.target.value)} style={{ width: '200px' }} placeholder="กรอกหัวใบเสร็จ" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>RECEIPT_END :</CFormLabel>
              <CFormTextarea type="text" value={receiptEnd} onChange={(e) => setReceiptEnd(e.target.value)} style={{ width: '200px' }} placeholder="กรอกท้ายใบเสร็จ" />
            </div>
     
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>SYSTEM :</CFormLabel>
              <CFormSelect value={system} onChange={(e) => setSystem(e.target.value)} style={{ width: '200px' }}>
                <option value="">เลือกระบบที่ใช้</option>
                  <option value="SDMS">SDMS</option>
                  <option value="POS">POS</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NOZZLE :</CFormLabel>
              <CFormSelect value={nozzle} onChange={(e) => setNozzle(e.target.value)} style={{ width: '200px' }}>
                <option value="">รูปแบบแก้ Nozzle</option>
                  <option value="อนุญาตแก้ไข">อนุญาตแก้ไข</option>
                  <option value="ไม่อนุญาต">ไม่อนุญาต</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>RESET :</CFormLabel>
              <CFormSelect value={reset} onChange={(e) => setReset(e.target.value)} style={{ width: '200px' }}>
                <option value="">อนุญาตแตะบัตรใหม่</option>
                  <option value="แตะบัตรเติมใหม่ได้">แตะบัตรเติมใหม่ได้</option>
                  <option value="ไม่อนุญาต">ไม่อนุญาต</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>JOB CONTINUE :</CFormLabel>
              <CFormSelect value={continues} onChange={(e) => setContinues(e.target.value)} style={{ width: '200px' }}>
                <option value="">การอนุญาตเติมต่อ</option>
                  <option value="อนุญาตเติมต่อ">อนุญาตเติมต่อ</option>
                  <option value="ไม่อนุญาต">ไม่อนุญาต</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NEWJOB :</CFormLabel>
              <CFormSelect value={newJob} onChange={(e) => setNewJob(e.target.value)} style={{ width: '200px' }}>
                <option value="">การสร้างงานใหม่</option>
                  <option value="สั่งผ่าน KIOSK ได้">สั่งผ่าน KIOSK ได้</option>
                  <option value="Admin เท่านั้น">Admin เท่านั้น</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CONFIRM :</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(e.target.value)} style={{ width: '200px' }}>
                <option value="">รูปแบบการแตะบัตร</option>
                  <option value="รถ">รถ</option>
                  <option value="คนขับ">คนขับ</option>
                  <option value="รถ-คนขับ">รถ-คนขับ</option>
                  <option value="คนขับ-รถ">คนขับ-รถ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CANCEL :</CFormLabel>
              <CFormSelect value={cancel} onChange={(e) => setCancel(e.target.value)} style={{ width: '200px' }}>
                <option value="">การยกเลิกการเติม</option>
                  <option value="อนุญาตให้ยกเลิก">อนุญาตให้ยกเลิก</option>
                  <option value="ห้ามยกเลิกการเติม">ห้ามยกเลิกการเติม</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CHECK MILES :</CFormLabel>
              <CFormSelect value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '200px' }}>
                <option value="">การบันทึกไมล์</option>
                  <option value="ไม่จำเป็น">ไม่จำเป็น</option>
                  <option value="Admin">Admin</option>
                  <option value="คนขับ">คนขับ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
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