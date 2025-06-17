import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilBeaker } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook


const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(true);
  const [stockCode, setStockCode] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [description, setDescription] = useState('');
  const [fuel, setFuel] = useState('');
  const [fuelBefore, setFuelBefore] = useState('');
  const [fuelCurrent, setFuelCurrent] = useState('');
  const [variant, setVariant] = useState('');
  const [editBy, setEditBy] = useState('')
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const formatNumber = (value) => {
  const number = parseFloat(value);
  if (isNaN(number)) return value;
  return number.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  };

  const branchList = [
    "สาขาปตท.สุขุมวิท",
    "สาขาบางจาก เพลินจิต",
    "สาขาเชลล์ สีลม",
    "สาขาเอสโซ่ พระราม9",
    "สาขาคาลเท็กซ์ เจริญกรุง",
  ]

  branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };

    useEffect(() => {
      if (fuelBefore && fuelCurrent && !isNaN(fuelBefore) && !isNaN(fuelCurrent)) {
        const calculatedVariant = parseFloat(fuelCurrent) - parseFloat(fuelBefore);
        setVariant(calculatedVariant.toFixed(2)); 
      } else {
        setVariant('');
      }
    }, [fuelBefore, fuelCurrent]); 

const getNextCode = () => {
  // หาค่า CODE ล่าสุดที่เป็นตัวเลข
  const lastCode = users
    .map(user => parseInt(user.CODE, 10))
    .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
    .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

  return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
};

