import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDateRangePicker, CDatePicker,
  CFormCheck
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt , cilBriefcase } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { format, parse } from 'date-fns'
import { th } from 'date-fns/locale'
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { Liquid } from '@ant-design/plots';

const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [jobCode, setJobCode] = useState('');
  const [route, setRoute] = useState('');
  const [distance, setDistance] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [fuel, setFuel] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [notSpecific, setNotSpecific] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dose, setDose] = useState('');
  const [description, setDescription] = useState('')
  const [truckType, setTruckType] = useState('')
  const [truckNum, setTruckNum] = useState('');
  const [employee, setEmployee] = useState('');
  const [department, setDepartment] = useState('');
  const [miles, setMiles] = useState('');
  const [mode, setMode] = useState('');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const DemoLiquid = () => {
    const config = {
      percent: 0.3,
      style: {
        outlineBorder: 4,
        outlineDistance: 8,
        waveLength: 128,
      },
    };
    return <Liquid {...config} />;
  };

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };

    /*useEffect(() => {
      if (mode === 'Volume' && price && volume && !isNaN(price) && !isNaN(volume)) {
        setAmount((parseFloat(price) * parseFloat(volume)).toFixed(2));
      } else if (mode === 'Amount' && price && amount && !isNaN(price) && !isNaN(amount)) {
        setVolume((parseFloat(amount) / parseFloat(price)).toFixed(2));
      }
    }, [price, volume, amount, mode]); */   

  const getNextCode = () => {
    // หาค่า CODE ล่าสุดที่เป็นตัวเลข
    const lastCode = users
      .map(user => parseInt(user.CODE, 10))
      .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
      .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด
  
    return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
  };

