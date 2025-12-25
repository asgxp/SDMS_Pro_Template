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
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const todayNow = new Date();
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0)
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [loadCode, setLoadCode] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [fuel, setFuel] = useState('');
  const [supplier, setSupplier] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [exportStart, setExportStart] = useState(todayMidnight);
  const [exportEnd, setExportEnd] = useState(todayNow);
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
    { header: 'ORDER VOL(L)', key: 'VOLUME', width: 20 },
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
      const start = Number(user.VOL_START) || 0;
      const end = Number(user.VOL_END) || 0;
      const actual = end - start;
      const volume = Number(user.VOLUME) || 0;
      const diff = actual - volume;
      const row = worksheet.addRow([
        user.CODE,
        user.BRANCH,
        user.TANK,
        user.SUPPLIER,
        user.START,
        user.END,
        user.VOL_START,
        user.VOL_END,
        actual.toFixed(2), // แสดง actual_vol เป็นทศนิยม 2 ตำแหน่ง
        user.VOLUME,
        Math.abs(diff).toFixed(2) // แสดง diff เป็นทศนิยม 2 ตำแหน่ง
      ]);

      const diffCell = row.getCell(11);
      diffCell.font = {
        color: { argb: diff >= 0 ? '008000' : 'FF0000' }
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

  const handleGenerate = () => {
    if (!exportStart || !exportEnd) return;

    const start = new Date(exportStart);
    const end = new Date(exportEnd);

    const filteredUsers = usersData.filter(user => {
      const startTime = new Date(user.START);
      const endTime = new Date(user.END);
      return (
        (startTime >= start && startTime <= end) ||
        (endTime >= start && endTime <= end)
      );
    });

    setUsers(filteredUsers);
  };
  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1600px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilPaintBucket} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('FUEL LOADING REPORT')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '27px', marginTop: '10px' }}>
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
              <CButton onClick={handleGenerate} style={{ backgroundColor: '#5856D6', width: '120px', marginLeft: '10px' }}>
                <span style={{ color: '#FF7F00' }}>✚</span>
                <span className="always-white-text">{t('Generate')}</span>
              </CButton>
            </div>

            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              onDelete={deleteUser}
            />
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default SmartTable;