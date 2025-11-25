import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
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
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'



const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [routeCode, setRouteCode] = useState('');
  const [routeName, setRouteName] = useState('');
  const [distance, setDistance] = useState('');
  const [users, setUsers] = useState([]);
  const [exportUsers, setExportUsers] = useState([]);
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [visibleConfirmImport, setVisibleConfirmImport] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

  }, [ApiBranch])

  const handleGenerate = async (page = 1) => {
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: `/api/Route/page?page=${page}&limit=1000`,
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
        Distance: item.Distance ?? 0.00,
        Branch_Code: item.Branch_Code || '',
        Branch_Name: item.Branch_Name || '',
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
        Name: row['ROUTE'] || '',
        Branch_Code: row['BRANCH CODE'] || '',
        Branch_Name: row['BRANCH'] || '',
        Distance: row['DISTANCE(KM)'] || 0,
      }));

      setUsers(formattedData);

      // ✅ ส่ง API ทีละ 100 records
      const chunkSize = 100;
      const totalChunks = Math.ceil(formattedData.length / chunkSize);
      const token = localStorage.getItem('auth_token')?.replace(/"/g, '');

      try {
        for (let i = 0; i < formattedData.length; i += chunkSize) {
          const chunk = formattedData.slice(i, i + chunkSize);
          const chunkNumber = Math.floor(i / chunkSize) + 1;

          console.log(`Uploading chunk ${chunkNumber}/${totalChunks} (${chunk.length} records)`);

          await axiosInstance.post('/api/Route/file', chunk, {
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
  //         Name: row['ROUTE'] || '',
  //         Branch_Code: row['BRANCH CODE'] || '',
  //         Branch_Name: row['BRANCH'] || '',
  //         Distance: row['DISTANCE(KM)'] || 0,
  //       }));

  //       setUsers(formattedData);
  //       //  ส่ง API ทีละ 100 records
  //       const chunkSize = 100;
  //       const totalChunks = Math.ceil(formattedData.length / chunkSize);
  //       const token = localStorage.getItem('auth_token')?.replace(/"/g, '');

  //       try {
  //         for (let i = 0; i < formattedData.length; i += chunkSize) {
  //           const chunk = formattedData.slice(i, i + chunkSize);
  //           const chunkNumber = Math.floor(i / chunkSize) + 1;

  //           console.log(`Uploading chunk ${chunkNumber}/${totalChunks} (${chunk.length} records)`);

  //           await axiosInstance.post('/api/Route/file', chunk, {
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
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'ROUTE', key: 'Name', width: 30 },
    { header: 'BRANCH CODE', key: 'Branch_Code', width: 30 },
    { header: 'BRANCH', key: 'Branch_Name', width: 30 },
    { header: 'DISTANCE(KM)', key: 'Distance', width: 15 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();

    // map users → แปลง Branch code เป็น name
    const exportData = exportUsers.map(users => {
      const { EDIT, ...user } = users;
      return user;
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
      alert(t("Please enter the route name"));
      return;
    }
    if (!selectedBranch.trim()) {
      alert(t("Please select a branch"));
      return;
    }
    if (distance === '' || distance === null) {
      alert(t("Please enter the distance"));
    }
    if (isNaN(distance)) {
      alert(t("Please enter a valid number for distance (number only)"));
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
        url: '/api/Route',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: routeCode,
          Name: routeName,
          Distance: distance,
          Branch_Code: selectedBranch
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
    setDistance('0.00');
    setVisible(true);
  }

  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setRouteCode(user.Code);
    setRouteName(user.Name);
    setDistance(user.Distance);

    const isValidBranch = branchOptions.some(option => option.value === user.Branch_Code);
    setSelectedBranch(isValidBranch ? user.Branch_Code : '');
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
            <strong>{t('ROUTE')}</strong>
          </CCardHeader>

          <CCardBody>
            <div>
              <CButton style={{ width: "110px", backgroundColor: '#daa520', color: 'white' }} onClick={handleImport}><CIcon icon={cilInput} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Import')}</CButton>{' '}
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>{' '}
              <CButton style={{ backgroundColor: '#5856D6' }} onClick={() => {
                if (user?.LEVEL?.VIPM_Route?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }}><span style={{ fontSize: '17px', color: '#FF7F00' }} >✚</span> <span className="always-white-text">{t('Route')}</span>
              </CButton>
            </div>

            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              setExportUsers={setExportUsers}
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT ROUTE') : t('ROUTE SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '75px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={routeCode} onChange={(e) => setRouteCode(e.target.value)} style={{ width: '160px' }} placeholder={t("Leave blank to auto-generate")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '75px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('ROUTE :')}</CFormLabel>
              <CFormTextarea value={routeName} onChange={(e) => setRouteName(e.target.value)} style={{ width: '160px' }} placeholder={t("Enter Route Name")} />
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
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DISTANCE :')}</CFormLabel>
              <CFormInput type="text" value={distance} onChange={(e) => setDistance(e.target.value)} style={{ width: '160px' }} placeholder={t("Enter Distance(km)")} />
              <CFormLabel style={{ width: '35px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('KM')}</CFormLabel>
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