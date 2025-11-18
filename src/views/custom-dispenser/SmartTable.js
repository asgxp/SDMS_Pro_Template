import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilPrint, cilX } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGasPump } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [dispCode, setDispCode] = useState('');
  const [dispName, setDispName] = useState('');
  const [controllerOptions, setControllerOptions] = useState([]);
  const [selectedController, setSelectedController] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);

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
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/Dispenser/page',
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
          CTL_Code: item.CTL_Code || '',
          CTL_Name: item.CTL_Name || '',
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

  const columns = [
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'DISPENSER', key: 'Name', width: 20 },
    { header: 'DATE', key: 'Update_Time', width: 20 },
    { header: 'EDIT_BY', key: 'Update_User', width: 15 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    const dataToExport = filteredItems.length > 0 ? filteredItems : users;

    // map users → แปลง Branch code เป็น name
    const finalExportData = dataToExport.map(user => {
      const CTL_Name = controllerOptions.find(b => b.value === user.CTL_Code)?.label || user.CTL_Code;
      return {
        ...user,
        CTL_Name,
      };
    });
    exportStyledExcel(finalExportData, columns, fileName, sheetName);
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
    if (!dispCode.trim()) {
      alert(t("Please enter the dispenser code."));
      return;
    }
    if (!selectedController.trim()) {
      alert(t("Please select a controller."));
      return;
    }
    if (!dispName.trim()) {
      alert(t("Please enter the dispenser name."));
      return;
    }

    //const newCode = dispCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Dispenser',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: dispCode,
          Name: dispName,
          CTL_Code: selectedController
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
        title: t("Data added successfully"),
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
    setDispCode(user.Code);
    setDispName(user.Name);
    setSelectedController(user.CTL_Code || '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setSelectedController('');
    setDispCode('');
    setDispName('');
    setIsEditing(false);
    setEditingUser(null);
  };


  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FontAwesomeIcon icon={faGasPump} className="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('DISPENSER')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_Dispenser?.includes('W')) {
                  setVisible(true);
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ marginLeft: '8px', backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Dispenser')}</span>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT DISPENSER') : t('DISPENSER SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={dispCode} onChange={(e) => setDispCode(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Dispenser Code")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CTL CODE :')}</CFormLabel>
              <CFormSelect value={selectedController} onChange={(e) => setSelectedController(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Controller')}</option>
                {controllerOptions.map((controller) => (
                  <option key={controller.value} value={controller.value}>
                    {controller.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DISPENSER :')}</CFormLabel>
              <CFormInput type="text" value={dispName} onChange={(e) => setDispName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Dispenser Name")} />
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



