import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea,
  CDateRangePicker
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilBeaker, cilFilter, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { format } from 'date-fns';

const SmartTable = () => {
  const todayNow = new Date();
  const todayMidnight = new Date();
  todayMidnight.setHours(0,0,0,0)
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [consCode, setConsCode] = useState('');
  const [branch, setBranch] = useState('');
  const [employee, setEmployee] = useState('');
  const [department, setDepartment] = useState('');
  const [truck, setTruck] = useState('');
  const [type, setType] = useState('');
  const [miles, setMiles] = useState('');
  const [rate, setRate] = useState('');
  const [route, setRoute] = useState('');
  const [price, setPrice] = useState('');
  const [volume, setVolume] = useState('');
  const [amount, setAmount] = useState('');
  const [exportStart, setExportStart] = useState(todayMidnight);
  const [exportEnd, setExportEnd] = useState(todayNow);
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const columns = [
    { header: 'CODE', key: 'CODE', width: 25 },
    { header: 'DATE', key: 'DATE', width: 25 },
    { header: 'STATION', key: 'BRANCH', width: 30 },
    { header: 'EMPLOYEE', key: 'EMPLOYEE', width: 25 },
    { header: 'DEPARTMENT', key: 'DEPARTMENT', width: 20 },
    { header: 'TRUCK', key: 'TRUCK', width: 15 },
    { header: 'TYPE', key: 'TYPE', width: 25 },
    { header: 'MILES(KM)', key: 'MILES', width: 15 },
    { header: 'RATE(KM/L)', key: 'RATE', width: 15 },
    { header: 'ROUTE', key: 'ROUTE', width: 35 },
    { header: 'PRICE(BAHT/L)', key: 'PRICE', width: 20 },
    { header: 'VOLUME(L)', key: 'VOLUME', width: 15 },
    { header: 'AMOUNT(BAHT)', key: 'AMOUNT', width: 20 },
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
  
      const nowTime = new Date(user.DATE);
  
      return (
        (nowTime >= start && nowTime <= end)
      );
    });
  
    [...filteredUsers].forEach(user => {
      const price = Number(user.PRICE) || 0;
      const volume = Number(user.VOLUME) || 0;
      const amount = price * volume; // คำนวณ AMOUNT
      
      const row = worksheet.addRow([
        user.CODE,
        user.DATE,
        user.BRANCH,
        user.EMPLOYEE,
        user.DEPARTMENT,
        user.TRUCK,
        user.TYPE,
        user.MILES,
        user.RATE,
        user.ROUTE,
        user.PRICE,
        user.VOLUME,
        amount.toFixed(2) // แสดง AMOUNT เป็นทศนิยม 2 ตำแหน่ง,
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
const getNextCode = () => {
  // หาค่า CODE ล่าสุดที่เป็นตัวเลข
  const lastCode = users
    .map(user => parseInt(user.CODE, 10))
    .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
    .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

  return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
};

const handleGenerate = () => {
  if (!exportStart || !exportEnd) return;

  const start = new Date(exportStart);
  const end = new Date(exportEnd);

  const filteredUsers = usersData.filter(user => {
    const userDate = new Date(user.DATE);
    return userDate >= start && userDate <= end;
  });

  setUsers(filteredUsers);  // อัปเดต users ให้แสดงเฉพาะข้อมูลที่ตรงช่วงเวลา
  }

const addOrUpdateData = () => {

  const newCode = consCode.trim() ? consCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
  const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

  const newUser = {
    id: newId,
    CODE: newCode,
    BRANCH: branch,
    EMPLOYEE: employee,
    DEPARTMENT: department,
    TRUCK: truck,
    TYPE: type,
    MILES: miles,
    RATE: rate,
    ROUTE: route,
    PRICE: price,
    VOLUME: volume,
    AMOUNT: amount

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
 /* const openEditModal = (user) => {
    setCompCode(user.CODE);
    setCompName(user.COMPANY);
    setAddress(user.ADDRESS);
    setPhone(user.PHONE);
    setTaxID(user.TAX_ID);
    setBranch(user.BRANCH || '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setCompCode('');
    setCompName('');
    setAddress('');
    setPhone('');
    setTaxID('');
    setBranch('');
    setIsEditing(false);
    setEditingUser(null);
  };*/

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1800px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilFilter} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>FUEL COMSUMPTION REPORT</strong>
          </CCardHeader>

          <CCardBody>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '30px' , marginTop: '10px'  , marginLeft: '-15px'}}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '30px' , fontWeight: '500' }}>DATE RANGE :</CFormLabel>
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
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' , marginLeft: '40px' }}>
              <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              <CButton onClick={handleGenerate} style={{ backgroundColor: '#5856D6', width: '120px', marginLeft: '10px' }}
            >
              <span style={{ color: '#FF7F00' }}>✚</span>
              <span className="always-white-text">Generate</span>
            </CButton>

              {/*<CButton onClick={() => setVisible(true) }style={{ backgroundColor: '#5856D6'}}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span></CButton>*/}
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              //openEditModal={openEditModal}
              onDelete={deleteUser}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/*
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT SUPPLIER' : 'SUPPLIER SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={compCode} onChange={(e) => setCompCode(e.target.value)} style={{ width: '200px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>COMPANY :</CFormLabel>
              <CFormInput type="text" value={compName} onChange={(e) => setCompName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกชื่อบริษัท" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ADDRESS :</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }} placeholder="กรอกที่อยู่" />
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PHONE :</CFormLabel>
              <CFormInput type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '200px' }} placeholder="กรอกเบอร์โทรศัพท์" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TAX_ID :</CFormLabel>
              <CFormInput type="text" value={taxid} onChange={(e) => setTaxID(e.target.value)} style={{ width: '200px' }} placeholder="กรอกเลข Tax" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                  <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                  <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                  <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                  <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                  <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>
                  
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
      */}
    </CRow>
  );
}; 

export default SmartTable;