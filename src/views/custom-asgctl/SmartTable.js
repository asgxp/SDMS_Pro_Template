import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect, CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilCheckAlt, cilControl, cilPrint, cilX } from '@coreui/icons';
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
  const { t } = useTranslation();
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [ctlCode, setCtlCode] = useState('');
  const [ctlName, setCtlName] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [controllerOptions, setControllerOptions] = useState([]);
  const [selectedController, setSelectedController] = useState('');
  const [ctlMode, setCtlMode] = useState('');
  //const [ctlID, setCtlID] = useState('');
  const [comport, setComport] = useState('');
  const [address, setAddress] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);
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

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

  }, [ApiBranch])

  useEffect(() => {
    const fetchControllerOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Controller/DeviceId", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        console.log("Dropdown data:", response.data);
        const options = response.data

        setControllerOptions(response.data);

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
          url: '/api/Controller/page',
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
          Branch_Code: item.Branch_Code || '',
          Branch_Name: item.Branch_Name || '',
          ConnectMod: item.ConnectMod || '',
          DeviceID: item.DeviceID || '',
          ModComport: item.ModComport || '',
          Address: item.Address || '',
          Device: item.Device || '',
          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);

  // useEffect(() => {
  //   if (ctlMode === 'Comport') {
  //     setSelectedController(''); // ล้างค่า CTL_ID
  //   }
  //   // ถ้าต้องการจะเคลียร์ comport เมื่อ ctlMode เป็น Websocket ก็ใส่เพิ่มได้เช่นกัน
  //   if (ctlMode === 'WebSocket') {
  //     setComport('');
  //   }
  // }, [ctlMode]);

  const columns = [
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'CONTROLLER', key: 'Name', width: 15 },
    { header: 'BRANCH', key: 'Branch_Name', width: 30 },
    //{ header: 'CTL_MODE', key: 'ConnectMod', width: 15 },
    { header: 'CTL_ID', key: 'DeviceID', width: 15 },
    //{ header: 'COMPORT', key: 'ModComport', width: 15 },
    { header: 'ADDRESS', key: 'Address', width: 30 },
  ]
  const handleExport = () => {
    const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
    const sheetName = document.querySelector('strong').innerText.trim();
    const dataToExport = filteredItems.length > 0 ? filteredItems : users;

    // map users → แปลง Branch code เป็น name
    // const exportData = users.map(user => {
    //   const Branch_Name = branchOptions.find(b => b.value === user.Branch_Code)?.label || user.Branch_Code;
    //   return {
    //     ...user,
    //     Branch_Name,
    //   };
    // });
    // exportStyledExcel(exportData, columns, fileName, sheetName);
    const finalExportData = dataToExport.map(user => {
      const Branch_Name = branchOptions.find(b => b.value === user.Branch_Code)?.label || user.Branch_Code;
      return {
        ...user,
        Branch_Name,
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
    //ส่วนทำค่า NULL ใหเ PTSID และ Comport
    /*let newCtlID = ctlID.trim()
    let newComport = comport*/
    /*if (ctlMode === 'Websocket') {
      newComport = 'NULL'
    }
    if (ctlMode === 'Comport') {
      newCtlID = 'NULL'
    }*/
    //ส่วน handle error
    if (!ctlCode.trim()) {
      alert(t("Please enter the controller code"));
      return;
    }
    if (!ctlName.trim()) {
      alert(t("Please enter the controller name"));
      return;
    }
    if (!selectedBranch.trim()) {
      alert(t("Please select a branch"));
      return;
    }
    /*
    if (!ctlMode.trim()) {
      alert("กรุณาเลือก CTL Mode");
      return;
    }
      */
    // if (!address.trim()) {
    //   alert("Please enter the address");
    //   return;
    // }
    // ถ้ามีการกรอก comport
    /*if (comport.trim()) {
      let numericOnly = comport.trim();

      // ตรวจสอบว่า comport เป็นตัวเลขล้วน
      if (!/^\d+$/.test(numericOnly)) {
        alert("กรุณากรอกค่า COMPORT เป็นตัวเลขเท่านั้น");
        return;
      }

      // ตัดเลข 0 นำหน้าออก และอัปเดตกลับไปที่ตัวแปร comport
      numericOnly = numericOnly.replace(/^0+/, '');

      if (!numericOnly) {
        alert("COMPORT ต้องไม่เป็นเลข 0 ล้วน");
        return;
      }

      //comport = numericOnly;       // อัปเดตค่าตัวแปรต้นฉบับ
      setComport(numericOnly);         // ใช้ตัวแปร comport ที่ถูกตัด 0 แล้ว
    }*/


    //const newCode = ctlCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
    const finalDeviceID = ctlMode === 'Comport' ? null : selectedController.trim() || null;
    // const comportNumberOnly = comport.replace(/\D/g, ''); // เอาเฉพาะเลข 0-9 ออกมา
    // const finalComport = ctlMode === 'WebSocket' ? null : (comportNumberOnly ? `com${comportNumberOnly}` : null);

    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Controller',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: ctlCode,
          Name: ctlName,
          Branch_Code: selectedBranch,
          // ConnectMod: ctlMode,
          DeviceID: finalDeviceID === '' ? false : finalDeviceID,
          // ModComport: finalComport,
          Address: address,
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        DeviceID: apiData.DeviceID,
        // ConnectMod: apiData.ConnectMod,
        // ModComport: apiData.ModComport,
        Address: apiData.Address,
        Branch_Code: apiData.Branch_Code,
        Branch_Name: branchOptions.find(b => b.value === apiData.Branch_Code)?.label || '',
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
      console.log(usersData.find(u => u.Code === 'A_CTL01'));
    } catch (error) {
      console.error("🔴 ERROR:", error.response?.data || error.message);
      // alert(error.response?.data?.Error?.message || "An error occurred while adding the information");
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };
  /*
    const openAddModal = () => {
      setCtlMode('Websocket');
      setVisible(true)
    }
      */
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setCtlCode(user.Code);
    setCtlName(user.Name);
    setSelectedBranch(user.Branch_Code || '');
    // setCtlMode(user.ConnectMod || 'WebSocket');
    setSelectedController(user.DeviceID === null ? '' : user.DeviceID);
    // setComport(user.ModComport && user.ModComport.startsWith('com')
    //   ? user.ModComport.substring(3)
    //   : (user.ModComport || ''));
    setAddress(user.Address);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setCtlCode('');
    setCtlName('');
    setSelectedBranch('');
    // setCtlMode('');
    setSelectedController('');
    // setComport('');
    setAddress('');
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
            <CIcon icon={cilControl} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('ASG Controller')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white', marginRight: '8px' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_Ctrl?.includes('W')) {
                  setVisible(true);
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Controller')}</span>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT CONTROLLER') : t('CONTROLLER SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={ctlCode} onChange={(e) => setCtlCode(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Code")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CONTROLLER :')}</CFormLabel>
              <CFormInput type="text" value={ctlName} onChange={(e) => setCtlName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Controller")} />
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

            {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>CTL_MODE :</CFormLabel>
              <CFormSelect value={ctlMode} onChange={(e) => setCtlMode(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>Select CTL_Mode</option>
                <option value="Comport">Comport</option>
                <option value="WebSocket">WebSocket</option>
              </CFormSelect>
            </div> */}

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CTL_ID :')}</CFormLabel>
              <CFormSelect value={selectedController} onChange={(e) => setSelectedController(e.target.value)} style={{ width: '200px' }}
              // disabled={ctlMode === 'Comport'}
              >
                <option value="" disabled={false}>{t('Select CTL-ID')}</option>
                {controllerOptions.map((item, index) => (
                  <option key={index} value={item}>
                    {item}
                  </option>
                ))}
              </CFormSelect>
            </div>


            {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>COMPORT :</CFormLabel>
              <CFormInput type="text" value={comport} onChange={(e) => setComport(e.target.value)} style={{ width: '200px' }} placeholder="Enter Comport" disabled={ctlMode === 'WebSocket'} />
            </div> */}

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('ADDRESS :')}</CFormLabel>
              <CFormTextarea value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Address")} />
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



