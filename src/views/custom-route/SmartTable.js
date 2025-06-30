import React, { useState, useEffect } from 'react';
import axios from 'axios'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilFork, cilCheckAlt, cilInput, cilPrint } from '@coreui/icons';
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
  const [routeCode, setRouteCode] = useState('');
  const [routeName, setRouteName] = useState('');
  const [distance, setDistance] = useState('');
  const [users, setUsers] = useState([]);
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

const ApiBranch = useSelector((state) => state.ApiBranch)

useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

}, [ApiBranch])

  useEffect(() => {
  const fetchData = async () => {
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: 'http://192.168.1.14:3000/api/Route/page',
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
        Distance: item.Distance || '',
        Branch_Code: item.Branch_Code || '',
        Branch_Name: item.Branch_Name || '',
        EDIT: '',
      }));

      setUsers(formatted);
    } catch (error) {
      console.error('API fetch error:', error);
    }
  };

  fetchData();
}, []);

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
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'ROUTE', key: 'Name', width: 30 },
    { header: 'BRANCH', key: 'Branch_Name', width: 30 },
    { header: 'DISTANCE(KM)', key: 'Distance', width: 15 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();

    // map users → แปลง Branch code เป็น name
    const exportData = users.map(user => {
      const Branch_Name = branchOptions.find(b => b.value === user.Branch_Code)?.label || user.Branch_Code;
      return {
        ...user,
        Branch_Name,
      };
    });
    exportStyledExcel(exportData, columns, fileName, sheetName);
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

const addOrUpdateData = async () => {
  //if (!deptName.trim()) return;
  if (!routeName.trim()) {
    alert("กรุณาระบุเส้นทาง");
    return;
  }
  if (!selectedBranch.trim()) {
    alert("กรุณาระบุสาขา");
    return;
  }
  if (!distance.trim()){
    alert("กรุณากรอกระยะทาง")
  }
  if (isNaN(distance)) {
    alert("กรุณากรอกหมายเลขตรงช่องระยะทาง")
    return;
  }

  console.log(" ส่งข้อมูล:", {
  Code: routeCode,
  Name: routeName,
  Distance: distance,
  Branch_Code: selectedBranch,
  Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
});
  try {
    const config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: 'http://192.168.1.14:3000/api/Route',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
    },
    data:{
      Code:routeCode,
      Name:routeName,
      Distance:distance,
      Branch_Code: selectedBranch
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
    Distance: apiData.Distance,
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
    setDistance('0.00');
    setVisible(true);
  }
    
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setRouteCode(user.Code);
    setRouteName(user.Name);
    setDistance(user.Distance);
    setSelectedBranch(user.Branch_Code || '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setRouteCode('');
    setRouteName('');
    setSelectedBranch(''); 
    setDistance('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilFork} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>ROUTE</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <CButton style={{ width: "110px" , backgroundColor: '#daa520' , color: 'white'  }} onClick={handleImport}><CIcon icon={cilInput}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px'}} />Import</CButton>{' '}
                <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
              </div>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPM_Route?.includes('W')) {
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
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
              key={users.length}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT ROUTE' : 'ROUTE SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '75px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={routeCode} onChange={(e) => setRouteCode(e.target.value)} style={{ width: '160px' }} placeholder="เว้นว่างให้ระบบสร้าง" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '75px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ROUTE :</CFormLabel>
              <CFormTextarea value={routeName} onChange={(e) => setRouteName(e.target.value)} style={{ width: '160px' }} placeholder="กรอกเส้นทาง" />
            </div>

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>BRANCH :</CFormLabel>
            <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled={true}>เลือกสาขา</option>
              {branchOptions.map((branch) => (
              <option key={branch.value} value={branch.value}>
                {branch.label}
              </option>
              ))}
            </CFormSelect>
          </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DISTANCE :</CFormLabel>
              <CFormInput type="text" value={distance} onChange={(e) => setDistance(e.target.value)} style={{ width: '160px' }} placeholder="กรอกระยะทาง" />
              <CFormLabel style={{ width: '35px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM</CFormLabel>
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