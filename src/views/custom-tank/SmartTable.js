import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faToiletsPortable } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'

const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [tankCode, setTankCode] = useState('');
  const [tankName, setTankName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [probe, setProbe] = useState('');
  const [probeOil, setProbeOil] = useState('');
  const [actualOil, setActualOil] = useState('');
  const [capacity, setCapacity] = useState('');
  const [tankType, setTankType] = useState('');
  const [vertical, setVertical] = useState('')
  const [horizontal, setHorizontal] = useState('')
  const [length, setLength] = useState('')
  const [calc, setCalc] = useState('');
  const [compOil, setCompOil] = useState('');
  const [compWater, setCompWater] = useState('');
  const [highAlarm, setHighAlarm] = useState('');
  const [highAlert, setHighAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [waterHighAlarm, setWaterHighAlarm] = useState('');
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

  const columns = [
    { header: 'CODE', key: 'CODE', width: 10 },
    { header: 'CTL_CODE', key: 'CTL_CODE', width: 15 },
    { header: 'NAME', key: 'NAME', width: 35 },
    { header: 'PROBE_ID', key: 'PROBE_ID', width: 13 },
    { header: 'CAPACITY(L)', key: 'CAPACITY', width: 16 },
    { header: 'CALC_CAPACITY(L)', key: 'CALC', width: 23 },
    { header: 'COMP OIL(MM)', key: 'COMP_OIL', width: 18 },
    { header: 'COMP WATER(MM)', key: 'COMP_WATER', width: 23 },
  ]
const handleExport = async () => {
  try {
    const fileName = document.querySelector('strong').innerText.trim() + '.xlsx';
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(document.querySelector('strong').innerText.trim());

    //  กำหนดคอลัมน์ พร้อม width
    worksheet.columns = columns.map(col => ({
      header: col.header,
      key: col.key,
      width: col.width,
    }));

    //  เพิ่มข้อมูลโดยใช้ column key ตรงกับ columns
    users.forEach(user => {
      const a = Number(user.HORIZONTAL) || 0;
      const b = Number(user.VERTICAL) || 0;
      const l = Number(user.LENGTH) || 0;
      const calc = Math.PI * a * b * l / 4_000_000;

      worksheet.addRow({
        CODE      : user.CODE,
        CTL_CODE  : user.CTL_CODE,
        NAME      : user.NAME,
        PROBE_ID  : user.PROBE_ID,
        CAPACITY  : user.CAPACITY,
        CALC      : calc.toFixed(2),
        COMP_OIL  : user.COMP_OIL,
        COMP_WATER: user.COMP_WATER,
      });
    });

    //  สไตล์หัวตาราง
    worksheet.getRow(1).eachCell(cell => {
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

    //  กำหนด border สำหรับแถวอื่น ๆ
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      row.eachCell(cell => {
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
  } catch (err) {
    console.error('Export failed:', err);
    alert('Export failed. See console for details.');
  }
};


  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };
useEffect(() => {
  
    if (
      vertical && horizontal && length &&
      !isNaN(vertical) && !isNaN(horizontal) && !isNaN(length)
    ) {
      const a = parseFloat(horizontal); // mm
      const b = parseFloat(vertical);   // mm
      const l = parseFloat(length);     // mm

        const calc = Math.PI*a*b*l / 4_000_000;    // ลิตร
        setCalc(parseFloat(calc.toFixed(2)));
      } else {
        setCalc('');
      }
  }, [vertical, horizontal, length, compOil, probeOil]);
/*
useEffect(() => {
  
  if (
    compOil && probeOil &&
    !isNaN(compOil) && !isNaN(probeOil)
  ) {
    const comp = parseFloat(compOil);
    const probe = parseFloat(probeOil);
    const calculatedActualOil = comp + probe;
    setActualOil(calculatedActualOil.toFixed(2));

    if (
      vertical && horizontal && length &&
      !isNaN(vertical) && !isNaN(horizontal) && !isNaN(length) &&
      tankType === 'Horizontal'
    ) {
      const a = parseFloat(horizontal); // mm
      const b = parseFloat(vertical);   // mm
      const l = parseFloat(length);     // mm
      const h = calculatedActualOil;    // mm

      const Rx = a / 2;
      const Ry = b / 2;

      if (h >= 0 && h <= b) {
        const term1 = Rx * Ry * Math.acos((Ry - h) / Ry);
        const term2 = (Ry - h) * Math.sqrt(2 * Ry * h - h ** 2);
        const volumeMM3 = l * (term1 - term2); // mm³
        const calc = volumeMM3 / 1_000_000;    // ลิตร
        setCalc(parseFloat(calc.toFixed(2)));
      } else {
        setCalc('');
      }
    } else {
      setCalc('');
    }
  } else {
    setActualOil('');
    setCalc('');
  }
}, [vertical, horizontal, length, compOil, probeOil, tankType]);*/

  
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
  if (!highAlarm.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเกิน");
    return;
  }
  if (isNaN(highAlarm)) {
    alert("กรอกเลขน้ำมันที่เตือนว่าเกินเป็นตัวเลขเท่านั้น");
    return;
  }
  if (!highAlert.trim()) {
    alert("กรอกเลขน้ำมันที่เตือนน้ำมันสูง");
    return;
  }
  if (isNaN(highAlert)) {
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
  if (!waterHighAlarm.trim()) {
    alert("กรอกเลขเตือนน้ำมากเกินไป");
    return;
  }
  if (isNaN(waterHighAlarm)) {
    alert("กรอกเลขเตือนน้ำมากเป็นตัวเลขเท่านั้น");
    return;
  }

  const newCode = tankCode.trim();
  //const newVolume = parseInt(capacity) - 1000 //คำนวณ volume จาก capacity
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    CTL_CODE: ctlCode,
    NAME: tankName,
    PROBE_ID: probe,
    CAPACITY: capacity,
    CALC: calc,
    TYPE: tankType,
    VERTICAL: vertical,
    HORIZONTAL: horizontal,
    LENGTH: length,
    COMP_OIL: compOil,
    COMP_WATER: compWater,
    HIGHALARM: highAlarm,
    HIGHALERT: highAlert,
    LOWALARM: lowAlarm,
    WATERHIGH: waterHighAlarm,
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
    setProbe('0');
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setTankCode(user.CODE);
    setCtlCode(user.CTL_CODE || '')
    setTankName(user.NAME);
    setProbe(user.PROBE_ID || '');
    setCapacity(user.CAPACITY);
    setTankType(user.TYPE || '');
    setVertical(user.VERTICAL)
    setHorizontal(user.HORIZONTAL)
    setLength(user.LENGTH)
    //setCalc(user.VOLUME)
    setCompOil(user.COMP_OIL);
    setCompWater(user.COMP_WATER);
    setHighAlarm(user.HIGHALARM);
    setHighAlert(user.HIGHALERT);
    setLowAlarm(user.LOWALARM);
    setWaterHighAlarm(user.WATERHIGH);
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
    setCalc('')
    setCompOil('');
    setCompWater('');
    setHighAlarm('');
    setHighAlert('');
    setLowAlarm('');
    setWaterHighAlarm('');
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
              <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_Tank?.includes('W')) {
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
              <CFormSelect value={probe} onChange={(e) => setProbe(e.target.value)} style={{ width: '260px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก Probe</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                  <option value="5">5</option>
                  <option value="6">6</option>
                  <option value="7">7</option>
                  <option value="8">8</option>
                  <option value="9">9</option>
                  <option value="10">10</option>
                  <option value="11">11</option>
                  <option value="12">12</option>
                  <option value="13">13</option>
                  <option value="14">14</option>
                  <option value="15">15</option>
                  <option value="16">16</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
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
              <CFormLabel style={{ width: '163px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>Calc_CAPACITY (L) :</CFormLabel>
              <CFormInput type="text" value={formatNumber(calc)} onChange={(e) => setCalc(e.target.value)} style={{ width: '200px' }} placeholder="ขนาดแทงค์จากการคำนวณ" disabled={true}/>

              </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMP_OIL (MM) :</CFormLabel>
              <CFormInput type="text" value={compOil} onChange={(e) => setCompOil(e.target.value)} style={{ width: '200px' , marginRight: '15px'}} placeholder="ความสูงน้ำมัน"/>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMP_WATER (MM) :</CFormLabel>
              <CFormInput type="text" value={compWater} onChange={(e) => setCompWater(e.target.value)} style={{ width: '185px' }} placeholder="ความสูงน้ำ"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>HIGH_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={highAlarm} onChange={(e) => setHighAlarm(e.target.value)} style={{ width: '200px', marginRight: '10px'  }} placeholder="เตือนน้ำมันเกิน"/>
              <CFormLabel style={{ width: '135px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>HIGH_ALERT (L) :</CFormLabel>
              <CFormInput type="text" value={highAlert} onChange={(e) => setHighAlert(e.target.value)} style={{ width: '220px' }} placeholder="เตือนน้ำมันสูง"/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>LOW_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={lowAlarm} onChange={(e) => setLowAlarm(e.target.value)} style={{ width: '200px' , marginRight: '-12px'  }} placeholder="เตือนน้ำมันน้อยเกิน"/>
              <CFormLabel style={{ width: '220px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>WATER_HIGH_ALARM (L) :</CFormLabel>
              <CFormInput type="text" value={waterHighAlarm} onChange={(e) => setWaterHighAlarm(e.target.value)} style={{ width: '150px' }} placeholder="เตือนน้ำเริ่มสูง"/>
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