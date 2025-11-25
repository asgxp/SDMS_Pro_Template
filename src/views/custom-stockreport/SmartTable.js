import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CFormLabel, CDateRangePicker
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilBeaker, cilPrint, cilClipboard } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { format, parse } from 'date-fns';
import { useSelector, useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const todayNow = new Date();
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0)
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [stockId, setStockId] = useState('');
  //const [branch, setBranch] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  //const [tank, setTank] = useState('');
  const [tankOptions, setTankOptions] = useState([]);
  const [selectedTank, setSelectedTank] = useState(null);
  const [description, setDescription] = useState('');
  const [fuelBefore, setFuelBefore] = useState('');
  const [fuelCurrent, setFuelCurrent] = useState('');
  const [variant, setVariant] = useState('');
  const [exportStart, setExportStart] = useState(todayMidnight);
  const [exportEnd, setExportEnd] = useState(todayNow);
  const [editBy, setEditBy] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);


  const handleGenerate = async (page = 1) => {

    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: `/api/AdjustOil/page?page=${page}&limit=1000&TimeStart=${exportStart.toISOString()}&TimeEnd=${exportEnd.toISOString()}`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        withCredentials: true
      };


      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || [];

      // console.log(response.data)
      // console.log("API Data:", apiData);
      // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
      const formatted = apiData.map((item, index) => ({
        id: item.id,
        Branch_Name: item.Branch_Name || '',
        Tank_Name: item.Tank_Name || '',
        Description: item.Description || '',
        FuelNow: item.FuelNow ?? 0,
        FuelActual: item.FuelActual ?? 0,
        Fueldiff: item.Fueldiff ?? 0,
        Create_User: item.Create_User || '',
        Create_Time: item.Create_Time.split('.')[0] || '',
        EDIT: '',
      }));
      console.log("Fetching formatted:", formatted);

      if (page === 1) {
        // ถ้าเป็นหน้าแรก ให้รีเซ็ต users
        setUsers(formatted);
      } else {
        // ถ้าไม่ใช่หน้าแรก ให้เพิ่มข้อมูลใหม่เข้าไป
        // const existingIds = new Set(users.map(user => user.id));
        // const newUsers = formatted.filter(user => !existingIds.has(user.id));
        setUsers(prevUsers => [...prevUsers, ...formatted]);
      }

      if (page < response.data.total_pages) {
        await handleGenerate(page + 1); // ถ้ายังมีหน้าถัดไป ให้เรียก handleGenerate อีกครั้ง
      }
    } catch (error) {
      console.error('API fetch error:', error);
    }
  }

  useEffect(() => {

    handleGenerate();
  }, []);

  const columns = [
    { header: 'id', key: 'id', width: 15 },
    { header: 'DATE', key: 'Create_Time', width: 25 },
    { header: 'BRANCH', key: 'Branch_Name', width: 35 },
    { header: 'TANK', key: 'Tank_Name', width: 30 },
    { header: 'DESCRIPTION', key: 'Description', width: 30 },
    { header: 'FUEL_BEFORE(L)', key: 'FuelNow', width: 20 },
    { header: 'CURRENT_FUEL(L)', key: 'FuelActual', width: 20 },
    { header: 'VARIANT(L)', key: 'Fueldiff', width: 15 },
    { header: 'EDIT_BY', key: 'Create_User', width: 15 },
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

    const dataToExport =
      filteredItems && filteredItems.length > 0
        ? filteredItems
        : users;

    const start = exportStart ? new Date(exportStart) : null;
    const end = exportEnd ? new Date(exportEnd) : null;

    // ฟิลเตอร์ข้อมูลตามช่วงเวลา ถ้าไม่ได้เลือกให้ดึงทั้งหมด
    // const filteredUsers = users.filter(user => {
    //   if (!start || !end) return true;

    //   const dateTime = new Date(user.Create_Time);

    //   return (
    //     (dateTime >= start && dateTime <= end)
    //   );
    // });
    const finalExportData = dataToExport.filter(user => {
      if (!start || !end) return true;
      const dateTime = new Date(user.Create_Time);
      return dateTime >= start && dateTime <= end;
    });

    // [...filteredUsers].forEach(user => {
    //   const fuelBefore = Number(user.FuelNow) || 0;
    //   const currentFuel = Number(user.FuelActual) || 0;
    //   const variantRaw = fuelBefore - currentFuel;
    //   const variant = Math.abs(variantRaw); // ทำให้เป็นค่าบวกเสมอ 

    //   const row = worksheet.addRow([
    //     user.id,
    //     user.Create_Time,
    //     user.Branch_Name,
    //     user.Tank_Name,
    //     user.Description,
    //     user.FuelNow,
    //     user.FuelActual,
    //     variant,
    //     user.Create_User,
    //   ]);

    //   const variantCell = row.getCell(8);
    //   variantCell.font = {
    //     color: { argb: variantRaw >= 0 ? 'FF0000' : '008000' }
    //   }
    // });

    finalExportData.forEach(user => {
      const fuelBefore = Number(user.FuelNow) || 0;
      const currentFuel = Number(user.FuelActual) || 0;
      const variantRaw = fuelBefore - currentFuel;
      const variant = Math.abs(variantRaw); // ทำให้เป็นค่าบวกเสมอ 

      const row = worksheet.addRow([
        user.id,
        user.Create_Time,
        user.Branch_Name,
        user.Tank_Name,
        user.Description,
        user.FuelNow,
        user.FuelActual,
        variant,
        user.Create_User,
      ]);

      const variantCell = row.getCell(8);
      variantCell.font = {
        color: { argb: variantRaw >= 0 ? 'FF0000' : '008000' }
      }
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

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1550px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilBeaker} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('STOCK ADJUSTMENT REPORT')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', alignItems: 'center', marginTop: '10px', marginBottom: '27px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DATE RANGE :')}</CFormLabel>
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
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginLeft: '30px' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => handleGenerate()} style={{ backgroundColor: '#198754', width: '120px', marginLeft: '10px', color: 'white' }}>
                <CIcon icon={cilClipboard} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />
                <span className="always-white-text">{t('Generate')}</span>
              </CButton>

            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
              setFilteredItemsParent={setFilteredItems}
            />
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default SmartTable;