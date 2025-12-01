import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { useRef, useCallback } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CInputGroup, CInputGroupText,
  CMultiSelect,
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
//import CMultiSelect from './MultiSelect';
import CIcon from '@coreui/icons-react';
import { cilX, cilTruck, cilCheckAlt, cilInput, cilPrint, cilCloudDownload } from '@coreui/icons';
import { QRCodeSVG } from 'qrcode.react';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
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
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [truckCode, setTruckCode] = useState('');
  const [truckName, setTruckName] = useState('');
  const [truckTypeOptions, setTruckTypeOptions] = useState([]);
  const [selectedTruckType, setSelectedTruckType] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [fuelBranchOptions, setFuelBranchOptions] = useState([]);
  const [selectedFuelBranch, setSelectedFuelBranch] = useState([]);
  const [limit, setLimit] = useState(0);
  const [unit, setUnit] = useState('');
  const [fuelTypeOptions, setFuelTypeOptions] = useState([]);
  const [selectedFuelType, setSelectedFuelType] = useState('');
  const [miles, setMiles] = useState('');
  const [IDCard, setIDCard] = useState('');
  const [pin, setPin] = useState('');
  const [rate, setRate] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [qrCodeData, setQrCodeData] = useState('');
  const [qrCodeModalVisible, setQrCodeModalVisible] = useState(false)
  const [selectedUserForQr, setSelectedUserForQr] = useState(null)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [visibleConfirmImport, setVisibleConfirmImport] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [filteredItems, setFilteredItems] = useState([]);

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions(ApiBranch)
    setFuelBranchOptions(ApiBranch)
  }, [ApiBranch])

  useEffect(() => {
    const fetchTruckTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/TruckType/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(trucktype => ({
          label: trucktype.Name,
          value: trucktype.Code,
        }));

        setTruckTypeOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Truck Type data", err);
      }
    };

    fetchTruckTypeOptions();

  }, []);

  useEffect(() => {
    const fetchFuelTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/FuelGradeType/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(fueltype => ({
          label: fueltype.Name,
          value: fueltype.Code,
        }));

        setFuelTypeOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Fuel Type data", err);
      }
    };

    fetchFuelTypeOptions();

  }, []);

  const handleGenerate = async (page = 1) => {
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: `/api/Truck/page?page=${page}&limit=1000`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || [];
      console.log("API Data:", apiData);

      const formatted = apiData.map((item) => ({
        Code: item.Code || '',
        Name: item.Name || '',
        Branch_Code: item.Branch_Code || '',
        Branch_Name: item.Branch_Name || '',
        FuelingBranch: item.FuelingBranch || '',
        TruckType_Code: item.TruckType_Code || '',
        TruckType_Name: item.TruckType_Name || '',
        LimitFillingDose: item.LimitFillingDose ?? 0,
        LimitFillingMod: item.LimitFillingMod || '',
        FuelGradeType_Code: item.FuelGradeType_Code || '',
        FuelGradeType_Name: item.FuelGradeType_Name || '',
        IDCard: item.IDCard || '',
        PIN: item.PIN || '',
        Username: item.Username || '',
        Password: item.Password || '',
        KMPerLIT: item.KMPerLIT ?? 0,
        Miles: item.Miles ?? 0,
        EDIT: '',
      }));

      setUsers(prev => [...prev, ...formatted]);

      if (page < response.data.total_pages) {
        await handleGenerate(page + 1);
      }
    } catch (error) {
      console.error('Error loading paged data:', error);
    }
  };

  useEffect(() => {
    handleGenerate();  // เรียกใช้เมื่อตอน component mount
  }, []);

  /*
    const branchList = [
      "สาขาปตท.สุขุมวิท",
      "สาขาบางจาก เพลินจิต",
      "สาขาเชลล์ สีลม",
      "สาขาเอสโซ่ พระราม9",
      "สาขาคาลเท็กซ์ เจริญกรุง",
    ]
  
    branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร
  */

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".xlsx,.xls";

    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      setSelectedFile(file)
      setVisibleConfirmImport(true) // 👈 เปิด modal ยืนยันก่อน import
    };

    input.click();
  };

  const confirmImport = async () => {
    if (!selectedFile) return;
    setVisibleConfirmImport(false);


    const reader = new FileReader();
    reader.onload = async (event) => {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      const formattedData = jsonData.map((row, index) => ({
        id: index,
        Code: row['CODE'] || '',
        Name: row['NAME'] || '',
        TruckType_Code: row['TYPE_CODE'] || '',
        TruckType_Name: row['TYPE'] || '',
        Miles: row['MILEAGE(KM)'] || 0,
        KMPerLIT: row['FUEL CONS.(KM/L)'] || 0,
        FuelGradeType_Code: row['FUEL CODE'] || '',
        FuelGradeType_Name: row['FUEL'] || '',
        FuelingBranch: (() => {
          const val = row['GAS STATION']
          if (!val) return []

          if (typeof val === 'string') {
            const cleaned = val
              .replace(/%\s*quote\s*%/gi, '')
              .replace(/[\[\]"]/g, '')
              .trim()

            if (cleaned.includes(',')) {
              return cleaned.split(',').map(s => s.trim())
            }
            return [cleaned]
          }

          return [val]
        })(),
        Branch_Code: row['TRUCK OWNER CODE'] || '',
        Branch_Name: row['TRUCK OWNER'] || '',
      }));

      setUsers(formattedData);

      // ✅ ส่ง API ทีละ 100 records
      const chunkSize = 50;
      const totalChunks = Math.ceil(formattedData.length / chunkSize);
      const token = localStorage.getItem('auth_token')?.replace(/"/g, '');

      try {
        for (let i = 0; i < formattedData.length; i += chunkSize) {
          const chunk = formattedData.slice(i, i + chunkSize);
          const chunkNumber = Math.floor(i / chunkSize) + 1;

          console.log(`Uploading chunk ${chunkNumber}/${totalChunks} (${chunk.length} records)`);

          await axiosInstance.post('/api/Truck/file', chunk, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            withCredentials: true,
          });

          console.log(`✅ Uploaded chunk ${chunkNumber}/${totalChunks}`);
        }

        alert(`✅ ${t('Import completed successfully!')}`);
      } catch (err) {
        console.error('Error saving imported data:', err?.response?.data || err?.message || err);
        alert(`❌ ${t('Error saving imported data:')} ${err?.response?.data || err?.message || err}`);
      }
    };

    reader.readAsArrayBuffer(selectedFile);
  };

  // const handleImport = () => {
  //   const input = document.createElement("input");
  //   input.type = "file";
  //   input.accept = ".xlsx,.xls";

  //   input.onchange = (e) => {
  //     const file = e.target.files[0];
  //     if (!file) return;

  //     const reader = new FileReader();
  //     reader.onload = async (event) => {
  //       const data = new Uint8Array(event.target.result);
  //       const workbook = XLSX.read(data, { type: "array" });

  //       const firstSheetName = workbook.SheetNames[0];
  //       const worksheet = workbook.Sheets[firstSheetName];
  //       const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  //       const formattedData = jsonData.map((row, index) => ({
  //         id: index,
  //         Code: row['CODE'] || '',
  //         Name: row['NAME'] || '',
  //         TruckType_Code: row['TYPE_CODE'] || '',
  //         TruckType_Name: row['TYPE'] || '',
  //         Miles: row['MILEAGE(KM)'] || 0,
  //         KMPerLIT: row['FUEL CONS.(KM/L)'] || 0,
  //         FuelGradeType_Code: row['FUEL CODE'] || '',
  //         FuelGradeType_Name: row['FUEL'] || '',
  //         FuelingBranch: (() => {
  //           const val = row['GAS STATION']
  //           if (!val) return []

  //           if (typeof val === 'string') {
  //             const cleaned = val
  //               .replace(/%\s*quote\s*%/gi, '')
  //               .replace(/[\[\]"]/g, '')
  //               .trim()

  //             if (cleaned.includes(',')) {
  //               return cleaned.split(',').map(s => s.trim())
  //             }
  //             return [cleaned]
  //           }

  //           return [val]
  //         })(),
  //         Branch_Code: row['TRUCK OWNER CODE'] || '',
  //         Branch_Name: row['TRUCK OWNER'] || '',
  //       }));

  //       setUsers(formattedData);

  //       // ✅ ส่ง API ทีละ 100 records
  //       const chunkSize = 50;
  //       const totalChunks = Math.ceil(formattedData.length / chunkSize);
  //       const token = localStorage.getItem('auth_token')?.replace(/"/g, '');

  //       try {
  //         for (let i = 0; i < formattedData.length; i += chunkSize) {
  //           const chunk = formattedData.slice(i, i + chunkSize);
  //           const chunkNumber = Math.floor(i / chunkSize) + 1;

  //           console.log(`Uploading chunk ${chunkNumber}/${totalChunks} (${chunk.length} records)`);

  //           await axiosInstance.post('/api/Truck/file', chunk, {
  //             headers: {
  //               'Content-Type': 'application/json',
  //               'Authorization': `Bearer ${token}`,
  //             },
  //             withCredentials: true,
  //           });

  //           console.log(`✅ Uploaded chunk ${chunkNumber}/${totalChunks}`);
  //         }

  //         alert('✅ Import completed successfully!');
  //       } catch (err) {
  //         console.error('Error saving imported data:', err?.response?.data || err?.message || err);
  //         alert(`❌ Error saving imported data: ${err?.response?.data || err?.message || err}`);
  //       }
  //     };

  //     reader.readAsArrayBuffer(file);
  //   };

  //   input.click();
  // };

  const columns = [
    { header: 'CODE', key: 'Code', width: 20 },
    { header: 'NAME', key: 'Name', width: 20 },
    { header: 'TYPE_CODE', key: 'TruckType_Code', width: 20 },
    { header: 'TYPE', key: 'TruckType_Name', width: 20 },
    { header: 'MILEAGE(KM)', key: 'Miles', width: 15 },
    { header: 'FUEL CONS.(KM/L)', key: 'KMPerLIT', width: 20 },
    { header: 'FUEL CODE', key: 'FuelGradeType_Code', width: 20 },
    { header: 'FUEL', key: 'FuelGradeType_Name', width: 20 },
    { header: 'GAS STATION', key: 'FuelingBranch', width: 20 },
    { header: 'TRUCK OWNER CODE', key: 'Branch_Code', width: 25 },
    { header: 'TRUCK OWNER', key: 'Branch_Name', width: 25 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    const dataToExport = filteredItems.length > 0 ? filteredItems : users;

    exportStyledExcel(dataToExport, columns, fileName, sheetName);

    // exportStyledExcel(users, columns, fileName, sheetName);
  }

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

  const openQrCodeModal = (user) => {
    setSelectedUserForQr(user)
    setQrCodeData(user.Code)
    setQrCodeModalVisible(true)
  }

  const closeQrCodeModal = () => {
    setSelectedUserForQr(null)
    setQrCodeModalVisible(false)
    setQrCodeData('')
  }
  /*
const getNextCode = () => {
  // หาค่า CODE ล่าสุดที่เป็นตัวเลข
  const lastCode = users
    .map(user => parseInt(user.CODE, 10))
    .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
    .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

  return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
};
*/

  const addOrUpdateData = async () => {
    if (!truckName.trim()) {
      alert(t("Please enter the truck number."));
      return;
    }
    if (!selectedTruckType.trim()) {
      alert(t("Please select the truck type."));
      return;
    }
    if (!selectedFuelType.trim()) {
      alert(t("Please select the fuel type."));
      return;
    }
    // if (!selectedDepartment.trim()) {
    //   alert("Please select truck owner.");
    //   return;
    // }
    if (miles != null && String(miles).trim() !== "" && isNaN(Number(miles))) {
      alert(t("Please enter a valid mileage (numbers only)."));
      return;
    }
    if (rate != null && String(rate).trim() !== "" && isNaN(Number(rate))) {
      alert(t("Please enter a valid rate (numbers only)."));
      return;
    }
    if (!selectedBranch.trim()) {
      alert(t("Please select a truck owner."));
      return;
    }

    // if (!truckName.trim()) {
    //   alert("กรุณากรอกเลขรถ");
    //   return;
    // }
    // if (!selectedTruckType.trim()) {
    //   alert("กรุณาเลือกประเภทรถ");
    //   return;
    // }
    // if (limit === '' || limit === null) {
    //   alert("กรุณากรอกปริมาณน้ำมัน");
    //   return;
    // }
    // if (limit != null && String(limit).trim() !== "" && isNaN(Number(limit))) {
    //   alert("กรุณากรอกปริมาณน้ำมันให้ถูกต้อง (ต้องเป็นตัวเลข)");
    //   return;
    // }
    // if (!selectedFuelType.trim()) {
    //   alert("กรุณาเลือกประเภทน้ำมัน");
    //   return;
    // }
    // if (miles != null && String(miles).trim() !== "" && isNaN(Number(miles))) {
    //   alert("กรุณากรอกเลขไมล์ให้ถูกต้อง (ต้องเป็นตัวเลข)");
    //   return;
    // }
    // if (rate != null && String(rate).trim() !== "" && isNaN(Number(rate))) {
    //   alert("กรุณากรอกปริมาณน้ำมันให้ถูกต้อง (ต้องเป็นตัวเลข)");
    //   return;
    // }
    // if (!selectedBranch.trim()) {
    //   alert("กรุณาSelect Branch");
    //   return;
    // }

    const finalFuelBranch =
      selectedFuelBranch.length === 0
        ? ['ALL']
        : selectedFuelBranch.map(b => b.value); //  แปลงให้เหลือเฉพาะ value


    /*if (!fuelbranch || fuelbranch.length === 0) {
      alert("กรุณาSelect Branchที่เติมได้");
      return;
    }*/

    //const newCode = truckCode.trim() ? truckCode : getNextCode();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
    console.log(" ส่งข้อมูล:", {
      Code: truckCode,
      Name: truckName,
      Branch_Code: selectedBranch,
      Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
      TruckType_Code: selectedTruckType,
      TruckType_Name: truckTypeOptions.find(b => b.value === selectedTruckType)?.label || '',
      FuelingBranch: finalFuelBranch,
      IDCard: IDCard,
      // LimitFillingMod: unit,
      // LimitFillingDose: limit,
      FuelGradeType_Code: selectedFuelType,
      FuelGradeType_Name: fuelTypeOptions.find(b => b.value === selectedFuelType)?.label || '',
      PIN: pin,
      Miles: miles,
      KMPerLIT: rate,
      Username: username,
      Password: password
    });
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Truck',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: truckCode,
          Name: truckName,
          Branch_Code: selectedBranch,
          TruckType_Code: selectedTruckType,
          // Dep_Code: selectedDepartment,
          FuelingBranch: finalFuelBranch,
          IDCard: IDCard,
          PIN: pin.trim() === '' ? null : pin,
          Miles: miles,
          Username: username,
          Password: password.trim() === '' ? null : password,
          LimitFillingMod: 'day',
          LimitFillingDose: 0,
          // LimitFillingMod: unit,
          // LimitFillingDose: limit,
          FuelGradeType_Code: selectedFuelType,
          KMPerLIT: rate,
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        Branch_Code: selectedBranch,
        Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
        TruckType_Code: selectedTruckType,
        TruckType_Name: truckTypeOptions.find(b => b.value === selectedTruckType)?.label || '',
        FuelingBranch: finalFuelBranch,
        IDCard: apiData.IDCard,
        PIN: apiData.PIN,
        Miles: apiData.Miles,
        // LimitFillingMod: apiData.LimitFillingMod,
        // LimitFillingDose: apiData.LimitFillingDose,
        FuelGradeType_Code: selectedFuelType,
        FuelGradeType_Name: fuelTypeOptions.find(b => b.value === selectedFuelType)?.label || '',
        KMPerLIT: apiData.KMPerLIT,
        Username: apiData.Username,
        Password: apiData.Password,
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
      console.error("🔴 ERROR:", error.response?.data || error.message);
      // alert(error.response?.data?.Error?.message || "An error occurred while adding the information");
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  const openAddModal = () => {
    setUnit('day');
    setLimit(0);
    setMiles(0);
    setRate(0);
    /*
    setFuelBranch([
      "สาขาปตท.สุขุมวิท",
      "สาขาบางจาก เพลินจิต",
      "สาขาเชลล์ สีลม",
      "สาขาเอสโซ่ พระราม9",
      "สาขาคาลเท็กซ์ เจริญกรุง",
    ]);
    */
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setTruckCode(user.Code);
    setTruckName(user.Name);
    setSelectedTruckType(user.TruckType_Code || '');
    // setLimit(user.LimitFillingDose ?? 0);
    // setUnit(user.LimitFillingMod || 'day');
    setSelectedFuelType(user.FuelGradeType_Code || '');
    setMiles(user.Miles);
    setRate(user.KMPerLIT);
    setIDCard(user.IDCard);
    setPin(user.PIN);
    setSelectedBranch(user.Branch_Code || '');
    if (Array.isArray(user.FuelingBranch)) {
      const mapped = user.FuelingBranch.map(code => ({
        value: code,
        label: fuelBranchOptions.find(opt => opt.value === code)?.label || code,
      }));
      setSelectedFuelBranch(mapped);
    } else {
      setSelectedFuelBranch([]);
    }
    setUsername(user.Username);
    setPassword(user.Password);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setTruckCode('');
    setTruckName('');
    setSelectedTruckType('');
    // setLimit('');
    // setUnit('');
    setSelectedFuelType('');
    setMiles('');
    setRate('');
    setIDCard('');
    setPin('');
    setSelectedBranch('');
    setSelectedFuelBranch('');
    setUsername('');
    setPassword('');
    setIsEditing(false);
    setEditingUser(null);
  };

  const qrCodeRef = useRef(null);

  // const handleDownloadQRCode = useCallback(() => {
  //   if (!qrCodeData) return;

  //   const svg = qrCodeRef.current.querySelector("svg");
  //   const xml = new XMLSerializer().serializeToString(svg);
  //   const svg64 = window.btoa(unescape(encodeURIComponent(xml)));
  //   const imgSrc = `data:image/svg+xml;base64,${svg64}`;

  //   const img = new Image();
  //   img.crossOrigin = "anonymous";
  //   img.src = imgSrc;

  //   img.onload = () => {
  //     const scale = 5;
  //     const canvas = document.createElement("canvas");
  //     canvas.width = img.width * scale;
  //     canvas.height = img.height * scale;

  //     const context = canvas.getContext("2d");
  //     context.scale(scale, scale);
  //     context.drawImage(img, 0, 0);

  //     const link = document.createElement("a");
  //     link.download = `${selectedUserForQr?.Name || "qr-code"}.png`;
  //     link.href = canvas.toDataURL("image/png", 1.0);
  //     link.click();
  //   };

  //   img.onerror = (e) => {
  //     console.error("⚠️ Error loading image from SVG base64:", e);
  //   };
  // }, [qrCodeData]);

  const handleDownloadQRCode = useCallback(() => {
    if (!qrCodeData) return;

    const svg = qrCodeRef.current.querySelector("svg");
    const xml = new XMLSerializer().serializeToString(svg);
    const svg64 = window.btoa(unescape(encodeURIComponent(xml)));
    const imgSrc = `data:image/svg+xml;base64,${svg64}`;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imgSrc;

    img.onload = () => {
      const scale = 5;
      const qrWidth = img.width * scale;
      const qrHeight = img.height * scale;

      // 🔥 เพิ่มพื้นที่ใต้ QR เพื่อรองรับชื่อ
      const textHeight = 60;
      const canvas = document.createElement("canvas");
      canvas.width = qrWidth;
      canvas.height = qrHeight + textHeight;

      const context = canvas.getContext("2d");
      context.scale(scale, scale);
      context.drawImage(img, 0, 0);

      // 🎉 วาดชื่อพนักงานใต้ QR
      context.scale(1 / scale, 1 / scale);
      context.fillStyle = "#000000";
      context.font = "bold 40px Arial";
      context.textAlign = "center";
      context.fillText(
        selectedUserForQr?.Name || "",
        (qrWidth / 2),
        qrHeight + (textHeight / 2)
      );

      // ดาวน์โหลด
      const link = document.createElement("a");
      link.download = `${selectedUserForQr?.Name || "qr-code"}.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
    };

    img.onerror = (e) => {
      console.error("⚠️ Error loading image from SVG base64:", e);
    };
  }, [qrCodeData, selectedUserForQr]);

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilTruck} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('TRUCK')}</strong>
          </CCardHeader>

          <CCardBody>

            <div>
              <CButton style={{ width: "110px", backgroundColor: '#daa520', color: 'white' }} onClick={handleImport}><CIcon icon={cilInput} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Import')}</CButton>{' '}
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>{' '}
              <CButton style={{ backgroundColor: '#5856D6' }} onClick={() => {
                if (user?.LEVEL?.VIPM_Truck?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }}><span style={{ fontSize: '17px', color: '#FF7F00' }} >✚</span> <span className="always-white-text">{t('Truck')}</span>
              </CButton>
            </div>

            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              openQrCodeModal={openQrCodeModal}
              onDelete={deleteUser}
              key={users.length}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
              setFilteredItemsParent={setFilteredItems}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT TRUCK') : t('TRUCK SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm>
            {/* <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}> */}
            {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={truckCode} onChange={(e) => setTruckCode(e.target.value)} style={{ width: '200px' }} placeholder="Leave blank to auto-generate" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={truckName} onChange={(e) => setTruckName(e.target.value)} style={{ width: '200px' }} placeholder="Enter truck number" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>TYPE :</CFormLabel>
              <CFormSelect value={selectedTruckType} onChange={(e) => setSelectedTruckType(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>Select Truck Type</option>
                {truckTypeOptions.map((truck) => (
                  <option key={truck.value} value={truck.value}>
                    {truck.label}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '60px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>LIMIT :</CFormLabel>
              <CFormInput type="text" value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: '80px' }} placeholder="Enter Fuel Volume" />
              <CFormLabel style={{ width: '60px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>UNIT :</CFormLabel>
              <CFormSelect value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '140px' }}>
                <option value="" disabled>Select Unit</option>
                <option value="day">L/DAY</option>
                <option value="month">L/MONTH</option>
                <option value="year">L/YEAR</option>
                
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormSelect value={selectedFuelType} onChange={(e) => setSelectedFuelType(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>Select Fuel</option>
                {fuelTypeOptions.map((fuelType) => (
                  <option key={fuelType.value} value={fuelType.value}>
                    {fuelType.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '105px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>MILEAGE(KM) :</CFormLabel>
              <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '140px' }} placeholder="Enter mileage" />
              <CFormLabel style={{ width: '35px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>KM</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>CONS.RATE(KM/L) :</CFormLabel>
              <CFormInput type="text" value={rate} onChange={(e) => setRate(e.target.value)} style={{ width: '140px' }} placeholder="Fuel consumption rate" />
              <CFormLabel style={{ width: '50px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>KM/L</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>ID_CARD :</CFormLabel>
              <CFormInput type="text" value={IDCard} onChange={(e) => setIDCard(e.target.value)} style={{ width: '200px' }} placeholder="Enter ID card number" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>PIN :</CFormLabel>
              <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder="Enter PIN code" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>Select Branch</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>FUEL STATION :</CFormLabel>
              <CCol style={{ width: '200px' }}>
                <CMultiSelect
                  options={fuelBranchOptions}
                  selectedValues={selectedFuelBranch}
                  onChange={setSelectedFuelBranch}
                />
              </CCol>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>USERNAME :</CFormLabel>
              <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} placeholder="Enter username" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>PASSWORD :</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder="Enter password" />
            </div> */}

            <div className="row row-cols-1 row-cols-lg-2 g-3">
              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('CODE :')}</CFormLabel>
                  <CFormInput type="text" value={truckCode} className="w-100" onChange={(e) => setTruckCode(e.target.value)} placeholder={t("Leave blank to auto-generate")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('NAME :')}</CFormLabel>
                  <CFormInput type="text" value={truckName} className="w-100" onChange={(e) => setTruckName(e.target.value)} placeholder={t("Enter truck number")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('TYPE :')}</CFormLabel>
                  <CFormSelect value={selectedTruckType} className="w-100" onChange={(e) => setSelectedTruckType(e.target.value)}>
                    <option value="" disabled={true}>{t('Select Truck Type')}</option>
                    {truckTypeOptions.map((truck) => (
                      <option key={truck.value} value={truck.value}>
                        {truck.label}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </div>

              {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '60px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>LIMIT :</CFormLabel>
              <CFormInput type="text" value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: '80px' }} placeholder="Enter Fuel Volume" />
              <CFormLabel style={{ width: '60px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>UNIT :</CFormLabel>
              <CFormSelect value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '140px' }}>
                <option value="" disabled>Select Unit</option>
                <option value="day">L/DAY</option>
                <option value="month">L/MONTH</option>
                <option value="year">L/YEAR</option>
              </CFormSelect>
            </div> */}

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('FUEL :')}</CFormLabel>
                  <CFormSelect value={selectedFuelType} className="w-100" onChange={(e) => setSelectedFuelType(e.target.value)}>
                    <option value="" disabled={true}>{t('Select Fuel')}</option>
                    {fuelTypeOptions.map((fuelType) => (
                      <option key={fuelType.value} value={fuelType.value}>
                        {fuelType.label}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>
                    {t('MILEAGE :')}
                  </CFormLabel>

                  <CInputGroup className="w-100">
                    <CFormInput
                      type="text"
                      value={miles}
                      onChange={(e) => setMiles(e.target.value)}
                      placeholder={t("Enter mileage")}
                    />
                    <CInputGroupText>{t('KM')}</CInputGroupText>
                  </CInputGroup>
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>
                    {t('FUEL CONS. :')}
                  </CFormLabel>

                  <CInputGroup className="w-100">
                    <CFormInput
                      type="text"
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      placeholder={t("Fuel consumption rate")}
                    />
                    <CInputGroupText>{t('KM/L')}</CInputGroupText>
                  </CInputGroup>
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('TRUCK OWNER :')}</CFormLabel>
                  <CFormSelect value={selectedBranch} className="w-100" onChange={(e) => setSelectedBranch(e.target.value)}>
                    <option value="" disabled={true}>{t('Select Owner')}</option>
                    {branchOptions.map((branch) => (
                      <option key={branch.value} value={branch.value}>
                        {branch.label}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '110px', marginBottom: '0', textAlign: 'right', marginRight: '20px', fontWeight: '500' }}>
                  {t('GAS STATION :')}
                </CFormLabel>
                <CCol style={{ width: '200px' }}>
                  <CMultiSelect
                    options={fuelBranchOptions}
                    selectedValues={selectedFuelBranch}
                    onChange={setSelectedFuelBranch}
                    optionsMaxHeight={250}
                  />
                </CCol>
              </div>


              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('ID_CARD :')}</CFormLabel>
                  <CFormInput type="text" value={IDCard} className="w-100" onChange={(e) => setIDCard(e.target.value)} placeholder={t("Enter ID card number")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('PIN :')}</CFormLabel>
                  <CFormInput type="text" value={pin} className="w-100" onChange={(e) => setPin(e.target.value)} placeholder={t("Enter PIN code")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('USERNAME :')}</CFormLabel>
                  <CFormInput type="text" value={username} className="w-100" onChange={(e) => setUsername(e.target.value)} placeholder={t("Enter username")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('PASSWORD :')}</CFormLabel>
                  <CFormInput type="text" value={password} className="w-100" onChange={(e) => setPassword(e.target.value)} placeholder={t("Enter password")} />
                </div>
              </div>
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
      {/* MODAL - QR code */}
      <CModal visible={qrCodeModalVisible} onClose={closeQrCodeModal} size="lg" >
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{selectedUserForQr ? `QR Code  (${selectedUserForQr.Name})` : 'QR Code'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeQrCodeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div ref={qrCodeRef} style={{ position: 'relative' }}>
            {qrCodeData && <QRCodeSVG className='QRCode' value={qrCodeData} style={{ width: '30vw', height: '30vw' }} />}
          </div>

          <div style={{ position: 'absolute', bottom: '10px', right: '10px', display: 'flex', gap: '10px' }}>
            <CIcon icon={cilCloudDownload} onClick={handleDownloadQRCode} style={{ width: '25px', height: '25px', cursor: 'pointer' }} /> {/* ไอคอนดาวน์โหลด */}
          </div>
        </CModalBody>
      </CModal>
      <CModal visible={visibleConfirmImport} onClose={() => setVisibleConfirmImport(false)}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('CONFIRM IMPORT')}</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={() => setVisibleConfirmImport(false)}>
            <CIcon icon={cilX} size="lg" />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ paddingTop: '30px', paddingBottom: '30px' }}>
          <p><strong>{t('Please confirm that this is the file you want to import.')}</strong></p>
          <p><strong>{selectedFile?.name}</strong></p>
          <p>{t('This action will remove all existing records and replace them with the data from the selected file.')}</p>
          <p>{t('Are you sure you want to continue?')}</p>
        </CModalBody>
        <CModalFooter>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545' }} onClick={() => setVisibleConfirmImport(false)}>
            <CIcon icon={cilX} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={confirmImport}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
    </CRow>
  );
};

export default SmartTable;