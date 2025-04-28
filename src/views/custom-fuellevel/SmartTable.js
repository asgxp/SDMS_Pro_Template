import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDateRangePicker, CTimePicker 
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilPaintBucket, cilBarChart, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { faLessThanEqual } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import MainChart from './MainChart'
import { format, parse } from 'date-fns';
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'


const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [fuelLevelCode, setFuelLevelCode] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [now, setNow] = useState('');
  const [oilL, setOilL] = useState('');
  const [oilP, setOilP] = useState('')
  const [waterL, setWaterL] = useState('')
  const [waterP, setWaterP] = useState('')
  const [temp, setTemp] = useState('');
  const [highAlarm, setHighAlarm] = useState('');
  const [highAlert, setHighAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [wHighAlarm, setWHighAlarm] = useState('');
  const [chartGranularity, setChartGranularity] = useState('hour');
  const [generateTrigger, setGenerateTrigger] = useState(false);
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const columns = [
    { header: 'CODE', key: 'CODE', width: 10 },
    { header: 'BRANCH', key: 'BRANCH', width: 30 },
    { header: 'TANK', key: 'TANK', width: 30 },
    { header: 'TIME', key: 'NOW', width: 25 },
    { header: 'OIL(L)', key: 'OILL', width: 10 },
    { header: 'OIL(%)', key: 'OILP', width: 10 },
    { header: 'WATER(L)', key: 'WATERL', width: 13 },
    { header: 'WATER(%)', key: 'WATERP', width: 13 },
    { header: 'TEMP(C)', key: 'TEMP', width: 12 },
    { header: 'HIGH ALARM(L)', key: 'HIGHALARM', width: 18 },
    { header: 'HIGH ALERT(L)', key: 'HIGHALERT', width: 17 },
    { header: 'LOW ALARM(L)', key: 'LOWALARM', width: 18 },
    { header: 'WATER HIGH ALARM(L)', key: 'WHIGHALARM', width: 25 },
  ]
  const handleExport = async () => {
    const fileName = document.querySelector('strong').innerText.trim() + '.xlsx';
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(document.querySelector('strong').innerText.trim());
    
    // ตั้งค่าหัวคอลัมน์
    worksheet.columns = columns;
  
    // ใส่ข้อมูลแถวละรายการ
    [...users].reverse().forEach(user => {
      const highAlarm = parseFloat(user.HIGHALARM) || 0;
      const highAlert = parseFloat(user.HIGHALERT) || 0;
      const lowAlarm = parseFloat(user.LOWALARM) || 0;
      const waterHighAlarm = parseFloat(user.WHIGHALARM) || 0;
      const oilL = parseFloat(user.OILL) || 0;
      const waterL = parseFloat(user.WATERL) || 0;
      const isHighAlarm = oilL >= highAlarm;
      const isHighAlert = oilL >= highAlert;
      const isLowAlarm = oilL <= lowAlarm;
      const isWHighAlarm = waterL >= waterHighAlarm;
  
      // เพิ่ม row ใหม่
      const row = worksheet.addRow([
        user.CODE,
        user.BRANCH,
        user.TANK,
        user.NOW,
        user.OILL,
        user.OILP,
        user.WATERL,
        user.WATERP,
        user.TEMP,
        user.HIGHALARM,
        user.HIGHALERT,
        user.LOWALARM,
        user.WHIGHALARM,
      ]);
  
      // ดึงเซลล์มาเปลี่ยนสีตามค่า
      const highAlarmCell = row.getCell(10); // Column index เริ่มจาก 1 → cell 10 = highAlarmCell
      const highAlertCell = row.getCell(11);
      const lowAlarmCell = row.getCell(12);
      const whighAlarmCell = row.getCell(13);
      highAlarmCell.font = {
        color: { argb: isHighAlarm ? 'FFFF0000' : 'FF000000' }, // แดงหรือดำ
        bold: false,
      };
      highAlertCell.font = {
        color: { argb: isHighAlert ? 'FFFFA500' : 'FF000000' }, // ส้มหรือดำ
        bold: false,
      };
      lowAlarmCell.font = {
        color: { argb: isLowAlarm ? 'FFFF0000' : 'FF000000' }, // แดงหรือดำ
        bold: false,
      };
      whighAlarmCell.font = {
        color: { argb: isWHighAlarm ? 'FFFF0000' : 'FF000000' }, // แดงหรือดำ
        bold: false,
      };
    });
  
    // สไตล์หัวตาราง
    worksheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF225EC4' },
      };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  
    // สไตล์ข้อมูลทั่วไป
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // ข้ามหัวตาราง
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
      });
    });
  
    // บันทึกไฟล์
    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), fileName);
  };

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };

  const generateLabels = (start, end, granularity) => {
    const labels = []
    const current = new Date(start)
  
    while (current <= end) {
      let label = ''
  
      switch (granularity) {
        case 'minute-1':
          label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          current.setMinutes(current.getMinutes() + 1)
          break
        case 'minute-5':
          label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          current.setMinutes(current.getMinutes() + 5)
          break
        case 'hour':
          label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          current.setHours(current.getHours() + 1)
          break
        case 'day':
          label = current.toLocaleDateString()
          current.setDate(current.getDate() + 1)
          break
        case 'month':
          label = current.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
          current.setMonth(current.getMonth() + 1)
          break
        default:
          label = current.toLocaleDateString()
          current.setDate(current.getDate() + 1)
      }
  
      labels.push(label)
    }
  
    return labels
  }

  /*useEffect(() => {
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
  }, [volStart, volEnd, volume]); */
  const getNextCode = () => {
    // หาค่า CODE ล่าสุดที่เป็นตัวเลข
    const lastCode = users
      .map(user => parseInt(user.CODE, 10))
      .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
      .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด
  
    return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
  };
  const handleGenerate = () => {
    if (dateStart && dateEnd) {
      const granularity = getChartGranularity(new Date(dateStart), new Date(dateEnd));
      setChartGranularity(granularity);
      setGenerateTrigger(prev => !prev); // ทำให้ MainChart รีโหลดใหม่
    }
  };
  const getChartGranularity = (startDate, endDate) => {
    const diffMs = endDate - startDate;
    const diffMinutes = diffMs / (1000 * 60);
    const diffHours = diffMs / (1000 * 60 * 60); // ชั่วโมง
    const diffDays = diffMs / (1000 * 60 * 60 * 24); // วัน
    const diffMonths = diffDays / 30; // เดือน
  
    if (diffHours <= 12) {
      return 'minute-1'; // ทุก 1 นาที
    } else if (diffHours <= 24) {
      return 'minute-5'; // ทุก 5 นาที
    } else if (diffDays <= 7) {
      return 'hour';     // รายชั่วโมง
    } else if (diffDays <= 90) {
      return 'day';      // รายวัน
    } else {
      return 'month';    // รายเดือน
    }
  };
