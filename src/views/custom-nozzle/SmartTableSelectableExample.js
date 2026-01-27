import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt, cilQrCode } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  openQrCodeModal,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setFilteredItemsParent, }) => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [nozzleCode, setNozzleCode] = useState('');
  const [nozzleName, setNozzleName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [idCard, setIdCard] = useState('');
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
  const [selectedDispenserKey, setSelectedDispenserKey] = useState('');
  const [dispenserOptions, setDispenserOptions] = useState({});
  const [selectedDispenser, setSelectedDispenser] = useState(null);
  const [filteredItems, setFilteredItems] = useState([]);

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
    const check = (e, code) => { //สามารถเปลี่ยนไปมาได้ว่าจะเลือกจาก index(id) หรือ CODE
      setSelected(prevSelected => e.target.checked
        ? [...prevSelected, code]
        : prevSelected.filter(itemCode => itemCode !== code)
      );
    };
  */
  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
        const controllerCode = usersData.find(u => u.Code === userToDelete)?.CTL_Code;

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/Nozzle/${controllerCode}/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.Code !== userToDelete);

          // คำนวณจำนวนหน้าทั้งหมด
          const totalItems = updatedUsers.length;
          const totalPages = Math.ceil(totalItems / itemsPerPage);

          // ตรวจสอบว่าหน้าปัจจุบันเกินจำนวนหน้าที่ควรมีไหม
          if (currentPage > totalPages) {
            setCurrentPage((prev) => Math.max(prev - 1, 1)); // ย้อนกลับทีละหน้า ถ้ามี
          }

          return updatedUsers;
        });

        closeDeleteModal();
        Swal.fire({
          icon: "success",
          title: t("Data deleted successfully"),
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.error("Error deleting nozzle:", error);
        alert(error?.response?.data?.Error?.message || t("An error occurred while deleting the information"));
      }
    }
  };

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
        console.error("Unable to retrieve Nozzle data", err);
      }
    };

    fetchDispenserOptions();

  }, []);

  const handleEdit = async () => {
    //ส่วน handle error
    /*if (!nozzleCode.trim()) {
      alert("กรุณากรอก CODE");
      return;
    }*/
    if (!nozzleCode.trim()) {
      alert(t("Please enter the nozzle code."));
      return;
    }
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

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/Nozzle/${selectedController?.value}/${userToEdit.Code}`,
        {
          //Code: nozzleCode,
          Name: nozzleName,
          Tank_Code: selectedTank,
          //CTL_Code: selectedController.value,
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
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );

      const updatedItem = response.data?.data;

      const updatedUsers = usersData.map(user =>
        user.Code === userToEdit.Code
          ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            Tank_Code: selectedTank,
            Tank_Name: tankOptions.find(b => b.value === selectedTank)?.label || '',
            CTL_Code: updatedItem.CTL_Code,
            CTL_Name: selectedController?.label || '',
            Dispenser_Code: updatedItem.Dispenser_Code,
            Dispenser_Name: selectedDispenser?.label || '',
            IDCard: updatedItem.IDCard,
            PumpId: updatedItem.PumpId,
            UseNozzleAt: updatedItem.UseNozzleAt,
            FillMode: updatedItem.FillMode,
            AuthorizeMode: updatedItem.AuthorizeMode,
          }
          : user
      );

      setUsersData(updatedUsers);
      closeEditModal();
      Swal.fire({
        icon: "success",
        title: t("Data updated successfully"),
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("Error updating nozzle:", error);
      // alert("An error occurred while updating the information");
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  const openEditModal = async (targetUser) => {
    const permission = user?.LEVEL?.VIPS_Nozzle || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setNozzleCode(targetUser.Code);
      setNozzleName(targetUser.Name);
      const ctlObj = controllerOptions.find(c => c.value === targetUser.CTL_Code);
      setSelectedController(ctlObj || '');
      setSelectedTank(targetUser.Tank_Code || '');
      //setSelectedDispenser(Object.values(dispenserOptions[targetUser.CTL_Code] || {}).find(r => r.Dispenser_Code === targetUser.Dispenser_Code));
      setFillMode(targetUser.Fill_Mode || 'System');
      setAuthMode(targetUser.AuthorizeMode || 'AUTO');
      setIdCard(targetUser.IDCard || '');
      setPump(targetUser.PumpId ?? 1);
      setNozzAt(targetUser.UseNozzleAt ?? 1);
      if (ctlObj) {
        await handleControllerChange(ctlObj); // fetch dispensers + tank
        const matched = Object.values(dispenserOptions[ctlObj.value] || {})
          .find(r => r.Dispenser_Code === targetUser.Dispenser_Code);
        setSelectedDispenser(matched || null);

        // สำหรับ dropdown ให้ขึ้นค่าถูกต้องใน select
        if (matched) {
          const matchedKey = Object.entries(dispenserOptions[ctlObj.value] || {})
            .find(([k, v]) => v.Dispenser_Code === targetUser.Dispenser_Code)?.[0];
          setSelectedDispenserKey(matchedKey || '');
        }
      }
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPS_Nozzle?.includes('D')) {
      setUserToDelete(Code);
      setDeleteModalOpen(true);
    } else {
      alert(t("You do not have permission to delete information."));
    }
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setUserToEdit(null);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  return (
    <CCardBody>
      {/* แสดง CODE ที่ถูกเลือก */}{/*
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'Code', label: t('CODE'), _style: { width: '80px' } },
          { key: 'Name', label: t('NAME'), _style: { width: 'auto' } },
          { key: 'CTL_Name', label: t('CTL_NAME'), _style: { width: '120px' } },
          { key: 'Tank_Name', label: t('TANK'), _style: { width: 'auto' } },
          { key: 'FillMode', label: t('FILL MODE'), _style: { width: '120px' } },
          { key: 'AuthorizeMode', label: t('AUTHORIZE MODE'), _style: { width: '120px' } },
          { key: 'PumpId', label: t('PUMP'), _style: { width: '100px' } },
          { key: 'UseNozzleAt', label: t('NOZZLE AT'), _style: { width: '90px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '150px', flexShrink: 0 }, sorter: false, }
        ]}
        itemsPerPage={itemsPerPage}
        onFilteredItemsChange={(items) => {
          setFilteredItems(items);                // ของตัวเอง (ถ้ายังอยากเก็บ)
          setFilteredItemsParent(items);          //  ส่งกลับขึ้นไปให้ SmartTable
        }}
        columnFilter
        columnSorter
        pagination={{
          activePage: currentPage,
          onActivePageChange: setCurrentPage,
          pages: Math.ceil(usersData.length / itemsPerPage),
        }}
        scopedColumns={{
          select: (item) => (
            <td>
            </td>
          ),
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openQrCodeModal(item)}>
                <CIcon icon={cilQrCode} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.Code)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT NOZZLE')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={nozzleCode} onChange={(e) => setNozzleCode(e.target.value)} style={{ width: '200px' }} readOnly placeholder={t("Enter Nozzle Code")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('NAME :')}</CFormLabel>
              <CFormInput type="text" value={nozzleName} onChange={(e) => setNozzleName(e.target.value)} style={{ width: '240px' }} placeholder={t("Enter Nozzle Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CTL Code :')}</CFormLabel>
              <CFormSelect
                disabled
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
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeEditModal}>
            {t('Cancel')}
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={handleEdit}>
            {t('Confirm')}
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE NOZZLE')}</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeDeleteModal}>
            <CIcon icon={cilX} size="lg" />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ paddingTop: '30px', paddingBottom: '30px' }}>{t('Are you sure you want to remove this record?')}</CModalBody>
        <CModalFooter>
          <CButton onClick={closeDeleteModal} style={{ backgroundColor: '#e9e9e9', color: '#dc3545' }}>
            <CIcon icon={cilX} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={handleDelete}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
    </CCardBody>
  );
};

export default SmartTableSelectableExample;




