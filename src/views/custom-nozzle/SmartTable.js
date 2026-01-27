import React, { useState, useEffect, useRef, useCallback } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect, CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { QRCodeSVG } from 'qrcode.react';
import { cilCheckAlt, cilCloudDownload, cilControl, cilPrint, cilX } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import FuelNozzle from '../../assets/images/FuelNozzle.svg'
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

//import { set } from 'core-js/core/dict';

const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [nozzleCode, setNozzleCode] = useState('');
  const [nozzleName, setNozzleName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [controllerOptions, setControllerOptions] = useState([]);
  const [selectedController, setSelectedController] = useState(null);
  const [fillmode, setFillMode] = useState('');
  const [pump, setPump] = useState('');
  const [nozzat, setNozzAt] = useState('');
  const [authmode, setAuthMode] = useState('');
  const [tank, setTank] = useState('');
  const [tankOptions, setTankOptions] = useState([]);
  const [selectedTank, setSelectedTank] = useState('');
  const [dispenser, setDispenser] = useState('')
  const [idCard, setIdCard] = useState('');
  const [selectedDispenserKey, setSelectedDispenserKey] = useState('');
  const [dispenserOptions, setDispenserOptions] = useState({});
  const [selectedDispenser, setSelectedDispenser] = useState(null);
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า
  const [filteredItems, setFilteredItems] = useState([]);
  const [qrCodeData, setQrCodeData] = useState('');
  const [qrCodeModalVisible, setQrCodeModalVisible] = useState(false)
  const [selectedUserForQr, setSelectedUserForQr] = useState(null)

  const handleControllerChange = async (ctl, preserveTank = null) => {
    setSelectedController(ctl);

    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    try {
      // โหลด Dispenser ตาม CTL
      const dispenserRes = await axiosInstance.get("/api/Dispenser/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const rawDispensers = dispenserRes.data.data;
      const filteredDispenser = rawDispensers.filter(d => d.CTL_Code === ctl.value);

      const groupedDispenser = {};
      filteredDispenser.forEach((disp, index) => {
        groupedDispenser[index + 1] = {
          Dispenser_Code: disp.Code,
          label: disp.Name,
        };
      });

      setDispenserOptions(prev => ({
        ...prev,
        [ctl.value]: groupedDispenser
      }));
      setSelectedDispenser(null);
      setSelectedDispenserKey('');

      // โหลด Tank และกรองเฉพาะที่ Branch ตรงกับ CTL
      const tankRes = await axiosInstance.get("/api/Tank/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const rawTanks = tankRes.data.data;
      const filteredTanks = rawTanks
        .filter(t => t.Branch_Code === ctl.Branch_Code)
        .map(tank => ({
          label: tank.Name,
          value: tank.Code,
        }));

      setTankOptions(filteredTanks);
      if (preserveTank) {
        setSelectedTank(preserveTank);
      }
    } catch (err) {
      console.error("โหลดข้อมูล Controller/Dispenser/Tank ไม่ได้", err);
    }
  };


  /*
const handleControllerChange = (ctl) => {
  console.log("Selected controller object:", ctl); // ดูข้อมูล controller ที่เลือก
  setSelectedController(ctl);

  const options = ctl.dispenser.map(disp => ({
    label: disp.Dispenser_Name,
    value: disp.Dispenser_Code
  }));

  setDispenserOptions(options);
  setSelectedDispenser(null);
};
  */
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
          Branch_Code: ctl.Branch_Code,
          //dispenser: ctl.Dispenser || [], // เก็บข้อมูล dispensers ถ้ามี
        }));

        setControllerOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Controller data", err);
      }
    };

    fetchControllerOptions();

  }, []);

  useEffect(() => {
    const fetchTankOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Tank/page", {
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
        console.error("Unable to retrieve Tank data", err);
      }
    };

    fetchTankOptions();

  }, []);

  useEffect(() => {
    const fetchDispenserOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Dispenser/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        const rawDispensers = response.data.data;

        const groupedByController = {};

        rawDispensers.forEach((disp) => {
          const controller = disp.CTL_Code;

          if (!groupedByController[controller]) {
            groupedByController[controller] = [];
          }

          const key = Object.keys(groupedByController[controller]).length + 1;

          groupedByController[controller][key] = {
            Dispenser_Code: disp.Code,
            label: disp.Name,
          };
        })

        setDispenserOptions(groupedByController);

      } catch (err) {
        console.error("Unable to retrieve Dispenser data", err);
      }
    };

    fetchDispenserOptions();

  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/Nozzle/page',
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
          CTL_Code: item.CTL_Code || '',
          CTL_Name: item.CTL_Name || '',
          Tank_Code: item.Tank_Code || '',
          Tank_Name: item.Tank_Name || '',
          Dispenser_Code: item.Dispenser_Code || '',
          Dispenser_Name: item.Dispenser_Name || '',
          FillMode: item.FillMode || '',
          AuthorizeMode: item.AuthorizeMode || '',
          PumpId: item.PumpId ?? 1,
          UseNozzleAt: item.UseNozzleAt ?? 1,
          Branch_Code: item.Branch_Code || '',
          FuelGradeType_Code: item.FuelGradeType_Code || '',
          IDCard: item.IDCard || '',
          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);

  const qrCodeRef = useRef(null);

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
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;

      const context = canvas.getContext("2d");
      context.scale(scale, scale);
      context.drawImage(img, 0, 0);

      const link = document.createElement("a");
      link.download = `${selectedUserForQr?.Name || "qr-code"}.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
    };

    img.onerror = (e) => {
      console.error("⚠️ Error loading image from SVG base64:", e);
    };
  }, [qrCodeData]);


  const columns = [
    { header: 'CODE', key: 'Code', width: 10 },
    { header: 'NAME', key: 'Name', width: 40 },
    { header: 'CTL_NAME', key: 'CTL_Name', width: 15 },
    { header: 'TANK', key: 'Tank_Name', width: 30 },
    { header: 'FILL MODE', key: 'FillMode', width: 15 },
    { header: 'AUTHORIZE MODE', key: 'AuthorizeMode', width: 20 },
    { header: 'PUMP', key: 'PumpId', width: 10 },
    { header: 'NOZZLE AT', key: 'UseNozzleAt', width: 15 },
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

  const addOrUpdateData = async () => {
    // if (!nozzleCode.trim()) {
    //   alert("กรุณากรอก CODE");
    //   return;
    // }
    // if (!nozzleName.trim()) {
    //   alert("กรุณากรอกชื่อหัวจ่าย");
    //   return;
    // }
    // if (!selectedController || !selectedController.value?.trim()) {
    //   alert("กรุณาเลือก CTL");
    //   return;
    // }
    // if (!selectedTank?.trim()) {
    //   alert("กรุณาSelect Tank");
    //   return;
    // }
    // if (!selectedDispenser || !selectedDispenser.Dispenser_Code?.trim()) {
    //   alert("กรุณาเลือกตู้จ่าย");
    //   return;
    // }
    // if (!fillmode?.trim()) {
    //   alert("กรุณาเลือก fill mode");
    //   return;
    // }
    // if (!authmode?.trim()) {
    //   alert("กรุณาเลือก authorize mode");
    //   return;
    // }
    // if (pump === '' || pump === null) {
    //   alert("กรุณาเลือกมือจ่าย");
    //   return;
    // }
    // if (nozzat === '' || nozzat === null) {
    //   alert("กรุณาเลือกราคาที่ใช้");
    //   return;
    // }

    // if (!nozzleCode.trim()) {
    //   alert("Please enter the nozzle code.");
    //   return;
    // }
    if (!nozzleName.trim()) {
      alert(t("Please enter the nozzle name."));
      return;
    }
    if (!selectedController || !selectedController.value?.trim()) {
      alert(t("Please select a CTL."));
      return;
    }
    if (!selectedTank?.trim()) {
      alert(t("Please select a tank."));
      return;
    }
    if (!selectedDispenser || !selectedDispenser.Dispenser_Code?.trim()) {
      alert(t("Please select a dispenser."));
      return;
    }
    if (!fillmode?.trim()) {
      alert(t("Please select a fill mode."));
      return;
    }
    if (!authmode?.trim()) {
      alert(t("Please select an authorize mode."));
      return;
    }
    if (pump === '' || pump === null) {
      alert(t("Please select a fueling handle."));
      return;
    }
    if (nozzat === '' || nozzat === null) {
      alert(t("Please select a price setting."));
      return;
    }



    //const newCode = nozzleCode.trim();
    //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

    //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

    console.log(" ส่งข้อมูล:", {
      Code: nozzleCode,
      Name: nozzleName,
      Tank_Code: selectedTank,
      CTL_Code: selectedController.value,
      Dispenser_Code: selectedDispenser?.Dispenser_Code,
      IDCard: idCard,
      PumpId: parseInt(pump),
      UseNozzleAt: parseInt(nozzat),
      FillMode: fillmode,
      AuthorizeMode: authmode,
      MaxDose: 6,
      DPPrice: 2,
      DPVolume: 2,
      DPAmount: 2,
      DPTotalVolume: 2,
      DPTotalAmount: 2,
    });
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/Nozzle',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Code: nozzleCode,
          Name: nozzleName,
          Tank_Code: selectedTank,
          CTL_Code: selectedController.value,
          Dispenser_Code: selectedDispenser?.Dispenser_Code,
          IDCard: idCard,
          PumpId: parseInt(pump),
          UseNozzleAt: parseInt(nozzat),
          FillMode: fillmode,
          AuthorizeMode: authmode,
          MaxDose: 6,
          DPPrice: 2,
          DPVolume: 2,
          DPAmount: 2,
          DPTotalVolume: 2,
          DPTotalAmount: 2,
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      const newUser = {
        Code: apiData.Code,
        Name: apiData.Name,
        Tank_Code: selectedTank,
        Tank_Name: tankOptions.find(b => b.value === selectedTank)?.label || '',
        CTL_Code: apiData.CTL_Code,
        CTL_Name: selectedController?.label || '',
        IDCard: apiData.IDCard || '',
        Dispenser_Code: apiData.Dispenser_Code,
        Dispenser_Name: selectedDispenser?.label || '',
        PumpId: apiData.PumpId,
        UseNozzleAt: apiData.UseNozzleAt,
        FillMode: apiData.FillMode,
        AuthorizeMode: apiData.AuthorizeMode,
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
      // alert(error.message || "An error occurred while adding the information");
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  const openAddModal = () => {
    setFillMode('System');
    setAuthMode('AUTO');
    setNozzAt(1);
    setPump(1);
    setVisible(true);
  }
  // เปิด modal แก้ไข
  const openEditModal = async (user) => {
    setNozzleCode(user.Code);
    setNozzleName(user.Name);
    //setSelectedController(user.CTL_Code || '');
    setSelectedTank(user.Tank_Code || '');
    //setSelectedDispenser(user.Dispenser_Code || '');
    const ctlObj = controllerOptions.find(c => c.value === user.CTL_Code);
    setSelectedController(ctlObj || '');
    //setSelectedDispenser(Object.values(dispenserOptions[user.CTL_Code] || {}).find(r => r.Dispenser_Code === user.Dispenser_Code));
    setFillMode(user.Fill_Mode || 'System');
    setIdCard(user.IDCard || '');
    setAuthMode(user.AuthorizeMode || 'AUTO');
    setPump(user.PumpId ?? 1);
    setNozzAt(user.UseNozzleAt ?? 1);
    //setPump(user.PumpId === null ? '':user.PumpId);
    //setNozzAt(user.UseNozzleAt === null ? '':user.UseNozzleAt);
    setIsEditing(true);
    setEditingUser(user);
    if (ctlObj) {
      await handleControllerChange(ctlObj, user.Tank_Code); // <== ส่งค่า tank เดิมไป
      const matched = Object.values(dispenserOptions[ctlObj.value] || {})
        .find(r => r.Dispenser_Code === user.Dispenser_Code);
      setSelectedDispenser(matched || null);

      if (matched) {
        const matchedKey = Object.entries(dispenserOptions[ctlObj.value] || {})
          .find(([k, v]) => v.Dispenser_Code === user.Dispenser_Code)?.[0];
        setSelectedDispenserKey(matchedKey || '');
      }
    }
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setNozzleCode('');
    setNozzleName('');
    setSelectedController('');
    setSelectedTank('');
    setSelectedDispenser(null);
    setFillMode('');
    setAuthMode('');
    setPump('');
    setNozzAt('');
    setIdCard('');
    setIsEditing(false);
    setEditingUser(null);
  };

  const openQrCodeModal = (user) => {
    const qrObj = {
      Branch_Code: user.Branch_Code,
      Tank_Code: user.Tank_Code,
      FuelGradeType_Code: user.FuelGradeType_Code,
      CTL_Code: user.CTL_Code,
      Nozzle_Code: user.Code,
      Nozzle_PumpId: user.PumpId,
    }
    setSelectedUserForQr(user)
    setQrCodeData(JSON.stringify(qrObj))
    setQrCodeModalVisible(true)
  }

  const closeQrCodeModal = () => {
    setSelectedUserForQr(null)
    setQrCodeModalVisible(false)
    setQrCodeData('')
  }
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
            <img src={FuelNozzle} alt="Nozzle Icon" className="nav-icon FuelNozzle-icon-title" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('NOZZLE')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPS_Nozzle?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ marginLeft: '8px', backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Nozzle')}</span>
              </CButton>
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
              currentPage={currentPage}
              openQrCodeModal={openQrCodeModal}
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT NOZZLE') : t('NOZZLE SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={nozzleCode} onChange={(e) => setNozzleCode(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Nozzle Code")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('NAME :')}</CFormLabel>
              <CFormInput type="text" value={nozzleName} onChange={(e) => setNozzleName(e.target.value)} style={{ width: '240px' }} placeholder={t("Enter Nozzle Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CTL Code :')}</CFormLabel>
              <CFormSelect
                style={{ width: '200px' }}
                value={selectedController?.value || ''}
                onChange={(e) => {
                  const selectedCtl = controllerOptions.find(opt => opt.value === e.target.value);
                  if (selectedCtl) {
                    handleControllerChange(selectedCtl); // ดึง dispenser ตาม CTL
                  }
                }}
              >
                <option value="" disabled>{t('Select Controller')}</option>
                {controllerOptions.map((ctl) => (
                  <option key={ctl.value} value={ctl.value}>{ctl.label}</option>
                ))}
              </CFormSelect>


            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK :')}</CFormLabel>
              <CFormSelect value={selectedTank} onChange={(e) => setSelectedTank(e.target.value)} style={{ width: '240px' }}>
                <option value="" disabled={true}>{t('Select Tank')}</option>
                {tankOptions.map((tank) => (
                  <option key={tank.value} value={tank.value}>
                    {tank.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DISPENSER :')}</CFormLabel>
              <CFormSelect
                style={{ width: '200px' }}
                value={selectedDispenserKey || ''}
                onChange={(e) => {
                  const selected = dispenserOptions[selectedController?.value]?.[e.target.value];
                  setSelectedDispenser(selected);
                  setSelectedDispenserKey(e.target.value);
                }}
              >
                <option value="" disabled>{t('Select Dispenser')}</option>
                {Object.entries(dispenserOptions[selectedController?.value] || {}).map(([key, dispenser]) => (
                  <option key={key} value={key}>
                    {dispenser.label}
                  </option>
                ))}
              </CFormSelect>

            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('ID_CARD :')}</CFormLabel>
              <CFormInput type="text" value={idCard} onChange={(e) => setIdCard(e.target.value)} style={{ width: '240px' }} placeholder={t("Enter ID Card")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FILL_MODE :')}</CFormLabel>
              <CFormSelect value={fillmode} onChange={(e) => setFillMode(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>{t('Select FILL_MODE')}</option>
                <option value="Volume">{t('VOLUME')}</option>
                <option value="Amount">{t('AMOUNT')}</option>
                <option value="System">{t('SYSTEM')}</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('AUTH_MODE :')}</CFormLabel>
              <CFormSelect value={authmode} onChange={(e) => setAuthMode(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>{t('Select AUTH_MODE')}</option>
                <option value="IDLE">{t('IDLE')}</option>
                <option value="AUTO">{t('AUTO')}</option>
                <option value="NOZZLE">{t('NOZZLE')}</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PUMP_ID :')}</CFormLabel>
              <CFormSelect value={pump} onChange={(e) => setPump(e.target.value)} style={{ width: '200px' }} >
                <option value="" disabled>{t('Select PumpID')}</option>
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
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('NOZZLE_AT :')}</CFormLabel>
              <CFormSelect value={nozzat} onChange={(e) => setNozzAt(e.target.value)} style={{ width: '200px' }} >
                <option value="" disabled>{t('Select Nozzle-At')}</option>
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
            {t('Cancel')}
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>
            {t('Confirm')}
          </CButton>
        </CModalFooter>
      </CModal>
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
    </CRow>
  );
};

export default SmartTable;



