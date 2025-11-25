import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilPrint } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faToiletsPortable } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const tankTypeOptions = [
    { value: 1, label: t("Horizontal Tank") },
    { value: 2, label: t("Vertical Tank") },
  ];


  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [tankCode, setTankCode] = useState('');
  const [tankName, setTankName] = useState('');
  const [controllerOptions, setControllerOptions] = useState([]);
  const [selectedController, setSelectedController] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [fuelNameOptions, setFuelNameOptions] = useState([]);
  const [selectedFuelName, setSelectedFuelName] = useState('');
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
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);

  const ApiBranch = useSelector((state) => state.ApiBranch);

  useEffect(() => {
    setBranchOptions(ApiBranch);
  }, [ApiBranch]);

  useEffect(() => {
    const fetchControllerOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Controller/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(ctl => ({
          label: ctl.Name,
          value: ctl.Code,
        }));

        setControllerOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Controller data", err);
      }
    };

    fetchControllerOptions();

  }, []);

  useEffect(() => {
    const fetchFuelNameOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/FuelGrade/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(fuelName => ({
          label: fuelName.Name,
          value: fuelName.Code,
        }));

        setFuelNameOptions(options);

      } catch (err) {
        console.error("Unable to retrieve FuelName data", err);
      }
    };

    fetchFuelNameOptions();

  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/Tank/page',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
          },
          withCredentials: true
        };

        const response = await axiosInstance.request(config);
        const apiData = response.data?.data || [];
        console.log("API Data:", apiData);

        // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
        const formatted = apiData.map((item, index) => ({
          Code: item.Code || '',
          Name: item.Name || '',
          Branch_Code: item.Branch_Code || '',
          Branch_Name: item.Branch_Name || '',
          FuelGrade_Code: item.FuelGrade_Code || '',
          FuelGrade_Name: item.FuelGrade_Name || '',
          CTL_Code: item.CTL_Code || '',
          CTL_Name: item.CTL_Name || '',
          DeviceMod: item.DeviceMod ?? '',
          ProbeId: item.ProbeId ?? 0,
          TankType: item.TankType ?? 1,
          TankHorizontalDiamete: item.TankHorizontalDiamete ?? '',
          TankVerticalDiamete: item.TankVerticalDiamete ?? '',
          TankLength: item.TankLength ?? '',
          Capacity: item.Capacity ?? '',
          TankRealCapacity: item.TankRealCapacity ?? '',
          CompOil: item.CompOil ?? '',
          CompWate: item.CompWate ?? '',
          HeightAlarm: item.HeightAlarm ?? '',
          HeightAlert: item.HeightAlert ?? '',
          LowAlarm: item.LowAlarm ?? '',
          WaterAlarm: item.WaterAlarm ?? '',
          /*
          TankHorizontalDiamete: item.TankHorizontalDiamete !== undefined && item.TankHorizontalDiamete !== null
            ? parseInt(item.TankHorizontalDiamete)
            : null,
          TankVerticalDiamete: item.TankVerticalDiamete !== undefined && item.TankVerticalDiamete !== null
            ? parseInt(item.TankVerticalDiamete)
            : null,
          TankLength: item.TankLength !== undefined && item.TankLength !== null
            ? parseInt(item.TankLength)
            : null,
          Capacity: item.Capacity !== undefined && item.Capacity !== null
            ? parseFloat(item.Capacity).toFixed(2)
            : null,
          TankRealCapacity: item.TankRealCapacity !== undefined && item.TankRealCapacity !== null
            ? parseInt(item.TankRealCapacity)
            : null,
          CompOil: item.CompOil !== undefined && item.CompOil !== null
            ? parseInt(item.CompOil)
            : null,
          CompWate: item.CompWate !== undefined && item.CompWate !== null
            ? parseInt(item.CompWate)
            : null,
          HeightAlarm: item.HeightAlarm !== undefined && item.HeightAlarm !== null
            ? parseFloat(item.HeightAlarm).toFixed(2)
            : null,
          HeightAlert: item.HeightAlert !== undefined && item.HeightAlert !== null
            ? parseFloat(item.HeightAlert).toFixed(2)
            : null,
          LowAlarm: item.LowAlarm !== undefined && item.LowAlarm !== null
            ? parseFloat(item.LowAlarm).toFixed(2)
            : null,
          WaterAlarm: item.WaterAlarm !== undefined && item.WaterAlarm !== null
            ? parseFloat(item.WaterAlarm).toFixed(2)
            : null,
            */
          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);


  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const columns = [
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'CTL_Name', key: 'CTL_Name', width: 15 },
    { header: 'NAME', key: 'Name', width: 35 },
    { header: 'FUEL NAME', key: 'FuelGrade_Name', width: 20 },
    { header: 'BRANCH', key: 'Branch_Name', width: 20 },
    { header: 'PROBE ID', key: 'ProbeId', width: 20 },
    { header: 'CAPACITY(L)', key: 'Capacity', width: 16 },
    { header: 'CALC_CAPACITY(L)', key: 'TankRealCapacity', width: 23 },
    { header: 'COMP OIL(MM)', key: 'CompOil', width: 18 },
    { header: 'COMP WATER(MM)', key: 'CompWate', width: 23 },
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

      const dataToExport =
        filteredItems && filteredItems.length > 0
          ? filteredItems
          : users;

      //  เพิ่มข้อมูลโดยใช้ column key ตรงกับ columns
      dataToExport.forEach(user => {
        const a = Number(user.TankHorizontalDiamete) || 0;
        const b = Number(user.TankVerticalDiamete) || 0;
        const l = Number(user.TankLength) || 0;
        const calc = Math.PI * a * b * l / 4_000_000;

        worksheet.addRow({
          Code: user.Code,
          CTL_Name: user.CTL_Name,
          Name: user.Name,
          FuelGrade_Name: user.FuelGrade_Name,
          Branch_Name: user.Branch_Name,
          ProbeId: user.ProbeId,
          Capacity: user.Capacity,
          TankRealCapacity: user.TankRealCapacity.toFixed(2),
          CompOil: user.CompOil,
          CompWate: user.CompWate,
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
      alert(t('Export failed. See console for details.'));
    }
  };


  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => {
      const filteredUsers = prevUsers.filter(user => user.Code !== userId);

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

  useEffect(() => {

    if (
      vertical && horizontal && length &&
      !isNaN(vertical) && !isNaN(horizontal) && !isNaN(length)
    ) {
      const a = parseFloat(horizontal); // mm
      const b = parseFloat(vertical);   // mm
      const l = parseFloat(length);     // mm

      const calc = Math.PI * a * b * l / 4_000_000;    // ลิตร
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


  const addOrUpdateData = async () => {

    //if (!deptName.trim()) return;
    // if (!tankCode.trim()) {
    //   alert("กรุณากรอก CODE");
    //   return;
    // }
    // /*if (!ctlCode.trim()) {
    //   alert("กรุณาเลือก CTL");
    //   return;
    // }*/
    // if (!tankName.trim()) {
    //   alert("กรุณากรอกชื่อแทงค์");
    //   return;
    // }
    // /*if (!probe.trim()) {
    //   alert("กรุณาเลือก Probe-ID");
    //   return;
    // }*/

    // if (!selectedBranch.trim()) {
    //   alert("กรุณาSelect Branch");
    //   return;
    // }
    // if (!selectedFuelName.trim()) {
    //   alert("กรุณาเลือกประเภทน้ำมัน");
    //   return;
    // }
    // if (capacity === '' || capacity === null) {
    //   alert("กรุณากรอกขนาดแทงค์");
    //   return;
    // }
    // if (isNaN(capacity)) {
    //   alert("กรุณากรอกขนาดแทงค์เป็นตัวเลข");
    //   return;
    // }
    // if (highAlarm === '' || highAlarm === null) {
    //   alert("กรอกเลขน้ำมันที่เตือนว่าเกิน");
    //   return;
    // }
    // if (isNaN(highAlarm)) {
    //   alert("กรอกเลขน้ำมันที่เตือนว่าเกินเป็นตัวเลขเท่านั้น");
    //   return;
    // }
    // if (highAlert === '' || highAlert === null) {
    //   alert("กรอกเลขน้ำมันที่เตือนน้ำมันสูง");
    //   return;
    // }
    // if (isNaN(highAlert)) {
    //   alert("กรอกเลขน้ำมันที่เตือนน้ำมันสูงเป็นตัวเลขเท่านั้น");
    //   return;
    // }
    // if (!lowAlarm === '' || lowAlarm === null) {
    //   alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกิน");
    //   return;
    // }
    // if (isNaN(lowAlarm)) {
    //   alert("กรอกเลขน้ำมันที่เตือนว่าน้อยเกินเป็นตัวเลขเท่านั้น");
    //   return;
    // }
    // if (waterHighAlarm === '' || waterHighAlarm === null) {
    //   alert("กรอกเลขเตือนน้ำมากเกินไป");
    //   return;
    // }
    // if (isNaN(waterHighAlarm)) {
    //   alert("กรอกเลขเตือนน้ำมากเป็นตัวเลขเท่านั้น");
    //   return;
    // }

    if (!tankCode.trim()) {
      alert(t("Please enter the tank code."));
      return;
    }
    /*
    if (!ctlCode.trim()) {
      alert("Please select a CTL.");
      return;
    }
    */
    if (!tankName.trim()) {
      alert(t("Please enter the tank name."));
      return;
    }
    /*
    if (!probe.trim()) {
      alert("Please select a Probe ID.");
      return;
    }
    */
    if (!selectedBranch.trim()) {
      alert(t("Please select a branch."));
      return;
    }
    if (!selectedFuelName.trim()) {
      alert(t("Please select the fuel type."));
      return;
    }
    if (capacity === '' || capacity === null) {
      alert(t("Please enter the tank capacity."));
      return;
    }
    if (isNaN(capacity)) {
      alert(t("Tank capacity must be a number."));
      return;
    }
    if (highAlarm === '' || highAlarm === null) {
      alert(t("Please enter the high-level alarm value."));
      return;
    }
    if (isNaN(highAlarm)) {
      alert(t("High-level alarm value must be a number."));
      return;
    }
    if (highAlert === '' || highAlert === null) {
      alert(t("Please enter the high-level alert value."));
      return;
    }
    if (isNaN(highAlert)) {
      alert(t("High-level alert value must be a number."));
      return;
    }
    if (lowAlarm === '' || lowAlarm === null) {
      alert(t("Please enter the low-level alarm value."));
      return;
    }
    if (isNaN(lowAlarm)) {
      alert(t("Low-level alarm value must be a number."));
      return;
    }
    if (waterHighAlarm === '' || waterHighAlarm === null) {
      alert(t("Please enter the high water alarm value."));
      return;
    }
    if (isNaN(waterHighAlarm)) {
      alert(t("High water alarm value must be a number."));
      return;
    }


    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Tank',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: tankCode,
          Name: tankName,
          CTL_Code: selectedController,
          Branch_Code: selectedBranch,
          FuelGrade_Code: selectedFuelName,
          ProbeId: parseInt(probe),
          DeviceMod:
            parseInt(probe) === 0
              ? 1
              : (!selectedController || selectedController.trim() === '')
                ? 3
                : 2,
          TankType: tankType,
          TankHorizontalDiamete: horizontal,
          TankVerticalDiamete: vertical,
          TankLength: length,
          Capacity: capacity,
          TankRealCapacity: calc,
          CompOil: compOil,
          CompWate: compWater,
          HeightAlarm: highAlarm,
          HeightAlert: highAlert,
          LowAlarm: lowAlarm,
          WaterAlarm: waterHighAlarm,
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      console.log("addOrUpdateData:", apiData);


      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        CTL_Code: selectedController,
        CTL_Name: controllerOptions.find(b => b.value === selectedController)?.label || '',
        Branch_Code: selectedBranch,
        Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
        FuelGrade_Code: selectedFuelName,
        FuelGrade_Name: fuelNameOptions.find(b => b.value === selectedFuelName)?.label || '',
        ProbeId: apiData.ProbeId,
        TankType: apiData.TankType,
        TankHorizontalDiamete: apiData.TankHorizontalDiamete,
        TankVerticalDiamete: apiData.TankVerticalDiamete,
        TankLength: apiData.TankLength,
        Capacity: apiData.Capacity,
        TankRealCapacity: apiData.TankRealCapacity,
        CompOil: apiData.CompOil,
        CompWate: apiData.CompWate,
        HeightAlarm: apiData.HeightAlarm,
        HeightAlert: apiData.HeightAlert,
        LowAlarm: apiData.LowAlarm,
        WaterAlarm: apiData.WaterAlarm,
        EDIT: '',
      };


      setUsers(prevUsers => {
        if (isEditing) {

          return prevUsers.map(user => (user.Code === editingUser.Code ? newUser : user));
        }
        return [...prevUsers, newUser];
      });

      closeModal();
      Swal.fire({
        icon: "success",
        title: t("Data added successfully"),
        showConfirmButton: false,
        timer: 1800
      });

      //const newCode = tankCode.trim();
      //const newVolume = parseInt(capacity) - 1000 //คำนวณ volume จาก capacity
      //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

      //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    } catch (error) {
      console.error("🔴 ERROR:", error.response?.data || error.message);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
      //alert(error.response?.data?.Error?.message || "An error occurred while adding the information");
    }
  }

  const openAddModal = () => {
    setProbe('0');
    setTankType(1);
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setTankCode(user.Code);
    setSelectedController(user.CTL_Code || '')
    setSelectedBranch(user.Branch_Code || '')
    setSelectedFuelName(user.FuelGrade_Code || '')
    setTankName(user.Name);
    setProbe(user.ProbeId ?? 0);
    setCapacity(user.Capacity);
    setTankType(user.TankType ?? 1);
    setVertical(user.TankVerticalDiamete)
    setHorizontal(user.TankHorizontalDiamete)
    setLength(user.TankLength)
    //setCalc(user.VOLUME)
    setCompOil(user.CompOil);
    setCompWater(user.CompWate);
    setHighAlarm(user.HeightAlarm);
    setHighAlert(user.HeightAlert);
    setLowAlarm(user.LowAlarm);
    setWaterHighAlarm(user.WaterAlarm);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setTankCode('');
    setSelectedController('')
    setSelectedBranch('')
    setSelectedFuelName('')
    setTankName('');
    setProbe('');
    setCapacity('');
    setTankType('');
    setVertical('')
    setHorizontal('')
    setLength('')
    //setCalc(user.VOLUME)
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
        <CCard className="mb-4" style={{ width: '1500px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FontAwesomeIcon icon={faToiletsPortable} className="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('TANK')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_Tank?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ marginLeft: '8px', backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Tank')}</span>
              </CButton>
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
              key={users.length}
              setFilteredItemsParent={setFilteredItems}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT TANK') : t('TANK SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={tankCode} onChange={(e) => setTankCode(e.target.value)} style={{ width: '200px', marginRight: '-30px' }} placeholder={t("Enter Code")} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK_NAME :')}</CFormLabel>
              <CFormInput type="text" value={tankName} onChange={(e) => setTankName(e.target.value)} style={{ width: '245px' }} placeholder={t("Enter Tank Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CTL_CODE :')}</CFormLabel>
              <CFormSelect value={selectedController} onChange={(e) => setSelectedController(e.target.value)} style={{ width: '200px' }}>
                <option value="">{t('Select Controller')}</option>
                {controllerOptions.map((controller) => (
                  <option key={controller.value} value={controller.value}>
                    {controller.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginLeft: '-20px', marginRight: '10px', fontWeight: '500' }}>{t('PROBE_ID :')}</CFormLabel>
              <CFormSelect value={probe} onChange={(e) => setProbe(e.target.value)} style={{ width: '265px', marginRight: '-20px' }}>
                <option value="" disabled>{t('Select Probe')}</option>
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

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px', marginRight: '-40px' }}>
                <option value="" disabled={true}>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '155px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL NAME :')}</CFormLabel>
              <CFormSelect value={selectedFuelName} onChange={(e) => setSelectedFuelName(e.target.value)} style={{ width: '250px' }}>
                <option value="" disabled={true}>{t('Select Fuel')}</option>
                {fuelNameOptions.map((fuelName) => (
                  <option key={fuelName.value} value={fuelName.value}>
                    {fuelName.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CAPACITY (L) :')}</CFormLabel>
              <CFormInput type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder={t("Enter Capacity")} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK TYPE :')}</CFormLabel>
              <CFormSelect value={tankType} onChange={(e) => setTankType(Number(e.target.value))} style={{ width: '255px' }}>
                <option value="" disabled>{t('Select Tank Type')}</option>
                {tankTypeOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('VERTICAL (MM) :')}</CFormLabel>
              <CFormInput type="text" value={vertical} onChange={(e) => setVertical(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder={t("Vertical Diameter")} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('HORIZONTAL (MM) :')}</CFormLabel>
              <CFormInput type="text" value={horizontal} onChange={(e) => setHorizontal(e.target.value)} style={{ width: '200px' }} placeholder={t("Horizontal Diameter")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK LENGTH (MM) :')}</CFormLabel>
              <CFormInput type="text" value={length} onChange={(e) => setLength(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Tank Length")} />
              <CFormLabel style={{ width: '163px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('Calc_CAPACITY (L) :')}</CFormLabel>
              <CFormInput type="text" value={formatNumber(calc)} onChange={(e) => setCalc(e.target.value)} style={{ width: '200px' }} placeholder={t("Calculate Tank")} disabled={true} />

            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('COMP_OIL (MM) :')}</CFormLabel>
              <CFormInput type="text" value={compOil} onChange={(e) => setCompOil(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder={t("Compensate Oil")} />
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('COMP_WATER (MM) :')}</CFormLabel>
              <CFormInput type="text" value={compWater} onChange={(e) => setCompWater(e.target.value)} style={{ width: '185px' }} placeholder={t("Compensate Water")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('HIGH_ALARM (L) :')}</CFormLabel>
              <CFormInput type="text" value={highAlarm} onChange={(e) => setHighAlarm(e.target.value)} style={{ width: '200px', marginRight: '10px' }} placeholder={t("Enter High Alarm")} />
              <CFormLabel style={{ width: '135px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('HIGH_ALERT (L) :')}</CFormLabel>
              <CFormInput type="text" value={highAlert} onChange={(e) => setHighAlert(e.target.value)} style={{ width: '220px' }} placeholder={t("Enter High Alert")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('LOW_ALARM (L) :')}</CFormLabel>
              <CFormInput type="text" value={lowAlarm} onChange={(e) => setLowAlarm(e.target.value)} style={{ width: '200px', marginRight: '-12px' }} placeholder={t("Enter Low Alarm")} />
              <CFormLabel style={{ width: '220px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('WATER_HIGH_ALARM (L) :')}</CFormLabel>
              <CFormInput type="text" value={waterHighAlarm} onChange={(e) => setWaterHighAlarm(e.target.value)} style={{ width: '150px' }} placeholder={t("Enter Water High Alarm")} />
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