import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilDrop, cilPrint, cilX } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [fuelCode, setFuelCode] = useState('');
  const [fuelName, setFuelName] = useState('');
  const [typeOptions, setTypeOptions] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [CTE, setCTE] = useState(0);
  const [description, setDescription] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);

  useEffect(() => {
    const fetchTypeOptions = async () => {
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

        setTypeOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Fuel Type data", err);
      }
    };

    fetchTypeOptions();

  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/FuelGrade/page',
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
          Description: item.Description || '',
          FuelGradeType_Code: item.FuelGradeType_Code || '',
          FuelGradeType_Name: item.FuelGradeType_Name || '',
          CTE: item.CTE || '',
          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);

  const columns = [
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'FUEL', key: 'Name', width: 20 },
    { header: 'TYPE', key: 'FuelGradeType_Name', width: 15 },
    { header: 'DESCRIPTION', key: 'Description', width: 80 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    const dataToExport = filteredItems.length > 0 ? filteredItems : users;

    exportStyledExcel(dataToExport, columns, fileName, sheetName);

    const finalExportData = dataToExport.map(user => {
      const FuelGradeType_Name = typeOptions.find(b => b.value === user.FuelGradeType_Code)?.label || user.FuelGradeType_Code;
      return {
        ...user,
        FuelGradeType_Name,
      };
    });
    exportStyledExcel(finalExportData, columns, fileName, sheetName);

    // const exportData = users.map(user => {
    //   const FuelGradeType_Name = typeOptions.find(b => b.value === user.FuelGradeType_Code)?.label || user.FuelGradeType_Code;
    //   return {
    //     ...user,
    //     FuelGradeType_Name,
    //   };
    // });
    // exportStyledExcel(exportData, columns, fileName, sheetName);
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
    if (!fuelCode.trim()) {
      alert(t("Please enter the fuel code"));
      return;
    }
    if (!fuelName.trim()) {
      alert(t("Please enter the fuel name"));
      return;
    }
    if (!selectedType.trim()) {
      alert(t("Please select the fuel type"));
      return;
    }
    if (CTE === '' || CTE === null) {
      alert(t("Please enter the CTE value"));
      return;
    }
    if (CTE != null && String(CTE).trim() !== "" && isNaN(Number(CTE))) {
      alert(t("CTE must be a number"));
      return;
    }
    //const newCode = fuelCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;


    console.log(" ส่งข้อมูล:", {
      Code: fuelCode,
      Name: fuelName,
      Description: description,
      CTE: CTE,
      FuelGradeType_Code: selectedType,
      FuelGradeType_Name: typeOptions.find(b => b.value === selectedType)?.label || '',
    });
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/FuelGrade',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: fuelCode,
          Name: fuelName,
          CTE: CTE,
          Description: description,
          Abbreviation: fuelName,
          FuelGradeType_Code: selectedType
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        CTE: apiData.CTE,
        FuelGradeType_Code: selectedType,
        FuelGradeType_Name: typeOptions.find(b => b.value === selectedType)?.label || '',
        Description: apiData.Description,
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
    setFuelCode(user.Code);
    setFuelName(user.Name);
    setSelectedType(user.FuelGradeType_Code || '');
    setCTE(user.CTE);
    setDescription(user.Description);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setFuelCode('');
    setFuelName('');
    setSelectedType('');
    setCTE(0);
    setDescription('');
    setIsEditing(false);
    setEditingUser(null);
  };


  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilDrop} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('FUEL LIST')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_FuelGrade?.includes('W')) {
                  setVisible(true);
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ marginLeft: '8px', backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Fuel')}</span>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT FUEL') : t('FUEL SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={fuelCode} onChange={(e) => setFuelCode(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Code")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL :')}</CFormLabel>
              <CFormInput type="text" value={fuelName} onChange={(e) => setFuelName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Fuel Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TYPE :')}</CFormLabel>
              <CFormSelect value={selectedType} onChange={(e) => setSelectedType(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Type')}</option>
                {typeOptions.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CTE :')}</CFormLabel>
              <CFormInput type="text" value={CTE} onChange={(e) => setCTE(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter CTE value")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DESCRIPTION :')}</CFormLabel>
              <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Description")} />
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