const addOrUpdateData = () => {
  if(!branch.trim()){
    alert("กรุณาเลือกสาขา")
    return;
  }
  if(!tank.trim()){
    alert("กรุณาเลือกแทงค์")
    return;
  }
  if(!fuelCurrent.trim()){
    alert("กรุณากรอกปริมาณน้ำมันปัจจุบันในถัง")
    return;
  }
  if(isNaN(fuelCurrent)){
    alert("กรุณากรอกปริมาณน้ำมันเป็นตัวเลข")
    return;
  }
  const newCode = stockCode.trim() ? stockCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  
  const newUser = {

    id: newId,
    CODE: newCode,
    BRANCH: branch,
    TANK: tank,
    FUEL: fuel,
    DESCRIPTION: description,
    FUEL_BEFORE: fuelBefore,
    CURRENT_FUEL: fuelCurrent,
    VARIANT: variant,
    EDIT_BY: editBy,
  };

  setUsers(prevUsers => [...prevUsers, newUser]); //เก็บข้อมูลลงใน users
  alert('ข้อมูลถูกเตรียมพร้อมสำหรับการส่งไปยัง API');
  closeModal();
    // ล้างค่าในฟอร์มหลังจากบันทึก (ถ้าต้องการ)
    setStockCode('');
    setBranch('');
    setTank('');
    setFuel('');
    setDescription('');
    setFuelBefore('');
    setFuelCurrent('');
    setVariant('');
    setEditBy('');
    
};

  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setStockCode(user.CODE);
    setBranch(user.BRANCH || '');
    setTank(user.TANK || '');
    setFuel(user.FUEL || '');
    setDescription(user.DESCRIPTION);
    setFuelBefore(user.FUEL_BEFORE);
    setFuelCurrent(user.CURRENT_FUEL);
    setVariant(user.VARIANT);
    setEditBy(user.EDIT_BY);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setStockCode('');
    setBranch('');
    setTank('');
    setFuel('');
    setDescription('');
    setFuelBefore('');
    setFuelCurrent('');
    setVariant('');
    setEditBy('');
    
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol>
        <CCard className="mb-4" style={{ width: '600px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilBeaker} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>STOCK ADJUSTMENT</strong>
          </CCardHeader>

          <CCardBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '155px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                {branchList.map((branchName) => (
                  <option key={branchName} value={branchName}>{branchName}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '155px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '240px' }} disabled={!branch}>
              <option value="" disabled>เลือกแทงค์</option>
                <option value='แทงค์น้ำมันเบนซิน 95'>แทงค์น้ำมันเบนซิน 95</option>
                <option value='แทงค์น้ำมันดีเซล'>แทงค์น้ำมันดีเซล</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ 91'>แทงค์น้ำมันแก๊สโซฮอล์ 91</option>
                <option value='แทงค์น้ำมันเบนซิน 91'>แทงค์น้ำมันเบนซิน 91</option>
                <option value='แทงค์น้ำมัน E85'>แทงค์น้ำมัน E85</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ E20'>แทงค์น้ำมันแก๊สโซฮอล์ E20</option>
                <option value='แทงค์น้ำมันเบนซิน 95 สำรอง'>แทงค์น้ำมันเบนซิน 95 สำรอง</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ 95'>แทงค์น้ำมันแก๊สโซฮอล์ 95</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormSelect value={fuel} onChange={(e) => setFuel(e.target.value)} style={{ width: '200px' }} disabled={true}>
                <option value="" disabled>น้ำมันตามแทงค์</option>
                  <option value="เบนซิน 91">เบนซิน 91</option>
                  <option value="เบนซิน 95">เบนซิน 95</option>
                  <option value="ดีเซล B7">ดีเซล B7</option>
                  <option value="แก๊ซโซฮอล์ E20">แก๊ซโซฮอล์ E20</option>
                  <option value="แก๊ซโซฮอล์ 95">แก๊ซโซฮอล์ 95</option>
                  <option value="ดีเซล Premium">ดีเซล Premium</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="กรอกรายละเอียด" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL_BEFORE :</CFormLabel>
              <CFormInput type="text" value={formatNumber(fuelBefore)} onChange={(e) => setFuelBefore(e.target.value)} style={{ width: '200px' }} placeholder="น้ำมันก่อนเติม" disabled={true}/>
              <CFormLabel style={{ width: '20px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>L</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CURRENT FUEL :</CFormLabel>
              <CFormInput type="text" value={fuelCurrent} onChange={(e) => setFuelCurrent(e.target.value)} style={{ width: '200px' }} placeholder="น้ำมันปัจจุบัน" />
              <CFormLabel style={{ width: '20px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>L</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>VARIANT :</CFormLabel>
              <CFormInput type="text" value={formatNumber(variant)} onChange={(e) => setVariant(e.target.value)} style={{ width: '200px' }} placeholder="ค่าแตกต่าง" disabled={true}/>
              <CFormLabel style={{ width: '20px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>L</CFormLabel>
            </div>

          </CForm>
          <CModalFooter className="d-flex justify-content-end" style={{ marginTop: '20px'}}> 
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' ,marginRight: '10px'}} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px'}} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={() => {
                if (user?.LEVEL?.VIPT_AdjustOil?.includes('W')) {
                  addOrUpdateData();
                } else {
                  alert('คุณไม่มีสิทธิ์ในการเพิ่มข้อมูล');
                  }   
              }}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
          </CModalFooter>
          </CCardBody>
        </CCard>
      </CCol>

      {/* แสดงข้อมูลที่ถูกเก็บมา */}
      {users.length > 0 && (
        <CCol xs ={12} className="mt-3">
          <h5>ข้อมูลที่เตรียมพร้อมสำหรับการส่ง API:</h5>
          <ul className="list-group">
            {users.map((item, index) => (
              <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center">
                <div>
                  <span className="fw-bold">รหัส:</span> {item.CODE} |  <span className="fw-bold">สาขา:</span> {item.BRANCH} | <span className="fw-bold">แทงค์:</span> {item.TANK} | <span className="fw-bold">เชื้อเพลิง:</span> {item.FUEL}
                </div>
                {/*อาจมีปุ่มสำหรับแก้ไขหรือลบข้อมูลที่เตรียมไว้*/}
              </li>
            ))}
          </ul>
        </CCol>
      )}
    </CRow>
  );
};

export default SmartTable;