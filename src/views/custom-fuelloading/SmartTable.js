import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDateRangePicker, CTimePicker 
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilPaintBucket } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { faLessThanEqual } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { format, parse } from 'date-fns';


const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [loadCode, setLoadCode] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [fuel, setFuel] = useState('');
  const [supplier, setSupplier] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [volume, setVolume] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('')
  const [volStart, setVolStart] = useState('')
  const [volEnd, setVolEnd] = useState('')
  const [actualVol, setActualVol] = useState('');
  const [diff, setDiff] = useState('');
  const [users, setUsers] = useState(usersData);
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
    if (volStart && volEnd && !isNaN(volStart) && !isNaN(volEnd)) {
      const calculatedActualVol = parseFloat(volEnd) - parseFloat(volStart);
      setActualVol(calculatedActualVol.toFixed(2)); // คำนวณ actual_vol และปรับเป็นทศนิยม 2 ตำแหน่ง
  
      if (volume && !isNaN(volume)) {
        const calculatedDiff = parseFloat(volume) - calculatedActualVol;
        setDiff(calculatedDiff.toFixed(2)); // คำนวณ diff แล้วอัปเดตค่า
      } else {
        setDiff('');
      }
    } else {
      setActualVol('');
      setDiff('');
    }
  }, [volStart, volEnd, volume]); 
  const getNextCode = () => {
    // หาค่า CODE ล่าสุดที่เป็นตัวเลข
    const lastCode = users
      .map(user => parseInt(user.CODE, 10))
      .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
      .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด
  
    return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
  };

