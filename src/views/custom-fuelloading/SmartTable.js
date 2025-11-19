import React, { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux'
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDateRangePicker, CTimePicker
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilPaintBucket, cilPrint, cilClipboard } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { faLessThanEqual } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { format, max, parse } from 'date-fns';
import { exportStyledExcel } from '../../utils/exportExcel'
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'



const SmartTable = () => {
  const { t } = useTranslation()
  const todayNow = new Date();
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0)
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [loadId, setLoadId] = useState('');
  //const [branch, setBranch] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  //const [tank, setTank] = useState('');
  const [tankOptions, setTankOptions] = useState([]);
  const [selectedTank, setSelectedTank] = useState(null);
  //const [fuel, setFuel] = useState('');
  const [fuelOptions, setFuelOptions] = useState([]);
  const [selectedFuel, setSelectedFuel] = useState(null);
  //const [supplier, setSupplier] = useState('');
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [dateStart, setDateStart] = useState(todayMidnight);
  const [dateEnd, setDateEnd] = useState(todayNow);
  const [exportStart, setExportStart] = useState(todayMidnight);
  const [exportEnd, setExportEnd] = useState(todayNow);
  const [genStart, setGenStart] = useState(todayMidnight);
  const [genEnd, setGenEnd] = useState(todayNow);
  const [volume, setVolume] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('')
  const [volStart, setVolStart] = useState('')
  const [volEnd, setVolEnd] = useState('')
  const [actualVol, setActualVol] = useState('');
  const [diff, setDiff] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const columns = [
    //{ header: 'CODE', key: 'Code', width: 25 },
    { header: 'Branch Name', key: 'Branch_Name', width: 25 },
    { header: 'Tank Name', key: 'Tank_Name', width: 25 },
    { header: 'Supplier', key: 'Supplier_Name', width: 25 },
    { header: 'Description', key: 'Description', width: 30 },
    { header: 'Start Time', key: 'TimeStart', width: 22 },
    { header: 'End Time', key: 'TimeEnd', width: 22 },
    { header: 'Volume Start', key: 'VolumeStart', width: 15 },
    { header: 'Volume End', key: 'VolumeEnd', width: 15 },
    { header: 'Actual Volume', key: 'ActualVol', width: 15 },
    { header: 'Ordered Volume', key: 'Volume', width: 15 },
    { header: 'Diff', key: 'Diff', width: 12 },
  ]


  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions(ApiBranch)

  }, [ApiBranch])

  const handleBranchChange = async (branch) => {
    setSelectedBranch(branch);
    setSelectedTank(null);
    setSelectedFuel(null);
    setSelectedSupplier(null);
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    try {
      const tankRes = await axiosInstance.get("/api/Tank/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const supplierRes = await axiosInstance.get("/api/Supplier/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const filteredTank = tankRes.data.data.filter(tank => tank.Branch_Code === branch.value);

      // map dropdown
      const tankOptions = filteredTank.map(tank => ({
        label: tank.Name,
        value: tank.Code,
        FuelGrade_Code: tank.FuelGrade_Code,
        FuelGrade_Name: tank.FuelGrade_Name,
      }));

      const allSuppliers = supplierRes.data.data;

      const filteredSupplier = allSuppliers.filter(supplier =>
        supplier.Branch_Code === branch.value || supplier.Branch_Code === 'ALL'
      );

      const supplierOptions = filteredSupplier.map(supplier => ({
        label: supplier.Name,
        value: supplier.Code
      }))

      setTankOptions(tankOptions);
      setSupplierOptions(supplierOptions);
      if (tankOptions.length === 1) {
        const onlyTank = tankOptions[0]
        setSelectedTank(onlyTank.value)
        setSelectedFuel({
          label: onlyTank.FuelGrade_Name,
          value: onlyTank.FuelGrade_Code,
        })
      }

      // ถ้ามี supplier เดียว auto-select
      if (supplierOptions.length === 1) setSelectedSupplier(supplierOptions[0])
    } catch (error) {
      console.error("Error loading tanks or suppliers:", error);
    }
  };

  const handleTankChange = (e) => {
    const selectedTankCode = e.target.value;
    setSelectedTank(selectedTankCode);

    const selected = tankOptions.find(t => t.value === selectedTankCode);
    if (selected) {
      setSelectedFuel({
        label: selected.FuelGrade_Name,
        value: selected.FuelGrade_Code,
      });
    } else {
      setSelectedFuel(null);
    }
  };

  const handleExport = async () => {
    // const title = document.querySelector('strong').innerText.trim()
    const fileName = document.querySelector('strong').innerText.trim() + '.xlsx';
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(document.querySelector('strong').innerText.trim());

    //  แถวแรก: แสดงช่วงเวลา export
    worksheet.addRow([
      `Start: ${exportStart ? format(new Date(exportStart), 'yyyy/MM/dd HH:mm:ss') : ''}`,
      `End: ${exportEnd ? format(new Date(exportEnd), 'yyyy/MM/dd HH:mm:ss') : ''}`,
    ])

    //  หัวตาราง
    // const columns = [
    // { header: 'Branch Name', key: 'Branch_Name', width: 25 },
    // { header: 'Tank Name', key: 'Tank_Name', width: 25 },
    // { header: 'Supplier', key: 'Supplier_Name', width: 25 },
    // { header: 'Description', key: 'Description', width: 30 },
    // { header: 'Start Time', key: 'TimeStart', width: 22 },
    // { header: 'End Time', key: 'TimeEnd', width: 22 },
    // { header: 'Volume Start', key: 'VolumeStart', width: 15 },
    // { header: 'Volume End', key: 'VolumeEnd', width: 15 },
    // { header: 'Actual Volume', key: 'ActualVol', width: 15 },
    // { header: 'Ordered Volume', key: 'Volume', width: 15 },
    // { header: 'Diff', key: 'Diff', width: 12 },
    // ]
    worksheet.addRow(columns.map(col => col.header));

    worksheet.columns = columns.map(col => ({
      key: col.key,
      width: col.width
    }));
    //const headerRow = worksheet.addRow(columns.map(col => col.header))

    const dataToExport =
      filteredItems && filteredItems.length > 0
        ? filteredItems
        : users;
    //  ฟิลเตอร์ข้อมูลตามช่วงเวลา
    const start = exportStart ? new Date(exportStart) : null
    const end = exportEnd ? new Date(exportEnd) : null

    const finalExportData = dataToExport.filter(user => {
      if (!start || !end) return true
      const startTime = new Date(user.TimeStart)
      const endTime = new Date(user.TimeEnd)
      return (
        (startTime >= start && startTime <= end) ||
        (endTime >= start && endTime <= end)
      )
    })

    //  สร้างข้อมูล export
    finalExportData.forEach(user => {
      const fuelBefore = Number(user.VolumeStart) || 0
      const currentFuel = Number(user.VolumeEnd) || 0
      const orderFuel = Number(user.Volume) || 0
      const actual = currentFuel - fuelBefore
      const diff = actual - orderFuel

      const row = worksheet.addRow({
        Branch_Name: user.Branch_Name,
        Tank_Name: user.Tank_Name,
        Supplier_Name: user.Supplier_Name,
        Description: user.Description,
        TimeStart: user.TimeStart,
        TimeEnd: user.TimeEnd,
        VolumeStart: fuelBefore,
        VolumeEnd: currentFuel,
        ActualVol: actual.toFixed(2),
        Volume: orderFuel,
        Diff: diff.toFixed(2),
      })

      //  สีของ Diff (เขียว/แดง)
      const diffCell = row.getCell('Diff')
      diffCell.font = { color: { argb: diff >= 0 ? '008000' : 'FF0000' } }
    })

    //  สไตล์หัวตาราง
    worksheet.getRow(2).eachCell(cell => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF225EC4' } }
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      }
    })

    //  เส้นขอบทุก cell
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber <= 2) return // ข้ามแถว Start/End + Header
      row.eachCell(cell => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        }
        cell.alignment = { vertical: 'middle', horizontal: 'left' }
      })
    })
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
    //  บันทึกไฟล์
    const buffer = await workbook.xlsx.writeBuffer()
    saveAs(new Blob([buffer]), fileName)
  }

  const autoSelectIfSingle = useCallback(() => {
    if (branchOptions.length === 1) {
      const onlyBranch = branchOptions[0]
      setSelectedBranch(onlyBranch)
      handleBranchChange(onlyBranch)
    }
  }, [branchOptions, handleBranchChange])



  const handleGenerate = async (pageInput) => {
    let pageNum;
    if (typeof pageInput === 'object' && pageInput?.nativeEvent) {
      // ถูกเรียกจาก event → เริ่มที่ page 1
      pageNum = 1;
    } else {
      pageNum = Number(pageInput) || 1;
    }

    console.log('handleGenerate → pageNum =', pageNum);

    if (!exportStart || !exportEnd) {
      alert(t("Please select a date range before generating data."));
      return;
    }
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        // url: `/api/ReceivingOil/page?page=${page}&limit=1000&`,
        url: `/api/ReceivingOil/page?page=${pageNum}&limit=1000&TimeStart=${exportStart.toISOString()}&TimeEnd=${exportEnd.toISOString()}`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || [];

      const formatted = apiData.map((item) => {
        const volumeStart = item.Start_OilL ?? 0;
        const volumeEnd = item.End_OilL ?? 0;
        const orderVolume = item.Volume ?? 0;

        const actualVol = volumeEnd - volumeStart;          // ACTUAL VOL
        const diff = actualVol - orderVolume;              // DIFF

        return {
          id: item.id || '',
          Branch_Code: item.Branch_Code || '',
          Branch_Name: item.Branch_Name || '',
          Tank_Code: item.Tank_Code || '',
          Tank_Name: item.Tank_Name || '',
          FuelGrade_Code: item.FuelGrade_Code || '',
          FuelGrade_Name: item.FuelGrade_Name || '',
          Supplier_Code: item.Supplier_Code || '',
          Supplier_Name: item.Supplier_Name || '',
          Volume: orderVolume,
          Price: item.Price ?? null,
          VolumeStart: volumeStart,
          VolumeEnd: volumeEnd,
          ActualVol: actualVol,    // เพิ่มค่า
          Diff: diff,              // เพิ่มค่า
          TimeStart: item.TimeStart || '',
          TimeEnd: item.TimeEnd || '',
          RefuelingVolume: item.RefuelingVolume ?? null,
          DiffVolume: item.DiffVolume ?? null,
          Description: item.Description || '',
          EDIT: '',
        };
      });


      if (pageNum === 1) {
        setUsers(formatted); // ล้างข้อมูลเก่าถ้ามาจากหน้าแรก
      } else {
        setUsers(prev => [...prev, ...formatted]);
      }

      // Recursive fetch ถ้ามีหลายหน้า
      if (pageNum < response.data.total_pages) {
        await handleGenerate(pageNum + 1);
      }

    } catch (error) {
      console.error('Error loading paged data:', error);
    }
  };

  useEffect(() => {
    handleGenerate();  // เรียกใช้เมื่อตอน component mount
  }, []);


  const formatDateTime = (date) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  // const fetchVolumeFromProbe = async (branchCode, tankCode, time) => {
  //   if (!branchCode || !tankCode || !time) return -9999;

  //   const formattedTime = formatDateTime(time);
  //   const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

  //   try {
  //     const res = await axiosInstance.get(`/api/Probe/page`, {
  //       params: {
  //         Branch_Code: branchCode,
  //         Tank_Code: tankCode,
  //         Time: formattedTime, // หรือเปลี่ยนเป็น TimeFrom / TimeTo แล้วให้ backend between
  //         ReceivingOil: 'Y'
  //       },
  //       headers: { Authorization: `Bearer ${token}` },
  //       withCredentials: true,
  //     });
  //     console.log("fetchVolumeFromProbe params:", {
  //       branchCode,
  //       tankCode,
  //       formattedTime
  //     });

  //     console.log("fetchVolumeFromProbe response:", res.data);

  //     return res.data?.data?.[0]?.OilL ?? -9999;

  //   } catch (err) {
  //     console.error("fetchVolumeFromProbe error:", err);
  //     return -9999;
  //   }
  // };
  const fetchVolumeFromProbe = async (branchCode, tankCode, date) => {
    if (!branchCode || !tankCode || !date) return -9999;

    // ส่งเป็น ISO string (UTC/Z)
    const formattedTime = date instanceof Date ? date.toISOString() : new Date(date).toISOString();

    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    try {
      const res = await axiosInstance.get(`/api/Probe/page`, {
        params: {
          Branch_Code: branchCode,
          Tank_Code: tankCode,
          Time: formattedTime, // จะได้แบบ Z
          ReceivingOil: 'Y'
        },
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      console.log("fetchVolumeFromProbe params:", { branchCode, tankCode, formattedTime });
      console.log("fetchVolumeFromProbe response:", res.data);

      return res.data?.data?.[0]?.OilL ?? -9999;
    } catch (err) {
      console.error("fetchVolumeFromProbe error:", err);
      return -9999;
    }
  };


  useEffect(() => {
    const fetchBothVolumes = async () => {
      const startVol = await fetchVolumeFromProbe(selectedBranch?.value, selectedTank, dateStart);
      const endVol = await fetchVolumeFromProbe(selectedBranch?.value, selectedTank, dateEnd);

      setVolStart(startVol);
      setVolEnd(endVol);
      console.log("dateStart:", dateStart)
      console.log("dateEnd:", dateEnd)
      console.log("Fetched startVol:", { startVol })
      console.log("Fetched endVol:", { endVol })
    };

    if (selectedBranch && selectedTank && dateStart && dateEnd) {
      fetchBothVolumes();
    }
  }, [selectedBranch, selectedTank, dateStart, dateEnd]);

  // const handleExport = async () => {
  //   const fileName = document.querySelector('strong').innerText.trim() + '.xlsx';
  //   const workbook = new ExcelJS.Workbook();
  //   const worksheet = workbook.addWorksheet(document.querySelector('strong').innerText.trim());

  //   // เพิ่มหัวตารางด้วย manual row
  //   worksheet.addRow(columns.map(col => col.header));
  //   worksheet.columns = columns.map(col => ({
  //     key: col.key,
  //     width: col.width
  //   }));


  //   users.forEach(user => {
  //     const fuelBefore = Number(user.VolumeStart) || 0;
  //     const currentFuel = Number(user.VolumeEnd) || 0;
  //     const actual = fuelBefore - currentFuel;
  //     const orderFuel = Number(user.Volume) || 0;
  //     const diffRaw = actual - orderFuel;
  //     const diff = Math.abs(diffRaw)


  //     const row = worksheet.addRow([
  //       user.id,
  //       user.Branch_Name,
  //       user.Tank_Name,
  //       user.Supplier_Name,
  //       user.Description,
  //       user.TimeStart,
  //       user.TimeEnd,
  //       user.VolumeStart,
  //       user.VolumeEnd,
  //       actual,
  //       orderFuel,
  //       diff
  //     ]);

  //     const diffCell = row.getCell(8);
  //     diffCell.font = {
  //       color: { argb: diffRaw >= 0 ? 'FF0000' : '008000' }
  //     }
  //   });

  //   worksheet.getRow(2).eachCell((cell) => {
  //     cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  //     cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF225EC4' } };
  //     cell.alignment = { horizontal: 'center' };
  //     cell.border = {
  //       top: { style: 'thin' },
  //       left: { style: 'thin' },
  //       bottom: { style: 'thin' },
  //       right: { style: 'thin' },
  //     };
  //   });

  //   worksheet.eachRow((row, rowNumber) => {
  //     if (rowNumber <= 1) return;
  //     row.eachCell((cell) => {
  //       cell.border = {
  //         top: { style: 'thin' },
  //         left: { style: 'thin' },
  //         bottom: { style: 'thin' },
  //         right: { style: 'thin' },
  //       };
  //       cell.alignment = { vertical: 'middle', horizontal: 'left' };
  //     });
  //   });

  //   const buffer = await workbook.xlsx.writeBuffer();
  //   saveAs(new Blob([buffer]), fileName);
  // };

  // const handleExport = () => {
  //   const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
  //   const sheetName = document.querySelector('strong').innerText.trim();
  //   exportStyledExcel(users, columns, fileName, sheetName);
  // }
  // const handleExport = () => {
  //   const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
  //   const sheetName = document.querySelector('strong').innerText.trim();

  //   const exportData = users.map(user => {
  //     const fuelBefore = Number(user.VolumeStart) || 0;
  //     const currentFuel = Number(user.VolumeEnd) || 0;
  //     const orderFuel = Number(user.Volume) || 0;

  //     const actual = currentFuel - fuelBefore;
  //     const diff = actual - orderFuel;

  //     return {
  //       Branch_Name: user.Branch_Name,
  //       Tank_Name: user.Tank_Name,
  //       Supplier_Name: user.Supplier_Name,
  //       Description: user.Description,
  //       TimeStart: user.TimeStart,
  //       TimeEnd: user.TimeEnd,
  //       VolumeStart: fuelBefore,
  //       VolumeEnd: currentFuel,
  //       ActualVol: actual,
  //       Volume: orderFuel,
  //       Diff: diff
  //     };
  //   });

  //   exportStyledExcel(exportData, columns, fileName, sheetName);
  // };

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

  useEffect(() => {
    if (volStart && volEnd && !isNaN(volStart) && !isNaN(volEnd)) {
      const calculatedActualVol = parseFloat(volEnd) - parseFloat(volStart);
      setActualVol(calculatedActualVol.toFixed(2)); // คำนวณ actual_vol และปรับเป็นทศนิยม 2 ตำแหน่ง

      if (volume && !isNaN(volume)) {
        const calculatedDiff = calculatedActualVol - parseFloat(volume);
        setDiff(calculatedDiff.toFixed(2)); // คำนวณ diff แล้วอัปเดตค่า
      } else {
        setDiff('');
      }
    } else {
      setActualVol('');
      setDiff('');
    }
  }, [volStart, volEnd, volume]);

  const addOrUpdateData = async () => {
    //const newCode = loadCode.trim() ? loadCode : getNextCode();

    if (!selectedBranch) {
      alert(t("Please select a branch."));
      return;
    }
    if (!selectedTank) {
      alert(t("Please select a tank."));
      return;
    }
    // if (!selectedSupplier || !selectedSupplier.value || !selectedSupplier.value.trim()) {
    //   alert("Please select a supplier.");
    //   return;
    // }
    if (volume === '' || volume === null) {
      alert(t("Please enter the fuel volume."));
      return;
    }
    if (isNaN(volume)) {
      alert(t("Please enter the fuel volume in numbers only."));
      return;
    }
    // if (price === '' || price === null) {
    //   alert("Please enter the fuel price.");
    //   return;
    // }
    // if (isNaN(price)) {
    //   alert("Please enter the fuel price in numbers only.");
    //   return;
    // }
    if (!dateStart || !dateEnd) {
      alert(t("Please select a date range."));
      return;
    }


    // if (!selectedBranch) {
    //   alert("กรุณาSelect Branch");
    //   return;
    // }
    // if (!selectedTank) {
    //   alert("กรุณาSelect Tank");
    //   return;
    // }
    // if (!selectedSupplier || !selectedSupplier.value || !selectedSupplier.value.trim()) {
    //   alert("กรุณาเลือก Supplier");
    //   return;
    // }
    // if (volume === '' || volume === null) {
    //   alert("กรุณากรอกปริมาณน้ำมันที่ลง");
    //   return;
    // }
    // if (isNaN(volume)) {
    //   alert("กรุณากรอกปริมาณน้ำมันเป็นตัวเลข");
    //   return;
    // }
    // if (price === '' || price === null) {
    //   alert("กรุณากรอกราคาน้ำมัน");
    //   return;
    // }
    // if (isNaN(price)) {
    //   alert("กรุณากรอกราคาน้ำมันเป็นตัวเลข");
    //   return;
    // }
    // if (!dateStart || !dateEnd) {
    //   alert("กรุณาเลือกช่วงเวลา");
    //   return;
    // }

    const actualVol = parseFloat(volEnd) - parseFloat(volStart)
    const diff = parseFloat(actualVol) - parseFloat(volume)
    const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
    // const formatDateForApi = (date) => {
    //   if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

    //   const year = date.getFullYear();
    //   const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
    //   const day = String(date.getDate()).padStart(2, '0');
    //   const hours = String(date.getHours()).padStart(2, '0');
    //   const minutes = String(date.getMinutes()).padStart(2, '0');
    //   const seconds = String(date.getSeconds()).padStart(2, '0');

    //   return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
    // };

    const tankObj = tankOptions.find(t => t.value === selectedTank); // selectedTank คือ string
    console.log(" ส่งข้อมูล:", {
      id: loadId,
      Branch_Code: selectedBranch?.value,
      Tank_Code: selectedTank,
      Supplier_Code: selectedSupplier?.value,
      FuelGrade_Code: tankObj?.FuelGrade_Code,
      TimeStart: new Date(dateStart).toISOString(),
      TimeEnd: new Date(dateEnd).toISOString(),
      VolumeStart: volStart ?? null,
      VolumeEnd: volEnd ?? null,
      Volume: volume,
      Price: price,
      RefuelingVolume: actualVol,
      DiffVolume: diff,
      Description: description,
    });
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/ReceivingOil',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          id: loadId,
          Branch_Code: selectedBranch?.value,
          Tank_Code: selectedTank,
          Supplier_Code: selectedSupplier?.value,
          FuelGrade_Code: tankObj?.FuelGrade_Code,
          TimeStart: new Date(dateStart).toISOString(),
          TimeEnd: new Date(dateEnd).toISOString(),
          VolumeStart: volStart ?? null,
          VolumeEnd: volEnd ?? null,
          Volume: volume,
          Price: price,
          RefuelingVolume: actualVol,
          DiffVolume: diff,
          Description: description,
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      const newUser = {
        id: apiData.id,
        Branch_Code: apiData.Branch_Code,
        Branch_Name: branchOptions.find(b => b.value === apiData.Branch_Code)?.label || '',
        Tank_Code: apiData.Tank_Code,
        Tank_Name: tankOptions.find(tank => tank.value === apiData.Tank_Code)?.label || '',
        Supplier_Code: apiData.Supplier_Code,
        Supplier_Name: supplierOptions.find(sup => sup.value === apiData.Supplier_Code)?.label || '',
        FuelGrade_Code: apiData.FuelGrade_Code,
        FuelGrade_Name: fuelOptions.find(d => d.value === apiData.FuelGrade_Code)?.label || '',
        VolumeStart: volStart ?? null,
        VolumeEnd: volEnd ?? null,
        TimeStart: apiData.TimeStart,
        TimeEnd: apiData.TimeEnd,
        Volume: apiData.Volume ?? null,
        Price: apiData.Price ?? null,
        Description: apiData.Description ?? '',
        RefuelingVolume: apiData.RefuelingVolume ?? null,
        DiffVolume: apiData.DiffVolume ?? null,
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
    } catch (error) {
      console.error(" ERROR:", error.response?.data || error.message);
      // alert(error.response?.data?.Error?.message || "An error occurred while adding the information");
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setLoadId(user.id);
    setSelectedBranch(user.Branch_Code || '');
    setSelectedTank(user.Tank_Code || '');
    setSelectedFuel(user.FuelGrade_Code || '');
    setSelectedSupplier(user.Supplier || '');
    setDateStart(user.TimeStart ? parseApiDateTime(user.TimeStart) : '');
    setDateEnd(user.TimeEnd ? parseApiDateTime(user.TimeEnd) : '');
    setVolume(user.Volume != null ? String(user.Volume) : '');
    setPrice(user.Price != null ? String(user.Price) : '');
    setDescription(user.Description ?? '');
    setVolStart(user.VolumeStart ?? '');
    setVolEnd(user.VolumeEnd ?? '');
    setActualVol(user.RefuelingVolume ?? '');
    setDiff(user.DiffVolume ?? '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
    autoSelectIfSingle()
  };


  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setLoadId('');
    setSelectedBranch('');
    setSelectedTank('');
    setSelectedFuel('');
    setSelectedSupplier('');
    setDateStart('');
    setDateEnd('');
    setVolume('');
    setPrice('');
    setDescription('');
    setVolStart('');
    setVolEnd('');
    setActualVol('');
    setDiff('');
    setIsEditing(false);
    setEditingUser(null);
  };


  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1800px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilPaintBucket} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('FUEL LOADING')}</strong>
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


            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginLeft: '30px' }}>
                <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
                <CButton onClick={() => handleGenerate(1)} style={{ backgroundColor: '#198754', width: '120px', marginLeft: '10px', marginRight: '10px', color: 'white' }}>
                  <CIcon icon={cilClipboard} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />
                  <span className="always-white-text">{t('Generate')}</span>
                </CButton>
                <CButton onClick={() => {
                  if (user?.LEVEL?.VIPT_ReceivingOil?.includes('W')) {
                    setVisible(true);
                  } else {
                    alert(t('You do not have permission to add information.'));
                  }//คุณไม่มีสิทธิ์ในการเพิ่มข้อมูล
                }} style={{ backgroundColor: '#5856D6' }}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Loading')}</span>
                </CButton>
              </div>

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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT FUEL_LOADING') : t('FUEL_LOAD SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect
                style={{ width: '200px' }}
                value={selectedBranch?.value || ''}
                onChange={(e) => {
                  const selectedBranch = branchOptions.find(opt => opt.value === e.target.value);
                  if (selectedBranch) {
                    handleBranchChange(selectedBranch); // ดึง dispenser ตาม CTL
                  }
                }}
              >
                <option value="" disabled>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>{branch.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '68px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK :')}</CFormLabel>
              <CFormSelect value={selectedTank || ''} onChange={handleTankChange} style={{ width: '278px', marginLeft: '0px' }} disabled={!selectedBranch} placeholder={t('Select Tank')}>
                <option value="" disabled={true}>{t('Select Tank')}</option>
                {tankOptions.map((tank) => (
                  <option key={tank.value} value={tank.value}>
                    {tank.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('SUPPLIER :')}</CFormLabel>
              <CFormSelect
                value={selectedSupplier?.value || ''}
                onChange={(e) => {
                  const supplier = supplierOptions.find(opt => opt.value === e.target.value);
                  setSelectedSupplier(supplier || null);
                }}
                style={{ width: '200px', marginRight: '-20px' }}
              >
                <option value="" disabled>{t('Select Supplier')}</option>
                {supplierOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '85px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL :')}</CFormLabel>
              <CFormInput
                placeholder={t('Fuel from selected tank')}
                disabled={true}
                style={{ width: '278px', marginLeft: "0px" }}
                value={selectedFuel?.label || ''}

              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('ORDER_VOL (L) :')}</CFormLabel>
              <CFormInput type="text" value={volume} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder={t("Enter fuel volume")} />
              <CFormLabel style={{ width: '167px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PRICE (BAHT) :')}</CFormLabel>
              <CFormInput type="text" value={price ?? ''} onChange={(e) => setPrice(e.target.value)} style={{ width: '220px' }} placeholder={t("Enter fuel price")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('DATE RANGE :')}</CFormLabel>
              <CDateRangePicker
                startDate={dateStart} //dateStart
                endDate={dateEnd} //dateEnd
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                locale="th-TH"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('VOL_START (L) :')}</CFormLabel>
              <CFormInput type="text" value={volStart < 0 ? 'N/A' : formatNumber(volStart)} onChange={(e) => setVolStart(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder={t("Starting fuel volume")} disabled={true} /> {/*faLessThanEqual*/}
              <CFormLabel style={{ width: '100px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('VOL_END (L) :')}</CFormLabel>
              <CFormInput type="text" value={volEnd < 0 ? 'N/A' : formatNumber(volEnd)} onChange={(e) => setVolEnd(e.target.value)} style={{ width: '230px' }} placeholder={t("Ending fuel volume")} disabled={true} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('LOADED_VOL (L) :')}</CFormLabel>
              <CFormInput type="text" value={formatNumber(actualVol)} onChange={(e) => setActualVol(e.target.value)} style={{ width: '200px' }} placeholder={t("Actual fuel volume")} disabled={true} />
              <CFormLabel style={{ width: '117px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DIFF_VOL (L) :')}</CFormLabel>
              <CFormInput type="text" value={formatNumber(diff)} onChange={(e) => setDiff(e.target.value)} style={{ width: '230px' }} placeholder={t("Lost fuel volume")} disabled={true} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DESCRIPTION :')}</CFormLabel>
              <CFormTextarea value={description ?? ''} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter remarks")} />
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