const addOrUpdateData = () => {
  const newCode = jobCode.trim() ? jobCode : getNextCode();

  if (!selectedDate || !dateStart || !dateEnd || !branch || !tank || !truckType || !truckNum || !employee || !department || !mode || !dose) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }
  if (isNaN(miles) || isNaN(distance) || isNaN(dose)){
    alert('กรุณากรอกข้อมูลเป็นตัวเลข');
    return;
  }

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
const formatDate = (date) => {
  if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
  const day = String(date.getDate()).padStart(2, '0');


  return`${year}/${month}/${day}`;
};
  const newUser = {
    id: newId,
    CODE: newCode,
    BRANCH: branch,
    FUEL: fuel,
    WORKDATE: formatDate(selectedDate),
    START: formatDateTime(dateStart), 
    END: formatDateTime(dateEnd),
    DESCRIPTION: description,
    TANK: tank,
    MODE: mode,
    DOSE: dose,
    TRUCK_TYPE: truckType,
    TRUCK_NUM: truckNum,
    EMPLOYEE: employee,
    DEPARTMENT: department,
    ROUTE: route,
    DISTANCE: distance,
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

    const openAddModal = () => {
    setBranch('ทุกสาขา');
    setRoute('ไม่กำหนดเส้นทาง');
    setMode('Volume');
    setVisible(true);
    }
    // เปิด modal แก้ไข
    const openEditModal = (user) => {
    setJobCode(user.CODE);
    setBranch(user.BRANCH || '')
    setRoute(user.ROUTE || '')
    setDistance(user.DISTANCE || '')
    setTank(user.TANK || '');
    setFuel(user.FUEL || '');
    setSelectedDate(user.WORKDATE ? new Date(user.WORKDATE.replace(/,/g, 'T')) : '');
    setDateStart(user.START ? new Date(user.START.replace(/,/g, 'T')) : '');
    setDateEnd(user.END? new Date(user.END.replace(/,/g, 'T')) : '')
    setDose(user.DOSE);
    setDescription(user.DESCRIPTION)
    setMode(user.MODE || '');
    setTruckType(user.TRUCK_TYPE || '');
    setTruckNum(user.TRUCK_NUM || '');
    setEmployee(user.EMPLOYEE || '');
    setDepartment(user.DEPARTMENT || '');
    setMiles(user.MILES);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setJobCode('');
    setBranch('')
    setRoute('')
    setDistance('')
    setTank('');
    setFuel('');
    setSelectedDate('');
    setDateStart('');
    setDateEnd('')
    setDose('');
    setDescription('')
    setMode('');
    setTruckType('');
    setTruckNum('');
    setEmployee('');
    setDepartment('');
    setMiles('');
    setIsEditing(false);
    setEditingUser(null);
  };

  const handleNotSpecificChange = (e) => {
    const checked = e.target.checked;
    setNotSpecific(checked);

    if (checked) {
      const thisYear = new Date().getFullYear();
      setDateStart(new Date(`${thisYear}-01-01T00:00:00`));
      setDateEnd(new Date(`2999-01-01T00:00:00`));
    }
  }
  return (
    
    <CRow>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <DemoLiquid />
      </div>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilBriefcase} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>TANK STATUS</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPT_JobAssignment?.includes('W')) {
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT JOB' : 'JOB SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก BRANCH</option>
                  <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                  <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                  <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                  <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                  <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>
                  <option value="ทุกสาขา">ทุกสาขา</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>WORKDATE :</CFormLabel>
              <CDatePicker
                value={selectedDate}
                onDateChange={(date) => setSelectedDate(date)}
                locale="th-TH"
                portal={false}
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd', new Date() )}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd' )}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>EMPLOYEE :</CFormLabel>
              <CFormSelect value={employee} onChange={(e) => setEmployee(e.target.value)} style={{ width: '200px' }} >
                <option value="" disabled>เลือกพนักงาน</option>
                  <option value="สมชาย ใจดี">สมชาย ใจดี</option>
                  <option value="สุภาพร มั่นคง">สุภาพร มั่นคง</option>
                  <option value="วิชัย ศรีสุข">วิชัย ศรีสุข</option>
                  <option value="จันทิมา พรหมมา">จันทิมา พรหมมา</option>
                  <option value="เดชา กล้าหาญ">เดชา กล้าหาญ</option>
                  <option value="นารีรัตน์ รุ่งเรือง">นารีรัตน์ รุ่งเรือง</option>
                  <option value="เอกชัย ชัยชนะ">เอกชัย ชัยชนะ</option>
                  <option value="บุษบา มาลี">บุษบา มาลี</option>
                  <option value="ประวิทย์ สุขเกษม">ประวิทย์ สุขเกษม</option>
                  <option value="อรัญญา จันทร์เพ็ญ">อรัญญา จันทร์เพ็ญ</option>
                  <option value="สุรชัย พลอยงาม">สุรชัย พลอยงาม</option>
                  <option value="วาสนา รัตนโกสินทร์">วาสนา รัตนโกสินทร์</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '137px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={department} onChange={(e) => setDepartment(e.target.value)} style={{ width: '230px', marginRight: '-20px'  }} >
                <option value="" disabled>เลือกแผนก</option>
                  <option value="ลานตู้">ลานตู้</option>
                  <option value="คลังสินค้า">คลังสินค้า</option>
                  <option value="โลจิสติกส์">โลจิสติกส์</option>
                  <option value="ความปลอดภัย">ความปลอดภัย</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>TRUCK_NUM :</CFormLabel>
              <CFormSelect value={truckNum} onChange={(e) => setTruckNum(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือกรถ</option>
                  <option value="กด5498">กด5498</option>
                  <option value="87ปห6548">87ปห6548</option>
                  <option value="บป9451">บป9451</option>
                  <option value="32หก3297">32หก3297</option>
                  <option value="12กก1234">12กก1234</option>
                  <option value="ขข5678">ขข5678</option>
                  <option value="คค9012">คค9012</option>
                  <option value="46งง3456">46งง3456</option>
                  <option value="95จจ7890">95จจ7890</option>
                  <option value="12ฉฉ1357">12ฉฉ1357</option>
                  <option value="ชช2468">ชช2468</option>
                  <option value="ซซ9135">ซซ9135</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '110px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>TRUCK_TYPE :</CFormLabel>
              <CFormSelect value={truckType} onChange={(e) => setTruckType(e.target.value)} style={{ width: '238px', marginRight: '-20px'  }} disabled={true}>
                <option value="" disabled>เลือกประเภทรถ</option>
                  <option value="รถบรรทุก10ล้อ">รถบรรทุก10ล้อ</option>
                  <option value="รถปิคอัพ">รถปิคอัพ</option>
                  <option value="รถบรรทุก8ล้อ">รถบรรทุก8ล้อ</option>
                  <option value="รถกระบะ">รถกระบะ</option>
                  <option value="รถบรรทุก6ล้อ">รถบรรทุก6ล้อ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>ROUTE :</CFormLabel>
              <CFormSelect value={route} onChange={(e) => setRoute(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }} >
                <option value="" disabled>เลือกเส้นทาง</option>
                  <option value="ไม่กำหนดเส้นทาง">ไม่กำหนดเส้นทาง</option>
                  <option value="กรุงเทพมหานคร-นครพนม">กรุงเทพมหานคร-นครพนม</option>
                  <option value="กรุงเทพมหานคร-ศรีสะเกษ">กรุงเทพมหานคร-ศรีสะเกษ</option>
                  <option value="นนทบุรี-ชุมพร">นนทบุรี-ชุมพร</option>
                  <option value="นนทบุรี-สระแก้ว">นนทบุรี-สระแก้ว</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '90px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DISTANCE :</CFormLabel>
              <CFormSelect value={distance} onChange={(e) => setDistance(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }} disabled={true}> 
                <option value="" disabled>ระยะทาง</option>
                  <option value="0">0</option>
                  <option value="730">730</option>
                  <option value="60">60</option>
                  <option value="200">200</option>
                  <option value="130">130</option>
              </CFormSelect>
              <CFormLabel style={{ width: '0px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>KM</CFormLabel>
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
                locale='th-TH'
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                disabled={notSpecific}
              />
              <CFormCheck   id="notSpecific"
                            checked={notSpecific}
                            onChange={handleNotSpecificChange}
                            style={{ marginLeft: '20px' , fontWeight: '500' }}>
              </CFormCheck>
              <CFormLabel style={{ width: '90px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '350px' }}>not specific</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '452px', marginRight: '-20px'  }} disabled={branch === 'ทุกสาขา'}>
                <option value="" disabled>เลือก TANK</option>
                  <option value="Tank01 - Dispenser01 - Nozzle#1">Tank01 - Dispenser01 - Nozzle#1</option>
                  <option value="Tank01 - Dispenser01 - Nozzle#2">Tank01 - Dispenser01 - Nozzle#2</option>
                  <option value="Tank01 - Dispenser02 - Nozzle#1">Tank01 - Dispenser02 - Nozzle#1</option>
                  <option value="Tank01 - Dispenser02 - Nozzle#2">Tank01 - Dispenser02 - Nozzle#2</option>
                  <option value="Tank02 - Dispenser01 - Nozzle#1">Tank02 - Dispenser01 - Nozzle#1</option>
                  <option value="Tank02 - Dispenser01 - Nozzle#2">Tank02 - Dispenser01 - Nozzle#2</option>
                  <option value="Tank02 - Dispenser02 - Nozzle#1">Tank02 - Dispenser02 - Nozzle#1</option>
                  <option value="Tank02 - Dispenser02 - Nozzle#2">Tank02 - Dispenser02 - Nozzle#2</option>
                  <option value="Tank03 - Dispenser01 - Nozzle#1">Tank03 - Dispenser01 - Nozzle#1</option>
                  <option value="Tank03 - Dispenser01 - Nozzle#2">Tank03 - Dispenser01 - Nozzle#2</option>
                  <option value="Tank03 - Dispenser02 - Nozzle#1">Tank03 - Dispenser02 - Nozzle#1</option>
                  <option value="Tank03 - Dispenser02 - Nozzle#2">Tank03 - Dispenser02 - Nozzle#2</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>MODE :</CFormLabel>
              <CFormSelect value={mode} onChange={(e) => setMode(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }} >
                <option value="" disabled>เลือก Mode</option>
                  <option value="Volume">Volume</option>
                  <option value="Amount">Amount</option>
                  <option value="FullTank">FullTank</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '55px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DOSE :</CFormLabel>
              <CFormInput type="text" value={dose} onChange={(e) => setDose(e.target.value)} style={{ width: '230px', marginRight: '-40px' }} placeholder="กรอกปริมาณ" disabled={mode==='FullTank'}/>
              { mode === 'Volume' && (
              <CFormLabel style={{ width: '20px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>L</CFormLabel>)}
              { mode === 'Amount' && (
              <CFormLabel style={{ width: '50px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>BAHT</CFormLabel>)}
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>MILES (KM) :</CFormLabel>
              <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="กรอกเลขไมล์"/>
              <CFormLabel style={{ width: '173px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '233px' }} placeholder="กรอกหมายเหตุ"/>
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