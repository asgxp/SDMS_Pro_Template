import React, { useState, useEffect } from 'react';
import axios from 'axios'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect, CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilControl, cilPrint, cilX } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import FuelNozzle from '../../assets/images/FuelNozzle.svg'
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'

const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [nozzleCode, setNozzleCode] = useState('');
  const [nozzleName, setNozzleName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [controllerOptions, setControllerOptions] = useState([]);
  const [selectedController, setSelectedController] = useState('');
  const [fillmode, setFillMode] = useState('');
  const [pump, setPump] = useState('');
  const [nozzat, setNozzAt] = useState('');
  const [authmode, setAuthMode] = useState('');
  const [tank, setTank] = useState('');
  const [tankOptions, setTankOptions] = useState([]);
  const [selectedTank, setSelectedTank] = useState('');
  const [dispenser, setDispenser] = useState('')
  const [dispenserOptions, setDispenserOptions] = useState([]);
  const [selectedDispenser, setSelectedDispenser] = useState('');   
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  //const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
 /* 
    useEffect(() => {
    const fetchControllerOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Controller/page", {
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
        console.error("ไม่สามารถดึงข้อมูลControllerได้", err);
      }
    };

    fetchControllerOptions();

  }, []);

    useEffect(() => {
    const fetchTankOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Tank/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(tank => ({
          label: tank.Name,
          value: tank.Code,
        }));

        setTankOptions(options);

      } catch (err) {
        console.error("ไม่สามารถดึงข้อมูลTankได้", err);
      }
    };

    fetchTankOptions();

  }, []);
*/
  const columns = [
    { header: 'CODE', key: 'CODE', width: 10 },
    { header: 'NAME', key: 'NAME', width: 40 },
    { header: 'CTL_CODE', key: 'CTL_CODE', width: 15 },
    { header: 'TANK', key: 'TANK', width: 30 },
    { header: 'FILL MODE', key: 'FILL_MODE', width: 15 },
    { header: 'AUTHORIZE MODE', key: 'AUTHORIZE_MODE', width: 20 },
    { header: 'PUMP', key: 'PUMP', width: 10 },
    { header: 'NOZZLE AT', key: 'NOZZLE_AT', width: 15 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    exportStyledExcel(users, columns, fileName, sheetName);
  }

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));  // ใช้ setUsers เพื่อลบข้อมูล
  };

  useEffect(() => {
    // สามารถเพิ่ม logic สำหรับการโหลดข้อมูลจาก API หรือไฟล์ที่มีข้อมูลเก่ามาได้ที่นี่
  }, []);

  /*const getNextCode = () => {
    const lastCode = users
      .map(user => parseInt(user.CODE, 10))
      .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
      .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

    return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
  }; 
*/

  const addOrUpdateData = () => {
    //ส่วน handle error
    if (!nozzleCode.trim()) {
      alert("กรุณากรอก CODE");
      return;
    }
    if (!nozzleName.trim()) {
      alert("กรุณากรอกชื่อหัวจ่าย");
      return;
    }
    if (!ctlCode.trim()) {
      alert("กรุณาเลือก CTL");
      return;
    }
    if (!tank.trim()) {
      alert("กรุณาเลือกแทงค์");
      return;
    }
    if (!dispenser.trim()) {
      alert("กรุณาเลือกตู้จ่าย");
      return;
    }
    if (!fillmode.trim()) {
      alert("กรุณาเลือก fill mode");
      return;
    }
    if (!authmode.trim()) {
      alert("กรุณาเลือก authorize mode");
      return;
    }
    if (!pump.trim()) {
      alert("กรุณาเลือกมือจ่าย");
      return;
    }
    if (!nozzat.trim()) {
      alert("กรุณาเลือกราคาที่ใช้");
      return;
    }
    
    const newCode = nozzleCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');
  
    const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    const newUser = {
      id: newId,
      CODE: newCode,
      NAME: nozzleName,
      CTL_CODE: ctlCode,
      TANK: tank,
      DISPENSER: dispenser,
      FILL_MODE: fillmode,
      AUTHORIZE_MODE: authmode,
      PUMP: pump,
      NOZZLE_AT: nozzat,
      EDIT: '',
    };

    setUsers(prevUsers => {
      if (isEditing) {
        return prevUsers.map(user => (user.id === editingUser.id ? newUser : user));
      }
      return [...prevUsers, newUser];
    });

    closeModal();
  };

  const openAddModal = () =>{
    setFillMode('SYSTEM');
    setAuthMode('AUTO');
    setNozzAt('1');
    setPump('1');
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setNozzleCode(user.CODE);
    setNozzleName(user.NAME);
    setCtlCode(user.CTL_CODE || '');
    setTank(user.TANK);
    setDispenser(user.DISPENSER || '');
    setFillMode(user.FILL_MODE || '');
    setAuthMode(user.AUTHORIZE_MODE || '');
    setPump(user.PUMP === 'NULL' ? '':user.PUMP);
    setNozzAt(user.NOZZLE_AT === 'NULL' ? '':user.NOZZLE_AT);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setNozzleCode('');
    setNozzleName('');
    setCtlCode('');
    setTank('');
    setDispenser('');
    setAuthMode('');
    setPump('');
    setNozzAt('')
    setFillMode('');
    setIsEditing(false);
    setEditingUser(null);
  };
  /*
  const handlePTSChange = (e) => {
    setDispPTS(e.target.value)
  }
  */
  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src={FuelNozzle} alt="Nozzle Icon" className="nav-icon FuelNozzle-icon-title" style={{ fontSize: '20px', width: '20px', height: '20px' }}/>
            <strong>NOZZLE</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_Nozzle?.includes('W')) {
                  setVisible(true);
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
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT NOZZLE' : 'NOZZLE SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={nozzleCode} onChange={(e) => setNozzleCode(e.target.value)} style={{ width: '200px' }} placeholder="กรุณากรอก CODE" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={nozzleName} onChange={(e) => setNozzleName(e.target.value)} style={{ width: '240px' }} placeholder="กรอกชื่อหัวจ่าย" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CTL Code :</CFormLabel>
              <CFormSelect value={ctlCode} onChange={(e) => setCtlCode(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือก CTL</option>
                <option value='CTL01'>CTL01</option>
                <option value='CTL02'>CTL02</option>
                <option value='CTL03'>CTL03</option>
                <option value='CTL04'>CTL04</option>
                <option value='CTL05'>CTL05</option>
                <option value='CTL06'>CTL06</option>
                <option value='CTL07'>CTL07</option>
                <option value='CTL08'>CTL08</option>

              </CFormSelect>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '240px' }}>
              <option value="" disabled>เลือกแทงค์</option>
                <option value='แทงค์น้ำมันเบนซิน 95'>แทงค์น้ำมันเบนซิน 95</option>
                <option value='แทงค์น้ำมันดีเซล'>แทงค์น้ำมันดีเซล</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ 91'>แทงค์น้ำมันแก๊สโซฮอล์ 91</option>
                <option value='แทงค์น้ำมันเบนซิน 91'>แทงค์น้ำมันเบนซิน 91</option>
                <option value='แทงค์น้ำมัน E85'>แทงค์น้ำมัน E85</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ E20'>แทงค์น้ำมันแก๊สโซฮอล์ E20</option>
                <option value='แทงค์น้ำมันเบนซิน 95 สำรอง'>แทงค์น้ำมันเบนซิน 95 สำรอง</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ 95'>แทงค์น้ำมันแก๊สโซฮอล์ 95</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DISPENSER :</CFormLabel>
              <CFormSelect value={dispenser} onChange={(e) => setDispenser(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือกตู้จ่าย</option>
                <option value='DISPENSER#1'>DISPENSER#1</option>
                <option value='DISPENSER#2'>DISPENSER#2</option>
                <option value='DISPENSER#3'>DISPENSER#3</option>
                <option value='DISPENSER#4'>DISPENSER#4</option>
                <option value='DISPENSER#5'>DISPENSER#5</option>
                <option value='DISPENSER#6'>DISPENSER#6</option>
                <option value='DISPENSER#7'>DISPENSER#7</option>
                <option value='DISPENSER#8'>DISPENSER#8</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FILL_MODE :</CFormLabel>
              <CFormSelect value={fillmode} onChange={(e) => setFillMode(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือก FILL_MODE</option>
                <option value="VOLUME">VOLUME</option>
                <option value="AMOUNT">AMOUNT</option>
                <option value="SYSTEM">SYSTEM</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>AUTH_MODE :</CFormLabel>
              <CFormSelect value={authmode} onChange={(e) => setAuthMode(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือก AUTH_MODE</option>
                <option value="IDLE">IDLE</option>
                <option value="AUTO">AUTO</option>
                <option value="NOZZLE">NOZZLE</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PUMP_ID :</CFormLabel>
              <CFormSelect value={pump} onChange={(e) => setPump(e.target.value)} style={{ width: '200px' }} >
              <option value="" disabled>เลือก PumpID</option>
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
              </CFormSelect>
            </div>
          

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NOZZLE_AT :</CFormLabel>
              <CFormSelect value={nozzat} onChange={(e) => setNozzAt(e.target.value)} style={{ width: '200px' }} >
              <option value="" disabled>Nozzle-At</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
                <option value="6">6</option>  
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
    </CRow>
  );
};

export default SmartTable;



