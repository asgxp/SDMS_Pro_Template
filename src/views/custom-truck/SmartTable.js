import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea,
  CMultiSelect,
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import MultiSelect from './MultiSelect';
import CIcon from '@coreui/icons-react';
import { cilX, cilTruck, cilCheckAlt, cilInput, cilPrint } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { useSelector, useDispatch } from 'react-redux'

const SmartTable = () => {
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
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

  const ApiBranch = useSelector((state) => state.ApiBranch)
  
  useEffect(() => {
  
      setBranchOptions(ApiBranch)
      setFuelBranchOptions(ApiBranch)
  }, [ApiBranch])

  useEffect(() => {
    const fetchTruckTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/TruckType/page", {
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
        console.error("ไม่สามารถดึงข้อมูลประเภทรถได้", err);
      }
    };

    fetchTruckTypeOptions();

  }, []);

    useEffect(() => {
    const fetchFuelTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/FuelGradeType/page", {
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
        console.error("ไม่สามารถดึงข้อมูลประเภทเชื้อเพลิงได้", err);
      }
    };

    fetchFuelTypeOptions();

  }, []);

    useEffect(() => {
  const fetchData = async () => {
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: 'http://192.168.1.14:3000/api/Truck/page',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        withCredentials: true
      };

      const response = await axios.request(config);
      const apiData = response.data?.data || [];
      console.log("API Data:", apiData);
      // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
      const formatted = apiData.map((item, index) => ({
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

      console.log("formatted:", formatted);
      setUsers(formatted);
    } catch (error) {
      console.error('API fetch error:', error);
    }
  };

  fetchData();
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
    input.accept = ".xlsx,.xls"; // รับไฟล์ Excel
  
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
  
      const reader = new FileReader();
      reader.onload = (event) => {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
  
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
  
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' }); // defval: '' ป้องกัน undefined
        // ตรวจสอบว่า jsonData มีโครงสร้างตรงกับ fields ที่ต้องการ
        const formattedData = jsonData.map((row, index) => ({
          id: index,
          CODE: row.CODE || '',
          DEPARTMENT: row.DEPARTMENT || '',
          DATE: row.DATE || '',
          EDIT_BY: row.EDIT_BY || '',
          EDIT: '',
        }));
  
        setUsers(formattedData);
      };
      reader.readAsArrayBuffer(file); // อ่านเป็น binary buffer
    };
  
    input.click();
  };
  
  const columns = [
    { header: 'CODE', key: 'Code', width: 20 },
    { header: 'NAME', key: 'Name', width: 20 },
    { header: 'TYPE', key: 'TruckType_Name', width: 20 },
    { header: 'LIMIT', key: 'LimitFillingDose', width: 15 },
    { header: 'UNIT', key: 'LimitFillingMod', width: 15 },
    { header: 'FUEL', key: 'FuelGradeType_Name', width: 15 },
    { header: 'BRANCH', key: 'Branch_Name', width: 30 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    exportStyledExcel(users, columns, fileName, sheetName);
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
    alert("กรุณากรอกเลขรถ");
    return;
  }
  if (!selectedTruckType.trim()) {
    alert("กรุณาเลือกประเภทรถ");
    return;
  }
if (limit != null && String(limit).trim() !== "" && isNaN(Number(limit))) {
  alert("กรุณากรอกปริมาณน้ำมันให้ถูกต้อง (ต้องเป็นตัวเลข)");
  return;
}
  if (!selectedFuelType.trim()) {
    alert("กรุณาเลือกประเภทน้ำมัน");
    return;
  }
if (miles != null && String(miles).trim() !== "" && isNaN(Number(miles))) {
  alert("กรุณากรอกเลขไมล์ให้ถูกต้อง (ต้องเป็นตัวเลข)");
  return;
}
if (rate != null && String(rate).trim() !== "" && isNaN(Number(rate))) {
  alert("กรุณากรอกปริมาณน้ำมันให้ถูกต้อง (ต้องเป็นตัวเลข)");
  return;
}
  if (!selectedBranch.trim()) {
    alert("กรุณาเลือกสาขา");
    return;
  }

  const finalFuelBranch =
  selectedFuelBranch.length === 0
    ? ['ALL']
    : selectedFuelBranch.map(b => b.value); // ✅ แปลงให้เหลือเฉพาะ value

  
  /*if (!fuelbranch || fuelbranch.length === 0) {
    alert("กรุณาเลือกสาขาที่เติมได้");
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
  LimitFillingMod: unit,
  LimitFillingDose: limit,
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
    url: 'http://192.168.1.14:3000/api/Truck',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
    },
    data:{
      Code: truckCode,
      Name: truckName,
      Branch_Code: selectedBranch,
      TruckType_Code: selectedTruckType,
      FuelingBranch: finalFuelBranch,
      IDCard: IDCard,
      PIN: pin.trim() === '' ? null : pin,
      Miles: miles,
      Username: username,
      Password: password.trim() === '' ? null : password,
      LimitFillingMod: unit,
      LimitFillingDose: limit,
      FuelGradeType_Code: selectedFuelType,
      KMPerLIT: rate,
    },
    withCredentials: true
  };
  
  const response = await axios.request(config);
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
    LimitFillingMod: apiData.LimitFillingMod,
    LimitFillingDose: apiData.LimitFillingDose,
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
} catch (error) {
    console.error("🔴 ERROR:", error.response?.data || error.message);
    alert(error.response?.data?.Error?.message || "เกิดข้อผิดพลาดในการเพิ่มข้อมูล");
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
    setLimit(user.LimitFillingDose ?? 0);
    setUnit(user.LimitFillingMod || 'day');
    setSelectedFuelType(user.FuelGradeType_Code || '');
    setMiles(user.Miles);
    setRate(user.KMPerLIT);
    setIDCard(user.IDCard);
    setPin(user.PIN);
    setSelectedBranch(user.Branch_Code || '');
    setSelectedFuelBranch(user.FuelingBranch || []);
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
    setLimit('');
    setUnit('');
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

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilTruck} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>TRUCK</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <CButton style={{ width: "110px" , backgroundColor: '#daa520' , color: 'white'  }} onClick={handleImport}><CIcon icon={cilInput}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px'}} />Import</CButton>{' '}
                <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              </div>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPM_Truck?.includes('W')) {
                  openAddModal();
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
              key={users.length}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT TRUCK' : 'TRUCK SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={truckCode} onChange={(e) => setTruckCode(e.target.value)} style={{ width: '200px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={truckName} onChange={(e) => setTruckName(e.target.value)} style={{ width: '200px' }} placeholder="กรอกเลขรถ" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TYPE :</CFormLabel>
              <CFormSelect value={selectedTruckType} onChange={(e) => setSelectedTruckType(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกประเภทรถ</option>
                {truckTypeOptions.map((truck) => (
                <option key={truck.value} value={truck.value}>
                  {truck.label}
                </option>
                ))}
              </CFormSelect>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>LIMIT :</CFormLabel>
              <CFormInput type="text" value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: '80px' }} placeholder="ปริมาณ" />
              <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>UNIT :</CFormLabel>
              <CFormSelect value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '140px' }}>
                <option value="" disabled>เลือกหน่วย</option>
                  <option value="day">L/DAY</option>
                  <option value="month">L/MONTH</option>
                  <option value="year">L/YEAR</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormSelect value={selectedFuelType} onChange={(e) => setSelectedFuelType(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกชนิดน้ำมัน</option>
                {fuelTypeOptions.map((fuelType) => (
                <option key={fuelType.value} value={fuelType.value}>
                  {fuelType.label}
                </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '105px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>MILES :</CFormLabel>
              <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '140px' }} placeholder="กรอกเลขไมล์" />
              <CFormLabel style={{ width: '35px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CONS. RATE :</CFormLabel>
              <CFormInput type="text" value={rate} onChange={(e) => setRate(e.target.value)} style={{ width: '140px' }} placeholder="อัตราการใช้น้ำมัน" />
              <CFormLabel style={{ width: '50px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM/L</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ID_CARD :</CFormLabel>
              <CFormInput type="text" value={IDCard} onChange={(e) => setIDCard(e.target.value)} style={{ width: '200px' }} placeholder="กรอกหมายเลขบัตร" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PIN :</CFormLabel>
              <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder="กรอกรหัส Pin" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px'  }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกสาขา</option>
                {branchOptions.map((branch) => (
                <option key={branch.value} value={branch.value}>
                  {branch.label}
                </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px'  }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL STATION :</CFormLabel>
              <CCol style={{ width: '200px' }}>
                <CMultiSelect
                  options={fuelBranchOptions}
                  selectedValues={selectedFuelBranch}
                  onChange={setSelectedFuelBranch}
                />
              </CCol>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>USERNAME :</CFormLabel>
              <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Username" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PASSWORD :</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Password" />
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