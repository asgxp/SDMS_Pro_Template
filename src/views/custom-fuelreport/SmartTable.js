import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDateRangePicker, CTimePicker 
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilPaintBucket, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { format } from 'date-fns';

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
  const [exportStart, setExportStart] = useState(null);
  const [exportEnd, setExportEnd] = useState(null);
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

  const columns = [
    { header: 'CODE', key: 'CODE', width: 25 },
    { header: 'BRANCH', key: 'BRANCH', width: 30 },
    { header: 'TANK', key: 'TANK', width: 30 },
    { header: 'SUPPLIER', key: 'SUPPLIER', width: 30 },
    { header: 'DATE START', key: 'START', width: 25 },
    { header: 'DATE END', key: 'END', width: 25 },
    { header: 'VOL START(L)', key: 'VOL_START', width: 20 },
    { header: 'VOL END(L)', key: 'VOL_END', width: 15 },
    { header: 'ACTUAL VOL(L)', key: 'ACTUAL_VOL', width: 20 },
    { header: 'DIFF(L)', key: 'DIFF_VOL', width: 15 },
  ]
  const handleExport = async () => {
    const fileName = document.querySelector('strong').innerText.trim() + '.xlsx';
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(document.querySelector('strong').innerText.trim());
  
    // แถวว่างบนสุด
    worksheet.addRow([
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
  
      return (
        (startTime >= start && startTime <= end) ||
        (endTime >= start && endTime <= end)
      );
    });
  
    [...filteredUsers].forEach(user => {
      const row = worksheet.addRow([
        user.CODE,
        user.BRANCH,
        user.TANK,
        user.SUPPLIER,
        user.START,
        user.END,
        user.VOL_START,
        user.VOL_END,
        user.ACTUAL_VOL,
        user.DIFF_VOL,
      ]);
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
  const newCode = loadCode.trim();
  const actualVol = parseFloat(volEnd) - parseFloat(volStart) 
  const diff = parseFloat(volume) - parseFloat(actualVol) 
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    BRANCH: branch,
    TANK: tank,
    FUEL: fuel,
    SUPPLIER: supplier,
    START: dateStart,
    END: dateEnd,
    VOLUME: volume,
    PRICE: price,
    DESCRIPTION: description,
    VOL_START: volStart,
    VOL_END: volEnd,
    ACTUAL_VOL: actualVol,
    DIFF_VOL: diff,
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
    setDateStart(user.START);
    setDateEnd(user.END)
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
        <CCard className="mb-4" style={{ width: '1600px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilPaintBucket} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>FUEL LOADING REPORT</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' , marginTop: '10px'  , marginLeft: '-15px'}}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '30px' , fontWeight: '500' }}>EXPORT RANGE :</CFormLabel>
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
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือก BRANCH</option>
                  <option value="สาขาปตท.สุขุมวิท">"สาขาปตท.สุขุมวิท"</option>
                  <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                  <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                  <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                  <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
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
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>VOL_START (L) :</CFormLabel>
              <CFormInput type="text" value={volStart} onChange={(e) => setVolStart(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder="ปริมาณน้ำมันก่อนลง"/>
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>VOL_END (L) :</CFormLabel>
              <CFormInput type="text" value={volEnd} onChange={(e) => setVolEnd(e.target.value)} style={{ width: '230px' }} placeholder="ปริมาณน้ำมันหลังลง" disabled={true}/>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ACTUAL_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={actualVol} onChange={(e) => setActualVol(e.target.value)} style={{ width: '200px' }} placeholder="ปริมาณน้ำมันที่ลงจริง" disabled={true}/>
              <CFormLabel style={{ width: '117px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DIFF_VOL (L) :</CFormLabel>
              <CFormInput type="text" value={diff} onChange={(e) => setDiff(e.target.value)} style={{ width: '230px' }} placeholder="น้ำมันที่สูญหาย" disabled={true}/>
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