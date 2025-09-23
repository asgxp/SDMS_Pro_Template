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
  const todayNow = new Date();
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0)
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [fuelLevelCode, setFuelLevelCode] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [exportStart, setExportStart] = useState(todayMidnight);
  const [exportEnd, setExportEnd] = useState(todayNow);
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

  const branchList = [
    "สาขาปตท.สุขุมวิท",
    "สาขาบางจาก เพลินจิต",
    "สาขาเชลล์ สีลม",
    "สาขาเอสโซ่ พระราม9",
    "สาขาคาลเท็กซ์ เจริญกรุง",
  ]

  branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร

  const columns = [
    { header: 'CODE', key: 'CODE', width: 25 },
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

    // แถวว่างบนสุด
    worksheet.addRow([
      `BRANCH: ${branch}`,
      `TANK: ${tank}`,
      `Start: ${exportStart ? format(new Date(exportStart), 'yyyy/MM/dd HH:mm:ss') : ''}`,
      `End: ${exportEnd ? format(new Date(exportEnd), 'yyyy/MM/dd HH:mm:ss') : ''}`,
    ]);

    // เพิ่มหัวตารางด้วย manual row
    const headerRow = worksheet.addRow(columns.map(col => col.header));
    worksheet.columns = columns.map(col => ({
      key: col.key,
      width: col.width
    }));

    const start = exportStart ? new Date(exportStart) : null;
    const end = exportEnd ? new Date(exportEnd) : null;

    // ฟิลเตอร์ข้อมูลตามช่วงเวลา ถ้าไม่ได้เลือกให้ดึงทั้งหมด
    const filteredUsers = usersData.filter(user => {
      if (!start || !end) return true;

      const startTime = new Date(user.START);
      const endTime = new Date(user.END);
      const nowTime = new Date(user.NOW);

      return (
        /*(startTime >= start && startTime <= end) ||
        (endTime >= start && endTime <= end) ||*/
        (nowTime >= start && nowTime <= end)
      );
    });

    [...filteredUsers].reverse().forEach(user => {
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

      row.getCell(10).font = { color: { argb: isHighAlarm ? 'FFFF0000' : 'FF000000' } };
      row.getCell(11).font = { color: { argb: isHighAlert ? 'FFFFA500' : 'FF000000' } };
      row.getCell(12).font = { color: { argb: isLowAlarm ? 'FFFF0000' : 'FF000000' } };
      row.getCell(13).font = { color: { argb: isWHighAlarm ? 'FFFF0000' : 'FF000000' } };
    });

    worksheet.getRow(2).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF225EC4' } };
      cell.alignment = { horizontal: 'center' };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber <= 2) return;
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

  const getNextCode = () => {
    // หาค่า CODE ล่าสุดที่เป็นตัวเลข
    const lastCode = users
      .map(user => parseInt(user.CODE, 10))
      .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
      .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

    return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
  };
  const handleGenerate = () => {
    // ตรวจสอบว่ามีการเลือกช่วงเวลา, สาขา, และแทงค์หรือไม่
    // ถ้าไม่ครบ ให้เคลียร์ข้อมูลในตารางและกราฟ
    if (!exportStart || !exportEnd || branch === '' || tank === '') {
      setUsers([]);
      //setChartData({ labels: [], datasets: [] });
      return;
    }

    const start = new Date(exportStart);
    const end = new Date(exportEnd);

    // ตรวจสอบว่า start date ไม่ควรเกิน end date
    if (start > end) {
      alert('วันที่เริ่มต้นต้องไม่เกินวันที่สิ้นสุด');
      return;
    }

    // กรองข้อมูลจาก usersData ตามเงื่อนไขทั้งหมด
    const filteredUsers = usersData.filter(user => {
      const userDate = new Date(user.NOW);
      const isDateInRange = userDate >= start && userDate <= end;
      const isBranchMatch = user.BRANCH === branch; // ไม่ต้องเช็ค branch === '' แล้ว
      const isTankMatch = user.TANK === tank;     // ไม่ต้องเช็ค tank === '' แล้ว

      return isDateInRange && isBranchMatch && isTankMatch;
    });

    // อัปเดตข้อมูลที่จะแสดงในตาราง
    setUsers(filteredUsers);

    // ตั้งค่า granularity สำหรับกราฟและสั่งให้กราฟ render ใหม่
    const granularity = getChartGranularity(start, end);
    setChartGranularity(granularity);
    setGenerateTrigger(prev => !prev);
  };

  const getChartGranularity = (startDate, endDate) => {
    {
      const diffMs = endDate - startDate;
      const diffMinutes = diffMs / (1000 * 60);
      const diffHours = diffMs / (1000 * 60 * 60); // ชั่วโมง
      const diffDays = diffMs / (1000 * 60 * 60 * 24); // วัน

      if (diffHours <= 12) {
        return 'minute-1'; // ทุก 1 นาที
      } else if (diffHours <= 24) {
        return 'minute-5'; // ทุก 5 นาที
      } else if (diffDays <= 7) {
        return 'hour';     // รายชั่วโมง
      } else if (diffDays <= 30) {
        return 'day';      // รายวัน
      } else if (diffDays <= 183) { // 6 เดือน ≈ 183 วัน
        return 'day-7';     // รายสัปดาห์ (ช่วงละ 7 วัน)
      } else {
        return 'month';    // รายเดือน
      }
    };
  };
  const addOrUpdateData = () => {
    const newCode = fuelLevelCode.trim() ? fuelLevelCode : getNextCode();

    const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
    const formatDateTime = (date) => {
      if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');

      return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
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
    setDateEnd(user.END ? new Date(user.END.replace(/,/g, 'T')) : '')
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

            <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', marginTop: '30px' }}>
                <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>BRANCH :</CFormLabel>
                <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '220px', marginRight: '-20px' }}>
                  <option value="" disabled>Select Branch</option>
                  {branchList.map((branchName) => (
                    <option key={branchName} value={branchName}>{branchName}</option>
                  ))}
                </CFormSelect>
                <CFormLabel style={{ width: '88px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>TANK :</CFormLabel>
                <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '235px', marginRight: '-20px' }} disabled={!branch}>
                  <option value="" disabled>Select Tank</option>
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
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '30px', fontWeight: '500' }}>DATE RANGE :</CFormLabel>
                <CDateRangePicker
                  startDate={exportStart}
                  endDate={exportEnd}
                  onStartDateChange={(date) => setExportStart(date)}
                  onEndDateChange={(date) => setExportEnd(date)}
                  timepicker={true}
                  portal={false}
                  inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                  inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                  locale="th-TH"
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white', marginLeft: '40px' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
                <CButton
                  onClick={handleGenerate}
                  style={{ backgroundColor: '#5856D6', width: '120px', marginLeft: '10px' }}
                >
                  <span style={{ color: '#FF7F00' }}>✚</span>
                  <span className="always-white-text">Generate</span>
                </CButton>
              </div>

              <MainChart
                startDate={exportStart}
                endDate={exportEnd}
                granularity={chartGranularity}
                trigger={generateTrigger}
                data={users}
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
    </CRow>
  );
};

export default SmartTable;