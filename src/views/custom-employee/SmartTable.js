import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { useRef, useCallback } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect, CMultiSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilWc, cilCheckAlt, cilCloudDownload, cilInput, cilPrint } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import MultiSelect from './MultiSelect';
import { exportStyledExcel } from '../../utils/exportExcel'
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [deptOptions, setDeptOptions] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [fuelBranchOptions, setFuelBranchOptions] = useState([]);
  const [selectedFuelBranch, setSelectedFuelBranch] = useState('');
  const [ID_Card, setID_Card] = useState('');
  const [pin, setPin] = useState('');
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
    console.log("ApiBranch from Redux:", ApiBranch);
  }, [ApiBranch])

  useEffect(() => {
    const fetchDeptOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Department/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(dept => ({
          label: dept.Name,
          value: dept.Code,
        }));

        setDeptOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Department data", err);
      }
    };

    fetchDeptOptions();

  }, []);

  useEffect(() => {
    const fetchTruckOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Truck/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(truck => ({
          label: truck.Name,
          value: truck.Code,
        }));

        setTruckOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Truck data", err);
      }
    };

    fetchTruckOptions();

  }, []);

  const handleGenerate = async (page = 1) => {
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: `/api/Employee/page?page=${page}&limit=1000`,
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
        Dep_Code: item.Dep_Code || '',
        Dep_Name: item.Dep_Name || '',
        Branch_Code: item.Branch_Code || '',
        Branch_Name: item.Branch_Name || '',
        FuelingBranch: item.FuelingBranch || '',
        Truck_Code: item.Truck_Code || '',
        Truck_Name: item.Truck_Name || '',
        IDCard: item.IDCard || '',
        PIN: item.PIN || '',
        Username: item.Username || '',
        Password: item.Password || '',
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
        Dep_Code: row['DEPT CODE'] || '',
        Dep_Name: row['DEPARTMENT'] || '',
        Truck_Code: row['TRUCK_CODE'] || null,
        Truck_Name: row['TRUCK_NUM'] || '',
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
        Branch_Code: row['BRANCH CODE'] || '',
        Branch_Name: row['BRANCH'] || '',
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

          await axiosInstance.post('/api/Employee/file', chunk, {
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
  //         Dep_Code: row['DEPT CODE'] || '',
  //         Dep_Name: row['DEPARTMENT'] || '',
  //         Truck_Code: row['TRUCK_CODE'] || null,
  //         Truck_Name: row['TRUCK_NUM'] || '',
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
  //         Branch_Code: row['BRANCH CODE'] || '',
  //         Branch_Name: row['BRANCH'] || '',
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

  //           await axiosInstance.post('/api/Employee/file', chunk, {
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
    { header: 'CODE', key: 'Code', width: 15 },
    { header: 'NAME', key: 'Name', width: 30 },
    { header: 'DEPT CODE', key: 'Dep_Code', width: 20 },
    { header: 'DEPARTMENT', key: 'Dep_Name', width: 20 },
    { header: 'TRUCK_CODE', key: 'Truck_Code', width: 15 },
    { header: 'TRUCK_NUM', key: 'Truck_Name', width: 15 },
    { header: 'GAS STATION', key: 'FuelingBranch', width: 20 },
    { header: 'BRANCH CODE', key: 'Branch_Code', width: 25 },
    { header: 'BRANCH', key: 'Branch_Name', width: 25 },
  ]

  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    const dataToExport = filteredItems.length > 0 ? filteredItems : users;

    exportStyledExcel(dataToExport, columns, fileName, sheetName);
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
    //if (!deptName.trim()) return;
    if (!empName.trim()) {
      alert(t("Please enter the employee name"));
      return;
    }
    if (!selectedDept.trim()) {
      alert(t("Please select a department"));
      return;
    }
    /*
    if (!selectedTruck.trim()) {
      alert("กรุณาเลือกรถ");
      return;
    }
      */
    if (!selectedBranch.trim()) {
      alert(t("Please select a branch"));
      return;
    }
    /*
    if (!ID_Card.trim()) {
      alert("กรุณากรอกID-CARD");
      return;
    }
    if (!pin.trim()) {
      alert("กรุณากรอก Pin");
      return;
    }
    */
    if (pin.trim() && !/^\d+$/.test(pin)) {
      alert(t("Please enter a valid PIN (numbers only)"));
      return;
    }
    /*
    if (!username.trim()) {
      alert("กรุณากรอก Username");
      return;
    }
    if (!password.trim()) {
      alert("กรุณากรอก Password");
      return;
    }
      */

    const finalFuelBranch =
      selectedFuelBranch.length === 0
        ? ['ALL']
        : selectedFuelBranch.map(b => b.value); // แปลงให้เหลือเฉพาะ value

    const finalTruckCode = selectedTruck?.trim() ? selectedTruck : "ALL";
    //const newCode = empCode.trim() ? empCode : getNextCode();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    console.log(" ส่งข้อมูล:", {
      Code: empCode,
      Name: empName,
      Dep_Code: selectedDept,
      Dep_Name: deptOptions.find(b => b.value === selectedDept)?.label || '',
      Truck_Code: finalTruckCode,
      Truck_Name: truckOptions.find(b => b.value === selectedTruck)?.label || '',
      Branch_Code: selectedBranch,
      Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
      FuelingBranch: finalFuelBranch,
      IDCard: ID_Card,
      PIN: pin,
      Username: username,
      Password: password,
      selectedValues: selectedFuelBranch,
    });
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Employee',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: empCode,
          Name: empName,
          Dep_Code: selectedDept,
          Truck_Code: finalTruckCode,
          Branch_Code: selectedBranch,
          FuelingBranch: finalFuelBranch,
          IDCard: ID_Card,
          PIN: pin.trim() === '' ? null : pin,
          Username: username,
          Password: password.trim() === '' ? null : password,
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        Dep_Code: selectedDept,
        Dep_Name: deptOptions.find(b => b.value === selectedDept)?.label || '',
        Truck_Code: finalTruckCode,
        Truck_Name: truckOptions.find(b => b.value === selectedTruck)?.label || 'ALL',
        Branch_Code: selectedBranch,
        Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
        FuelingBranch: finalFuelBranch,
        IDCard: apiData.IDCard,
        PIN: apiData.PIN,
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

  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setEmpCode(user.Code);
    setEmpName(user.Name);
    setSelectedDept(user.Dep_Code || '');
    setSelectedTruck(user.Truck_Code || 'ALL');
    setSelectedBranch(user.Branch_Code || '');
    setSelectedFuelBranch(user.FuelingBranch || []);
    setID_Card(user.IDCard);
    setPin(user.PIN);
    setUsername(user.Username);
    setPassword(user.Password);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
    console.log("เปิด modal แก้ไขสำหรับ:", user);

  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setEmpCode('');
    setEmpName('');
    setSelectedDept('');
    setSelectedTruck('');
    setSelectedBranch('');
    setSelectedFuelBranch('');
    setID_Card('');
    setPin('');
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
            <CIcon icon={cilWc} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('EMPLOYEE')}</strong>
          </CCardHeader>

          <CCardBody>
            <div>
              <CButton style={{ width: "110px", backgroundColor: '#daa520', color: 'white' }} onClick={handleImport}><CIcon icon={cilInput} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Import')}</CButton>{' '}
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>{' '}
              <CButton style={{ backgroundColor: '#5856D6' }} onClick={() => {
                if (user?.LEVEL?.VIPM_Employee?.includes('W')) {
                  setVisible(true);
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }}><span style={{ fontSize: '17px', color: '#FF7F00' }} >✚</span> <span className="always-white-text">{t('Emp.')}</span>
              </CButton>
            </div>

            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
              openQrCodeModal={openQrCodeModal}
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
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT EMPLOYEE') : t('EMPLOYEE SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={empCode} onChange={(e) => setEmpCode(e.target.value)} style={{ width: '200px' }} placeholder={t("Leave blank to auto-generate")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('NAME :')}</CFormLabel>
              <CFormInput type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Employee Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DEPARTMENT :')}</CFormLabel>
              <CFormSelect value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Department')}</option>
                {deptOptions.map((dept) => (
                  <option key={dept.value} value={dept.value}>
                    {dept.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>TRUCK_NUM :</CFormLabel>
              <CFormSelect value={selectedTruck} onChange={(e) => setSelectedTruck(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={false}>Select Truck</option>
                {truckOptions.map((truck) => (
                  <option key={truck.value} value={truck.value}>
                    {truck.label}
                  </option>
                ))}
              </CFormSelect>
            </div> */}

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TRUCK_NUM :')}</CFormLabel>
              <div style={{ width: "200px" }}>
                <CMultiSelect
                  options={truckOptions}
                  value={selectedTruck ? [truckOptions.find(o => o.value === selectedTruck)] : []}
                  onChange={(selectedOptions) => setSelectedTruck(selectedOptions[0]?.value || '')}
                  multiple={false}
                  className="truck-select"
                  optionsStyle="text"
                  optionsMaxHeight={250}
                  selectionType="text"
                  search={true}
                  style={{ color: 'black' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>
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

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('ID CARD :')}</CFormLabel>
              <CFormInput type="text" value={ID_Card} onChange={(e) => setID_Card(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter ID-CARD")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PIN :')}</CFormLabel>
              <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter pin")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('USERNAME :')}</CFormLabel>
              <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter username")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PASSWORD :')}</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter password")} />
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