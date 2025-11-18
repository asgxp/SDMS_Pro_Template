import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { useCookies } from 'react-cookie';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilViewQuilt, cilCheckAlt, cilInput, cilPrint } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'


function chunkArray(array, size) {
  const result = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
}

async function sendBatchesAxios(batches) {
  const token = localStorage.getItem('auth_token')?.replace(/"/g, '');
  for (const batch of batches) {
    try {
      const response = await axiosInstance.post('/api/Department/Batches', batch, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('Batch sent:', response.data);
    } catch (error) {
      console.error('Error sending batch:', error);
    }
  }
}


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

  const [visibleConfirmImport, setVisibleConfirmImport] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [filteredItems, setFilteredItems] = useState([]);

  //const [cookies] = useCookies(['auth_token']);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/Department/page',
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
          Update_Time: item.Update_Time ? new Date(item.Update_Time).toLocaleDateString('en-GB') : '',
          Update_User: item.Update_User || '',
          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);

  // const handleImport = () => {
  //   const input = document.createElement("input");
  //   input.type = "file";
  //   input.accept = ".xlsx,.xls";

  //   input.onchange = async (e) => {
  //     const file = e.target.files[0];
  //     if (!file) return;

  //     const reader = new FileReader();
  //     reader.onload = async (event) => {
  //       const data = new Uint8Array(event.target.result);
  //       const workbook = XLSX.read(data, { type: "array" });
  //       const firstSheetName = workbook.SheetNames[0];
  //       const worksheet = workbook.Sheets[firstSheetName];
  //       const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  //       const batchSize = 1000;
  //       const formattedData = jsonData.map(row => ({
  //         Code: row.CODE || row.Code || '',
  //         Name: row.DEPARTMENT || row.Name || '',
  //       }));

  //       const batches = chunkArray(formattedData, batchSize);
  //       await sendBatchesAxios(batches)

  //       //--------------------------------------
  //       // 1) อัพเดตรายการบนหน้าจอก่อน (ถ้าต้องการ)
  //       setUsers(formattedData.map((item, idx) => ({
  //         ...item,
  //         Update_Time: '', Update_User: '', EDIT: '', id: item.Code || idx
  //       })));

  //       // 2) ส่งข้อมูลแต่ละแถวไป backend
  //       // const token = localStorage.getItem('auth_token')?.replace(/"/g, '');
  //       // try {
  //       //   await Promise.all(formattedData.map(item =>
  //       //     axios.post(
  //       //       'http://192.168.1.14:3000/api/Department',
  //       //       { Code: item.Code, Name: item.Name },
  //       //       { headers: { Authorization: `Bearer ${token}` } }
  //       //     )
  //       //   ));
  //       //   alert('Import สำเร็จทั้งหมด');
  //       //   // ถ้าต้องรีโหลดข้อมูลเต็ม ให้ fetchData() อีกครั้ง
  //       // } catch (error) {
  //       //   console.error('Import บางรายการล้มเหลว:', error);
  //       //   alert('เกิดข้อผิดพลาดขณะ import');
  //       // }
  //     };

  //     reader.readAsArrayBuffer(file);
  //   };

  //   input.click();
  // };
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
        Name: row['DEPARTMENT'] || '',
      }));

      //setUsers(formattedData);

      // ✅ ส่ง API ทีละ 100 records
      const chunkSize = 100;
      const totalChunks = Math.ceil(formattedData.length / chunkSize);
      const token = localStorage.getItem('auth_token')?.replace(/"/g, '');

      try {
        for (let i = 0; i < formattedData.length; i += chunkSize) {
          const chunk = formattedData.slice(i, i + chunkSize);
          const chunkNumber = Math.floor(i / chunkSize) + 1;

          console.log(`Uploading chunk ${chunkNumber}/${totalChunks} (${chunk.length} records)`);

          await axiosInstance.post('/api/Department/file', chunk, {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            withCredentials: true,
          });

          console.log(`✅ Uploaded chunk ${chunkNumber}/${totalChunks}`);
        }

        alert(`✅ ${t('Import completed successfully!')}`);
        window.location.reload();
      } catch (err) {
        console.error('Error saving imported data:', err?.response?.data || err?.message || err);
        alert(`❌ ${t('Error saving imported data')}: ${err?.response?.data || err?.message || err}`);
      }
    };

    reader.readAsArrayBuffer(selectedFile);
  };

  const columns = [
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'DEPARTMENT', key: 'Name', width: 25 },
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

  const addOrUpdateData = async () => {

    //if (!deptName.trim()) return;
    if (!deptName.trim()) {
      alert(t("Please enter the department name"));
      return;
    }
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Department',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: deptCode,
          Name: deptName
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};


      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        Update_Time: new Date(apiData.Update_Time).toLocaleDateString('en-GB'),
        Update_User: apiData.Update_User,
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
        title: "Data added successfully",
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("🔴 ERROR:", error.response?.data || error.message);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  }

  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setDeptCode(user.Code);
    setDeptName(user.Name);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setDeptCode('');
    setDeptName('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilViewQuilt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('DEPARTMENT')}</strong>
          </CCardHeader>

          <CCardBody>
            <div>
              <CButton style={{ width: "110px", backgroundColor: '#daa520', color: 'white' }} onClick={handleImport}><CIcon icon={cilInput} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Import')}</CButton>{' '}
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>{' '}
              <CButton style={{ backgroundColor: '#5856D6' }} onClick={() => {
                if (user?.LEVEL?.VIPM_Department?.includes('W')) {
                  setVisible(true);
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }}><span style={{ fontSize: '17px', color: '#FF7F00' }} >✚</span> <span className="always-white-text">{t('Dept.')}</span>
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
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT DEPARTMENT') : t('DEPARTMENT SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={deptCode} onChange={(e) => setDeptCode(e.target.value)} style={{ width: '200px' }} placeholder={t("Leave blank to auto-generate")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DEPARTMENT :')}</CFormLabel>
              <CFormInput type="text" value={deptName} onChange={(e) => setDeptName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter department name")} />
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

      {/* MODAL - CONFIRM IMPORT */}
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