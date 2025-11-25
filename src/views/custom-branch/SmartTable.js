import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CFormCheck
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilUser, cilLocationPin, cilPrint } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2'
import { ca } from 'date-fns/locale';
import { useTranslation } from 'react-i18next'

//import { set } from 'core-js/core/dict';

const SmartTable = () => {
  const { t } = useTranslation()

  const milesOptions = [
    { value: 0, label: t("No-need") },
    { value: 1, label: t("Admin") },
    { value: 2, label: t("Kiosk") },
    { value: 3, label: t("All") }
  ];

  const resetOptions = [
    { value: 0, label: t("Not-Allowed") },
    { value: 1, label: t("Allowed") },
  ];

  /*const cancelOptions = [
    { value: 0, label: "Not-Allowed" },
    { value: 1, label: "Allowed" },
  ];*/

  // const confirmOptions = [
  //   { value: 1, label: "รถ" },
  //   { value: 2, label: "คนขับ" },
  //   { value: 3, label: "รถ-คนขับ" },
  //   { value: 4, label: "คนขับ-รถ" }
  // ];

  const confirmOptions = [
    { value: 1, label: t("Truck") },
    { value: 2, label: t("Employee") },
    { value: 3, label: t("Truck-Employee") },
    { value: 4, label: t("Employee-Truck") }
  ];


  const newJobOptions = [
    { value: 0, label: t("Admin") },
    { value: 1, label: t("Kiosk") },
  ];
  const nozzleOptions = [
    { value: 0, label: t("Not-Allowed") },
    { value: 1, label: t("Allowed") },
  ];


  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [receiptHead, setReceiptHead] = useState('');
  const [receiptEnd, setReceiptEnd] = useState('');
  //const [system, setSystem] = useState('');
  const [nozzle, setNozzle] = useState(1);
  const [reset, setReset] = useState(0);
  const [newJob, setNewJob] = useState(0);
  const [confirm, setConfirm] = useState(1);
  //const [cancel, setCancel] = useState(0);
  const [miles, setMiles] = useState(0);
  const [expire, setExpire] = useState('300');
  const [jobEnd, setJobEnd] = useState(0);
  const [adminConfirm, setAdminConfirm] = useState(0);
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/Branch/page',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
          },
          withCredentials: true
        };

        const response = await axiosInstance.request(config);
        const apiData = response.data?.data || [];

        // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
        const formatted = apiData.map((item, index) => ({
          Code: item.Code || '',                          // varchar(50) - string, ไม่ null
          Name: item.Name || '',                          // varchar(255) - string, ไม่ null
          Description: item.Description ?? '',            // varchar(255), nullable
          Address: item.Address ?? '',                     // text, nullable
          ReceiptHeader: item.ReceiptHeader ?? '',        // text, nullable
          ReceiptEnd: item.ReceiptEnd ?? '',               // text, nullable
          //Systems: item.Systems || 'SDMS',                 // enum('SDMS','POS'), not null, default 'SDMS'
          NJAdminNozzle: typeof item.NJAdminNozzle === 'number' ? item.NJAdminNozzle : 1,   // int nullable, default 1
          NJAdminJobReset: typeof item.NJAdminJobReset === 'number' ? item.NJAdminJobReset : 0, // int nullable, default 0
          Kiosk_NewJob: typeof item.Kiosk_NewJob === 'number' ? item.Kiosk_NewJob : 0,        // int not null, default 0
          Kiosk_ConfirmMod: typeof item.Kiosk_ConfirmMod === 'number' ? item.Kiosk_ConfirmMod : 1, // int nullable, default 1
          //Kiosk_JobCancel: typeof item.Kiosk_JobCancel === 'number' ? item.Kiosk_JobCancel : 0,    // int nullable, default 0
          Server_CheckMiles: typeof item.Server_CheckMiles === 'number' ? item.Server_CheckMiles : 0, // int not null, default 0
          Server_JobExpire: item.Server_JobExpire || '300',    // varchar(255), not null, default '300'
          JobEnd_Auto: typeof item.JobEnd_Auto === 'number' ? item.JobEnd_Auto : 0,
          Server_AdminConfirm: typeof item.Server_AdminConfirm === 'number' ? item.Server_AdminConfirm : 0,

          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error.message || error);
      }
    };

    fetchData();
  }, []);

  const columns = [
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'NAME', key: 'Name', width: 30 },
    { header: 'DESCRIPTION', key: 'Description', width: 35 },
    { header: 'ADDRESS', key: 'Address', width: 35 },
    //{ header: 'SYSTEM', key: 'Systems', width: 15 },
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

    // if (!branchCode.trim()) {
    //   alert("กรุณากรอกรหัสสาขา");
    //   return;
    // }
    // if (!branchName.trim()) {
    //   alert("กรุณากรอกชื่อสาขา");
    //   return;
    // }

    // if (!description.trim()) {
    //   alert("กรุณากรอกคำอธิบาย");
    //   return;
    // }

    // if (!address.trim()) {
    //   alert("กรุณากรอกที่อยู่");
    //   return;
    // }

    // if (!receiptHead.trim()) {
    //   alert("กรุณากรอกหัวกระดาษ");
    //   return;
    // }

    // if (!receiptEnd.trim()) {
    //   alert("กรุณากรอกท้ายกระดาษ");
    //   return;
    // }
    // /*
    // if (!system || system.trim() === '') {
    //   alert("กรุณาเลือก System");
    //   return;
    // }
    // */
    // // miles เป็น number
    // // ตรวจสอบว่ามีค่าเป็น number และไม่ใช่ NaN
    // if (miles === null || miles === undefined || isNaN(miles)) {
    //   alert("กรุณาเลือกว่าบันทึกเลขไมล์โดยใคร");
    //   return;
    // }

    // // expire เป็น string แต่ต้องเป็นเลข
    // if (!expire || expire.trim() === '') {
    //   alert("กรุณากำหนดระยะเวลาหมดอายุ");
    //   return;
    // }

    // if (isNaN(Number(expire))) {
    //   alert("กรุณากำหนดระยะเวลาหมดอายุเป็นตัวเลข");
    //   return;
    // }

    if (!branchCode.trim()) {
      alert(t("Please enter the branch code."));
      return;
    }
    if (!branchName.trim()) {
      alert(t("Please enter the branch name."));
      return;
    }
    if (!description.trim()) {
      alert(t("Please enter a description."));
      return;
    }
    // if (!address.trim()) {
    //   alert("Please enter the address.");
    //   return;
    // }
    if (!receiptHead.trim()) {
      alert(t("Please enter the receipt header."));
      return;
    }
    if (!receiptEnd.trim()) {
      alert(t("Please enter the receipt footer."));
      return;
    }
    /*
    if (!system || system.trim() === '') {
      alert("Please select a system.");
      return;
    }
    */
    if (miles === null || miles === undefined || isNaN(miles)) {
      alert(t("Please specify who records the mileage."));
      return;
    }
    if (!expire || expire.trim() === '') {
      alert(t("Please specify the expiration period."));
      return;
    }
    if (isNaN(Number(expire))) {
      alert(t("Expiration period must be a number."));
      return;
    }


    //const newCode = branchCode.trim() ? branchCode : getNextCode();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Branch',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: branchCode,
          Name: branchName,
          Description: description,
          Address: address,
          ReceiptHeader: receiptHead,
          ReceiptEnd: receiptEnd,
          Systems: 'SDMS',
          NJAdminNozzle: nozzle,
          NJAdminJobReset: reset,
          Kiosk_NewJob: newJob,
          Kiosk_ConfirmMod: confirm,
          Kiosk_JobCancel: 1,
          Server_CheckMiles: miles,
          Server_JobExpire: expire,
          JobEnd_Auto: jobEnd,
          Server_AdminConfirm: adminConfirm
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};


      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        Description: apiData.Description,
        Address: apiData.Address,
        ReceiptHeader: apiData.ReceiptHeader,
        ReceiptEnd: apiData.ReceiptEnd,
        //Systems: apiData.Systems,
        NJAdminNozzle: apiData.NJAdminNozzle,
        NJAdminJobReset: apiData.NJAdminJobReset,
        Kiosk_NewJob: apiData.Kiosk_NewJob,
        Kiosk_ConfirmMod: apiData.Kiosk_ConfirmMod,
        //Kiosk_JobCancel: apiData.Kiosk_JobCancel,
        Server_CheckMiles: apiData.Server_CheckMiles,
        Server_JobExpire: apiData.Server_JobExpire,
        JobEnd_Auto: apiData.JobEnd_Auto,
        Server_AdminConfirm: apiData.Server_AdminConfirm,
        EDIT: '',
      };

      setUsers(prevUsers => {
        if (isEditing) {

          return prevUsers.map(user => (user.Code === editingUser.Code ? newUser : user));
        }
        return [...prevUsers, newUser];
      });
      dispatch({ type: 'SET_REFRESH', branchCode: branchCode, check_miles: miles });
      console.log("Dispatching SET_REFRESH with check_miles:", miles);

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

  const openAddModal = () => {
    setBranchCode('');
    setBranchName('');
    setDescription('');
    setAddress('');
    setReceiptHead('');
    setReceiptEnd('');
    //setSystem('SDMS');
    setNozzle(1);
    setReset(0);
    setNewJob(0);
    setConfirm(1);
    //setCancel(0);
    setMiles(0);
    setExpire('300');
    setJobEnd(0);
    setAdminConfirm(0);
    setIsEditing(false);
    setEditingUser(null);
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setBranchCode(user.Code);
    setBranchName(user.Name);
    setDescription(user.Description);
    setAddress(user.Address)
    setReceiptHead(user.ReceiptHeader);
    setReceiptEnd(user.ReceiptEnd);
    //setSystem(user.Systems || '');
    setNozzle(Number(user.NJAdminNozzle ?? 1));
    setReset(Number(user.NJAdminJobReset ?? 0));
    setNewJob(Number(user.Kiosk_NewJob ?? 0));
    setConfirm(Number(user.Kiosk_ConfirmMod ?? 1));
    //setCancel(Number(user.Kiosk_JobCancel ?? 0));
    setMiles(Number(user.Server_CheckMiles ?? 0));
    setExpire(user.Server_JobExpire);
    setJobEnd(user.JobEnd_Auto);
    setAdminConfirm(user.Server_AdminConfirm);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setBranchCode('');
    setBranchName('');
    setDescription('');
    setAddress('')
    setReceiptHead('');
    setReceiptEnd('');
    //setSystem('');
    setNozzle(1);
    setReset(0);
    setNewJob(0);
    setConfirm(1);
    //setCancel(0);
    setMiles(0);
    setExpire('');
    setJobEnd(0);
    setAdminConfirm(0);
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilLocationPin} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('BRANCH')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPM_Branch?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ marginLeft: '8px', backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Branch')}</span>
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
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT BRANCH') : t('BRANCH SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={branchCode} onChange={(e) => setBranchCode(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Branch Code")} />
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-45px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormInput type="text" value={branchName} onChange={(e) => setBranchName(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Branch Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('DESCRIPTION :')}</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Branch Description")} />
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '23px', fontWeight: '500' }}>{t('RECEIPT_HEAD :')}</CFormLabel>
              <CFormInput type="text" value={receiptHead} onChange={(e) => setReceiptHead(e.target.value)} style={{ width: '170px' }} placeholder={t("Enter Receipt_Head")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('ADDRESS :')}</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '210px' }} placeholder={t("Enter Address")} />
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '14px', fontWeight: '500' }}>{t('RECEIPT_END :')}</CFormLabel>
              <CFormTextarea type="text" value={receiptEnd} onChange={(e) => setReceiptEnd(e.target.value)} style={{ width: '180px' }} placeholder={t("Enter Receipt_End")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('CHANGE NOZZLE :')}</CFormLabel>
              <CFormSelect value={nozzle} onChange={(e) => setNozzle(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>{t('Select Permission')}</option>
                {nozzleOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
              {/*<CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', marginLeft: '-25px' , fontWeight: '500' }}>SYSTEM :</CFormLabel>
              <CFormSelect value={system} onChange={(e) => setSystem(e.target.value)} style={{ width: '217px' }}>
                <option value="" disabled>เลือกระบบที่ใช้</option>
                  <option value="SDMS">SDMS</option>
                  <option value="POS">POS</option>
              </CFormSelect>*/}
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('CONFIRM MODE :')}</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(Number(e.target.value))} style={{ width: '165px' }}>
                <option value="" disabled>{t('Card Tap Mode')}</option>
                {confirmOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('CREATE NEWJOB :')}</CFormLabel>
              <CFormSelect value={newJob} onChange={(e) => setNewJob(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>{t('NewJob Option')}</option>
                {newJobOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-7px', fontWeight: '500' }}>{t('JOB RESET :')}</CFormLabel>
              <CFormSelect value={reset} onChange={(e) => setReset(Number(e.target.value))} style={{ width: '200px' }}>
                <option value="" disabled>{t('Card Tap Reset')}</option>
                {resetOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            {/*<div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>FUELING CANCEL :</CFormLabel>
              <CFormSelect value={cancel} onChange={(e) => setCancel(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>การยกเลิกการเติม</option>
                  {cancelOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
              </CFormSelect>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>CONFIRM MODE :</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(Number(e.target.value))} style={{ width: '165px' }}>
                <option value="" disabled>เลือกรูปแบบแตะบัตร</option>
                  {confirmOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
              </CFormSelect>    
            </div>*/}

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CHECK MILES :')}</CFormLabel>
              <CFormSelect value={miles} onChange={(e) => setMiles(Number(e.target.value))} style={{ width: '210px' }}>
                <option value="" disabled>{t('Mileage Recording')}</option>
                {milesOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '-2px', fontWeight: '500' }}>{t('JOB EXPIRE :')}</CFormLabel>
              <CFormInput type="text" value={expire} onChange={(e) => setExpire(e.target.value)} style={{ width: '70px' }} placeholder={t("Set Expiration Time")} />
              <CFormLabel style={{ width: '40px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '0px', fontWeight: '500' }}>{t('SEC')}</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('JOB END :')}</CFormLabel>
              <CFormCheck label={<span style={{ color: '#9ba2a8ff' }}>(Mileage or TimeEnd)</span>}
                checked={jobEnd === 1}
                onChange={(e) => {
                  const jobValue = e.target.checked ? 1 : 0;
                  setJobEnd(jobValue);
                }} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('ADMIN CONFIRM :')}</CFormLabel>
              <CFormCheck label={<span style={{ color: '#9ba2a8ff' }}>(Server Confirm)</span>}
                checked={adminConfirm === 1}
                onChange={(e) => {
                  const confirmValue = e.target.checked ? 1 : 0;
                  setAdminConfirm(confirmValue);
                }} />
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