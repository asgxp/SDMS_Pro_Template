import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea,
  CDateRangePicker
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilBeaker, cilFilter, cilPrint, cilClipboard } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { format } from 'date-fns';
import { useSelector, useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const todayNow = new Date();
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0)

  const [exportStart, setExportStart] = useState(todayMidnight);
  const [exportEnd, setExportEnd] = useState(todayNow);
  const [users, setUsers] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);

  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า


  const ApiBranch = useSelector((state) => state.ApiBranch)

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // useEffect(() => {
  //   const fetchEmployeeOptions = async () => {
  //     const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

  //     try {
  //       const response = await axiosInstance.get("/api/Employee/page", {
  //         headers: { Authorization: `Bearer ${token}` },
  //         withCredentials: true,
  //       });

  //       // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
  //       const options = response.data.data.map(emp => ({
  //         label: emp.Name,
  //         value: emp.Code,
  //         branch_code: emp.Branch_Code,
  //         branch_name: emp.Branch_Name,
  //       }));

  //       setEmployeeOptions(options);

  //     } catch (err) {
  //       console.error("Unable to retrieve Employee data", err);
  //     }
  //   };

  //   fetchEmployeeOptions();

  // }, []);

  const handleGenerate = async (page = 1) => {
    console.log('page (raw) =', page)

    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: `/api/JobFueling/page?InJobStatus=C,M,JC&page=${page}&limit=1000&TimeStart=${exportStart.toISOString()}&TimeEnd=${exportEnd.toISOString()}`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || [];
      console.log('Raw API data:', apiData);

      // console.log(response.data)
      // console.log("API Data:", apiData);
      // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
      const formatted = apiData.map((item, index) => {
        const data = {
          id: item.id,
          Branch_Name: item.Branch_Name || '',
          Emp_Name: item.Emp_Name || '',
          Emp_Branch: ApiBranch.find(itemBranch => itemBranch.value === item.Emp_Branch)?.label || "",
          Truck_Name: item.Truck_Name || '',
          Truck_Branch: ApiBranch.find(itemBranch => itemBranch.value === item.Truck_Branch)?.label || "",
          //Route_Name: item.Route_Name || '',
          StatusNew_Time: item.StatusNew_Time || '',
          StatusFuelEnd_Time: item.StatusFuelEnd_Time || '',
          StatusJobEnd_Time: item.StatusJobEnd_Time || '',
          Dep_Name: item.Dep_Name || '',
          TruckType_Name: item.TruckType_Name || '',
          Dose: item.Dose, //  เพิ่มตรงนี้
          OperationMode: item.OperationMode, //  เพิ่มตรงนี้
          Route_Name: item.Route_Name || '',
          Price: item.Price,
          Volume: item.Volume,
          Amount: item.Amount,
          MilesBefore: item.MilesBefore,
          MilesBehind: item.MilesBehind,
          Truck_KMPerLIT: item.Truck_KMPerLIT,
          Description: item.Description,
          JobStatus: item.JobStatus || '',
          EDIT: '',
        }

        if (item.JobStatus && item.JobStatus === 'M') {
          // data._props = { color: 'primary', align: 'middle' }
        }
        return data

      }
      );
      console.log('Raw API data:', apiData);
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

  // const results = data.map(item => {
  //   const fuelEnd = new Date(item.StatusFuelEnd_Time); // แปลงเป็น Date object
  //   const jobEnd = new Date(item.StatusJobEnd_Time);   // แปลงเป็น Date object

  //   // คำนวณความต่างเป็นมิลลิวินาที
  //   const diffMs = jobEnd - fuelEnd;

  //   // แปลงเป็นชั่วโมง
  //   const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  //   return {
  //     ...item,
  //     HoursDifference: diffHours, // เพิ่มฟิลด์ชั่วโมงต่าง
  //   };
  // });

  useEffect(() => {

    handleGenerate();
  }, []);

  const calcOrderVolume = (item) => {
    const dose = parseFloat(item.Dose);
    const price = parseFloat(item.Price);
    if (!isNaN(dose) && !isNaN(price)) {
      if (item.OperationMode === 'Amount') {
        return isNaN(dose / price) ? 'FullTank' : formatNumber(dose / price);
      } else if (item.OperationMode === 'Volume') {
        return isNaN(dose) ? 'FullTank' : formatNumber(dose);
      }
    }
    return 'FullTank';
  };

  const calcOrderAmount = (item) => {
    const dose = parseFloat(item.Dose);
    const price = parseFloat(item.Price);
    if (!isNaN(dose) && !isNaN(price)) {
      if (item.OperationMode === 'Amount') {
        return isNaN(dose) ? 'FullTank' : formatNumber(dose);
      } else if (item.OperationMode === 'Volume') {
        return isNaN(dose * price) ? 'FullTank' : formatNumber(dose * price);
      }
    }
    return 'FullTank';
  };

  const calcMileage = (item) => {
    return parseFloat(item.MilesBehind || 0) - parseFloat(item.MilesBefore || 0);
  };

  const calcMileageSafe = (item) => {
    const before = parseFloat(item.MilesBefore);
    const behind = parseFloat(item.MilesBehind);
    if (isNaN(before) || isNaN(behind) || behind <= before || before <= 0 || behind <= 0) return '-';
    return behind - before;
  };

  const calcFuelConsumption = (item) => {
    const mileage = calcMileageSafe(item);
    const volume = parseFloat(item.Volume);

    if (mileage === '-' || isNaN(volume) || volume <= 0) {
      return '-';
    }

    return formatNumber(mileage / volume);
  };




  const columns = [
    // { header: 'id', key: 'id', width: 25 },
    { header: 'DATE', key: 'StatusNew_Time', width: 25 },
    { header: 'GAS STATION', key: 'Branch_Name', width: 30 },
    { header: 'EMPLOYEE', key: 'Emp_Name', width: 30 },
    { header: 'BRANCH', key: 'Emp_Branch', width: 30 },
    { header: 'DEPARTMENT', key: 'Dep_Name', width: 20 },
    { header: 'TRUCK', key: 'Truck_Name', width: 15 },
    { header: 'TRUCK OWNER', key: 'Truck_Branch', width: 20 },
    { header: 'TYPE', key: 'TruckType_Name', width: 25 },
    { header: 'MILEAGE START(KM)', key: 'MilesBefore', width: 20 },
    { header: 'MILEAGE END(KM)', key: 'MilesBehind', width: 20 },
    { header: 'MILEAGE(KM)', key: 'calcMileage', width: 15 },
    //{ header: 'RATE(KM/L)', key: 'Truck_KMPerLIT', width: 15 },
    // { header: 'ROUTE', key: 'Route_Name', width: 35 },
    { header: 'PRICE(BAHT/L)', key: 'Price', width: 20 },
    { header: 'ORDER TYPE', key: 'OperationMode', width: 15 },
    {
      header: 'ORDER VOLUME', key: 'OrderVolume', width: 20,
    },
    {
      header: 'ORDER AMOUNT', key: 'OrderAmount', width: 20,
    },
    { header: 'VOLUME(L)', key: 'Volume', width: 15 },
    { header: 'AMOUNT(BAHT)', key: 'Amount', width: 20 },
    { header: 'FUEL CONSUMPTION', key: 'FuelConsumption', width: 20 },
    { header: 'DESCRIPTION', key: 'Description', width: 20 },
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
    worksheet.addRow(columns.map(col => col.header));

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

    // ฟิลเตอร์ข้อมูล
    // const filteredUsers = users.filter(user => {
    //   if (!start || !end) return true;
    //   const nowTime = new Date(user.StatusNew_Time);
    //   return nowTime >= start && nowTime <= end;
    // });

    const finalExportData = dataToExport.filter(user => {
      if (!start || !end) return true;
      const nowTime = new Date(user.StatusNew_Time);
      return nowTime >= start && nowTime <= end;
    });

    finalExportData.forEach(user => {
      const safeMileage = calcMileageSafe(user); // คำนวณแล้ว
      worksheet.addRow({
        id: user.id,
        StatusNew_Time: user.StatusNew_Time ? format(new Date(user.StatusNew_Time), 'yyyy/MM/dd HH:mm:ss') : '',
        Branch_Name: user.Branch_Name,
        Emp_Name: user.Emp_Name,
        Emp_Branch: user.Emp_Branch,
        Dep_Name: user.Dep_Name,
        Truck_Name: user.Truck_Name,
        Truck_Branch: user.Truck_Branch,
        TruckType_Name: user.TruckType_Name,
        MilesBefore: (parseFloat(user.MilesBefore) > 0) ? user.MilesBefore : '-',
        MilesBehind: (parseFloat(user.MilesBehind) > 0) ? user.MilesBehind : '-',
        calcMileage: safeMileage,
        Price: user.Price,
        OperationMode: user.OperationMode,
        OrderVolume: calcOrderVolume(user),
        OrderAmount: calcOrderAmount(user),
        Volume: user.Volume?.toFixed(2),
        Amount: user.Amount?.toFixed(2),
        FuelConsumption:
          safeMileage === '-' || !user.Volume || parseFloat(user.Volume) <= 0
            ? '-'
            : formatNumber(safeMileage / parseFloat(user.Volume)),
        Description: user.Description
      });
    });

    // Styling header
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

    // Styling data rows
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
    setUsers(prevUsers => {
      const filteredUsers = prevUsers.filter(user => user.id !== userId);

      // คำนวณจำนวนหน้าหลังลบ
      const totalPagesAfterDelete = Math.ceil(filteredUsers.length / itemsPerPage);

      // ถ้าหน้าปัจจุบันเกินหน้าสูงสุด ให้ลด currentPage ลง 1
      setCurrentPage((prevPage) => {
        if (prevPage > totalPagesAfterDelete && prevPage > 1) {
          return prevPage - 1;
        }
        return prevPage;
      });

      return filteredUsers;
    });
  };


  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '2700px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilFilter} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('FUEL COMSUMPTION REPORT')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px', marginTop: '10px', marginLeft: '-15px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '30px', fontWeight: '500' }}>{t('DATE RANGE :')}</CFormLabel>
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
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginLeft: '40px' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => handleGenerate()} style={{ backgroundColor: '#198754', width: '120px', marginLeft: '10px', color: 'white' }}
              >
                <CIcon icon={cilClipboard} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />
                <span className="always-white-text">{t('Generate')}</span>
              </CButton>

              {/*<CButton onClick={() => setVisible(true) }style={{ backgroundColor: '#5856D6'}}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">Add Data</span></CButton>*/}
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              //openEditModal={openEditModal}
              onDelete={deleteUser}
              setFilteredItemsParent={setFilteredItems}
            />
          </CCardBody>
        </CCard>
      </CCol>


    </CRow>
  );
};

export default SmartTable;