const addOrUpdateData = () => {
  const newCode = loadCode.trim() ? loadCode : getNextCode();

  if (!tank.trim()) {
    alert("กรุณาเลือกแทงค์");
    return;
  }
  if (!supplier.trim()) {
    alert("กรุณาเลือก Supplier");
    return;
  }
  if (!volume.trim()) {
    alert("กรุณากรอกปริมาณน้ำมันที่ลง");
    return;
  }
  if (isNaN(volume)) {
    alert("กรุณากรอกปริมาณน้ำมันเป็นตัวเลข");
    return;
  }
  if (!price.trim()) {
    alert("กรุณากรอกราคาน้ำมัน");
    return;
  }
  if (isNaN(price)) {
    alert("กรุณากรอกราคาน้ำมันเป็นตัวเลข");
    return;
  }

  const actualVol = parseFloat(volEnd) - parseFloat(volStart) 
  const diff = parseFloat(volume) - parseFloat(actualVol) 
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
  const formatDateTime = (date) => {
    if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0'); 
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return`${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
};
  const newUser = {
    id: newId,
    CODE: newCode,
    BRANCH: branch,
    TANK: tank,
    FUEL: fuel,
    SUPPLIER: supplier,
    START: formatDateTime(dateStart), 
    END: formatDateTime(dateEnd),
    VOLUME: volume,
    PRICE: price,
    DESCRIPTION: description,
    VOL_START: volStart,
    VOL_END: volEnd,
    ACTUAL_VOL: actualVol,
    DIFF_VOL: diff,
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
    setLoadCode(user.CODE);
    setBranch(user.BRANCH || '')
    setTank(user.TANK || '');
    setFuel(user.FUEL);
    setSupplier(user.SUPPLIER || '');
    setDateStart(user.START ? new Date(user.START.replace(/,/g, 'T')) : '');
    setDateEnd(user.END? new Date(user.END.replace(/,/g, 'T')) : '')
    setVolume(user.VOLUME);
    setPrice(user.PRICE)
    setDescription(user.DESCRIPTION)
    setVolStart(user.VOL_START)
    setVolEnd(user.VOL_END)
    setActualVol(user.ACTUAL_VOL);
    setDiff(user.DIFF_VOL);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setLoadCode('');
    setBranch('')
    setTank('');
    setFuel('');
    setSupplier('');
    setDateStart('');
    setDateEnd('')
    setVolume('');
    setPrice('')
    setDescription('')
    setVolStart('')
    setVolEnd('')
    setActualVol('');
    setDiff('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1800px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilPaintBucket} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>FUEL LOADING</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPT_ReceivingOil?.includes('W')) {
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT FUEL_LOADING' : 'FUEL_LOAD SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                {branchList.map((branchName) => (
                  <option key={branchName} value={branchName}>{branchName}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '88px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '280px', marginRight: '-20px'  }} disabled={!branch}>
                <option value="" disabled>เลือก TANK</option>
                  <option value="แทงค์น้ำมันเบนซิน 95">แทงค์น้ำมันเบนซิน 95</option>
                  <option value="แทงค์น้ำมันดีเซล">แทงค์น้ำมันดีเซล</option>
                  <option value="แทงค์น้ำมันแก๊สโซฮอล์ 91">แทงค์น้ำมันแก๊สโซฮอล์ 91</option>
                  <option value="แทงค์น้ำมันเบนซิน 91">แทงค์น้ำมันเบนซิน 91</option>
                  <option value="แทงค์น้ำมัน E85">แทงค์น้ำมัน E85</option>
                  <option value="แทงค์น้ำมันแก๊สโซฮอล์ E20">แทงค์น้ำมันแก๊สโซฮอล์ E20</option>
                  <option value="แทงค์น้ำมันแก๊สโซฮอล์ 95">แทงค์น้ำมันแก๊สโซฮอล์ 95</option>
                  <option value="แทงค์น้ำมัน E20">แทงค์น้ำมัน E20</option>
                  <option value="แทงค์น้ำมันดีเซล B20">แทงค์น้ำมันดีเซล B20</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>SUPPLIER :</CFormLabel>
              <CFormSelect value={supplier} onChange={(e) => setSupplier(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก Supplier</option>
                  <option value="บริษัท เอ บี ซี จำกัด">บริษัท เอ บี ซี จำกัด</option>
                  <option value="บริษัท ไทยรุ่งเรือง">บริษัท ไทยรุ่งเรือง</option>
                  <option value="บริษัท xyz Ltd.">บริษัท xyz Ltd.</option>
                  <option value="หจก. สมชายค้าไม้">หจก. สมชายค้าไม้</option>
                  <option value="บริษัท รุ่งอรุณ จำกัด">บริษัท รุ่งอรุณ จำกัด</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '85px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormSelect value={fuel} onChange={(e) => setFuel(e.target.value)} style={{ width: '285px', marginRight: '-20px'  }} disabled={true}>
                <option value="" disabled>เลือกน้ำมัน</option>
                  <option value="น้ำมันเบนซิน 95">น้ำมันเบนซิน 95</option>
                  <option value="น้ำมันดีเซล">น้ำมันดีเซล</option>
                  <option value="น้ำมันแก๊สโซฮอล์ 91">น้ำมันแก๊สโซฮอล์ 91</option>
                  <option value="น้ำมันเบนซิน 91">น้ำมันเบนซิน 91</option>
                  <option value="น้ำมัน E85">น้ำมัน E85</option>
                  <option value="น้ำมันแก๊สโซฮอล์ E20">น้ำมันแก๊สโซฮอล์ E20</option>
                  <option value="น้ำมันแก๊สโซฮอล์ 95">น้ำมันแก๊สโซฮอล์ 95</option>
                  <option value="น้ำมัน E20">น้ำมัน E20</option>
                  <option value="น้ำมันดีเซล B20">น้ำมันดีเซล B20</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>VOLUME (L) :</CFormLabel>
              <CFormInput type="text" value={volume} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="ปริมาณการลงน้ำมัน"/>
              <CFormLabel style={{ width: '167px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PRICE (BAHT) :</CFormLabel>
              <CFormInput type="text" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '220px' }}  placeholder="ราคาการลงน้ำมัน" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DATE RANGE :</CFormLabel>
              <CDateRangePicker 
                startDate={dateStart}
                endDate={dateEnd}
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                locale="th-TH"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>VOL_START (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(volStart)} onChange={(e) => setVolStart(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder="ปริมาณน้ำมันก่อนลง" disabled={true}/> {/*faLessThanEqual*/}
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>VOL_END (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(volEnd)} onChange={(e) => setVolEnd(e.target.value)} style={{ width: '230px' }} placeholder="ปริมาณน้ำมันหลังลง" disabled={true}/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ACTUAL_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(actualVol)} onChange={(e) => setActualVol(e.target.value)} style={{ width: '200px' }} placeholder="ปริมาณน้ำมันที่ลงจริง" disabled={true}/>
              <CFormLabel style={{ width: '117px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DIFF_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(diff)} onChange={(e) => setDiff(e.target.value)} style={{ width: '230px' }} placeholder="น้ำมันที่สูญหาย" disabled={true}/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="กรอกหมายเหตุ"/>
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