const addOrUpdateData = () => {
  const newCode = fuelLevelCode.trim() ? fuelLevelCode : getNextCode();

 /* if (!tank.trim()) {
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
  } */
 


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
    CODE: fuelLevelCode,
    BRANCH: branch,
    TANK: tank,
    START: formatDateTime(dateStart), 
    END: formatDateTime(dateEnd),
    NOW: now,
    OILL: oilL,
    OILP: oilP,
    WATERL: waterL,
    WATERP: waterP,
    TEMP: temp,
    HIGHALARM: highAlarm,
    HIGHALERT: highAlert,
    LOWALARM: lowAlarm,
    WHIGHALARM: wHighAlarm,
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
    setFuelLevelCode(user.CODE);
    setBranch(user.BRANCH || '')
    setTank(user.TANK || '');
    setDateStart(user.START ? new Date(user.START.replace(/,/g, 'T')) : '');
    setDateEnd(user.END? new Date(user.END.replace(/,/g, 'T')) : '')
    setNow(user.NOW);
    setOilL(user.OILL)
    setOilP(user.OILP)
    setWaterL(user.WATERL)
    setWaterP(user.WATERP)
    setTemp(user.TEMP);
    setHighAlarm(user.HIGHALARM);
    setHighAlert(user.HIGHALERT);
    setLowAlarm(user.LOWALARM);
    setWHighAlarm(user.WHIGHALARM);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setFuelLevelCode('');
    setBranch('')
    setTank('');
    setDateStart('');
    setDateEnd('')
    setNow('');
    setOilL('')
    setOilP('')
    setWaterL('')
    setWaterP('')
    setTemp('');
    setHighAlarm('');
    setHighAlert('');
    setLowAlarm('');
    setWHighAlarm('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1650px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilBarChart} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>FUEL LEVEL REPORT</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
            </div>
            <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', marginTop: '30px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '220px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก BRANCH</option>
                  <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                  <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                  <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                  <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                  <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>
              </CFormSelect>
              <CFormLabel style={{ width: '88px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '235px', marginRight: '-20px'  }}>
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
              </CFormSelect>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '30px' , fontWeight: '500' }}>DATE RANGE :</CFormLabel>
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
            <CButton
              onClick={handleGenerate}
              style={{ backgroundColor: '#5856D6', width: '120px', marginLeft: '40px' }}
            >
              <span style={{ color: '#FF7F00' }}>✚</span>
              <span className="always-white-text">Generate</span>
            </CButton>
            <MainChart
              startDate={dateStart}
              endDate={dateEnd}
              granularity={chartGranularity}
              trigger={generateTrigger}
            />
            </CForm>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING 
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT FUEL_LEVEL' : 'FUEL_LEVEL SETTING'}</CModalTitle>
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

              </CFormSelect>
              <CFormLabel style={{ width: '88px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '280px', marginRight: '-20px'  }}>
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

              </CFormSelect>
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>VOLUME (L) :</CFormLabel>
              <CFormInput type="text" value={volume} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="ปริมาณการลงน้ำมัน"/>
              <CFormLabel style={{ width: '167px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PRICE (BAHT) :</CFormLabel>
              <CFormInput type="text" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '220px' }}  placeholder="ราคาการลงน้ำมัน" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeig7ht: '500' }}>DATE RANGE :</CFormLabel>
              <CDateRangePicker 
                startDate={dateStart}
                endDate={dateEnd}
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                locale="th-TH"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>VOL_START (L) :</CFormLabel>
              <CFormInput type="text" value={volStart} onChange={(e) => setVolStart(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder="ปริมาณน้ำมันก่อนลง" disabled={true}/> 
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>VOL_END (L) :</CFormLabel>
              <CFormInput type="text" value={volEnd} onChange={(e) => setVolEnd(e.target.value)} style={{ width: '230px' }} placeholder="ปริมาณน้ำมันหลังลง" disabled={true}/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ACTUAL_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={actualVol} onChange={(e) => setActualVol(e.target.value)} style={{ width: '200px' }} placeholder="ปริมาณน้ำมันที่ลงจริง" disabled={true}/>
              <CFormLabel style={{ width: '117px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DIFF_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={diff} onChange={(e) => setDiff(e.target.value)} style={{ width: '230px' }} placeholder="น้ำมันที่สูญหาย" disabled={true}/>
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
      */}
    </CRow>
  );
};

export default SmartTable;