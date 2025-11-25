import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setFilteredItemsParent, }) => {
  const { t } = useTranslation()

  const tankTypeOptions = [
    { value: 1, label: t("Horizontal Tank") },
    { value: 2, label: t("Vertical Tank") },
  ];

  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [tankCode, setTankCode] = useState('');
  const [tankName, setTankName] = useState('');
  const [controllerOptions, setControllerOptions] = useState([]);
  const [selectedController, setSelectedController] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [fuelNameOptions, setFuelNameOptions] = useState([]);
  const [selectedFuelName, setSelectedFuelName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [probe, setProbe] = useState('');
  const [probeOil, setProbeOil] = useState('');
  const [actualOil, setActualOil] = useState('');
  const [capacity, setCapacity] = useState('');
  const [tankType, setTankType] = useState('');
  const [vertical, setVertical] = useState('')
  const [horizontal, setHorizontal] = useState('')
  const [length, setLength] = useState('')
  const [calc, setCalc] = useState('');
  const [compOil, setCompOil] = useState('');
  const [compWater, setCompWater] = useState('');
  const [highAlarm, setHighAlarm] = useState('');
  const [highAlert, setHighAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [waterHighAlarm, setWaterHighAlarm] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);
  /*
  const check = (e, code) => { //สามารถเปลี่ยนไปมาได้ว่าจะเลือกจาก index(id) หรือ CODE
    setSelected(prevSelected => e.target.checked
      ? [...prevSelected, code]
      : prevSelected.filter(itemCode => itemCode !== code)
    );
  };
*/

  const ApiBranch = useSelector((state) => state.ApiBranch);

  useEffect(() => {
    setBranchOptions(ApiBranch);
  }, [ApiBranch]);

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
    const fetchFuelNameOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/FuelGrade/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(fuelName => ({
          label: fuelName.Name,
          value: fuelName.Code,
        }));

        setFuelNameOptions(options);

      } catch (err) {
        console.error("Unable to retrieve FuelName data", err);
      }
    };

    fetchFuelNameOptions();

  }, []);

  const formatNumber = (value, noDecimal = false) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: noDecimal ? 0 : 2,
      maximumFractionDigits: noDecimal ? 0 : 2,
    });
  };


  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/Tank/${userToDelete.Branch_Code}/${userToDelete.Code}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.Code !== userToDelete.Code);

          // คำนวณจำนวนหน้าทั้งหมด
          const totalItems = updatedUsers.length;
          const totalPages = Math.ceil(totalItems / itemsPerPage);

          // ตรวจสอบว่าหน้าปัจจุบันเกินจำนวนหน้าที่ควรมีไหม
          if (currentPage > totalPages) {
            setCurrentPage((prev) => Math.max(prev - 1, 1)); // ย้อนกลับทีละหน้า ถ้ามี
          }

          return updatedUsers;
        });
        console.log("DELETE response:", response.data);
        closeDeleteModal();
        Swal.fire({
          icon: "success",
          title: t("Data deleteed successfully"),
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.log("userToDelete", userToDelete);
        console.error("Error deleting tank:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          t("An unexpected error occurred"));
      }
    }
  };

  useEffect(() => {

    if (
      vertical && horizontal && length &&
      !isNaN(vertical) && !isNaN(horizontal) && !isNaN(length)
    ) {
      const a = parseFloat(horizontal); // mm
      const b = parseFloat(vertical);   // mm
      const l = parseFloat(length);     // mm

      const calc = Math.PI * a * b * l / 4_000_000;    // ลิตร
      setCalc(parseFloat(calc.toFixed(2)));
    } else {
      setCalc('');
    }
  }, [vertical, horizontal, length, compOil, probeOil]);
  const handleEdit = async () => {
    // if (!tankCode.trim()) {
    //   alert("Please enter the tank code.");
    //   return;
    // }
    /*
    if (!ctlCode.trim()) {
      alert("Please select a CTL.");
      return;
    }
    */
    if (!tankName.trim()) {
      alert(t("Please enter the tank name."));
      return;
    }
    /*
    if (!probe.trim()) {
      alert("Please select a Probe ID.");
      return;
    }
    */
    if (!selectedBranch.trim()) {
      alert(t("Please select a branch."));
      return;
    }
    if (!selectedFuelName.trim()) {
      alert(t("Please select the fuel type."));
      return;
    }
    if (capacity === '' || capacity === null) {
      alert(t("Please enter the tank capacity."));
      return;
    }
    if (isNaN(capacity)) {
      alert(t("Tank capacity must be a number."));
      return;
    }
    if (highAlarm === '' || highAlarm === null) {
      alert(t("Please enter the high-level alarm value."));
      return;
    }
    if (isNaN(highAlarm)) {
      alert(t("High-level alarm value must be a number."));
      return;
    }
    if (highAlert === '' || highAlert === null) {
      alert(t("Please enter the high-level alert value."));
      return;
    }
    if (isNaN(highAlert)) {
      alert(t("High-level alert value must be a number."));
      return;
    }
    if (lowAlarm === '' || lowAlarm === null) {
      alert(t("Please enter the low-level alarm value."));
      return;
    }
    if (isNaN(lowAlarm)) {
      alert(t("Low-level alarm value must be a number."));
      return;
    }
    if (waterHighAlarm === '' || waterHighAlarm === null) {
      alert(t("Please enter the high water alarm value."));
      return;
    }
    if (isNaN(waterHighAlarm)) {
      alert(t("High water alarm value must be a number."));
      return;
    }


    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/Tank/${userToEdit.Branch_Code}/${userToEdit.Code}`,
        {
          //Code:tankCode,
          Name: tankName,
          CTL_Code: selectedController,
          //Branch_Code: selectedBranch,
          FuelGrade_Code: selectedFuelName,
          ProbeId: parseInt(probe),
          DeviceMod:
            parseInt(probe) === 0
              ? 1
              : (!selectedController || selectedController.trim() === '')
                ? 3
                : 2,
          TankType: tankType,
          TankHorizontalDiamete: horizontal,
          TankVerticalDiamete: vertical,
          TankLength: length,
          Capacity: capacity,
          TankRealCapacity: calc,
          CompOil: compOil,
          CompWate: compWater,
          HeightAlarm: highAlarm,
          HeightAlert: highAlert,
          LowAlarm: lowAlarm,
          WaterAlarm: waterHighAlarm,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );

      console.log("PATCH response:", response.data);

      const updatedItem = response.data?.data;

      const updatedUsers = usersData.map(user =>
        user.Code === userToEdit.Code
          ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            CTL_Code: selectedController,
            CTL_Name: controllerOptions.find(b => b.value === selectedController)?.label || '',
            Branch_Code: selectedBranch,
            Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
            FuelGrade_Code: selectedFuelName,
            FuelGrade_Name: fuelNameOptions.find(b => b.value === selectedFuelName)?.label || '',
            ProbeId: updatedItem.ProbeId,
            TankType: updatedItem.TankType,
            TankHorizontalDiamete: updatedItem.TankHorizontalDiamete,
            TankVerticalDiamete: updatedItem.TankVerticalDiamete,
            TankLength: updatedItem.TankLength,
            Capacity: updatedItem.Capacity,
            TankRealCapacity: updatedItem.TankRealCapacity,
            CompOil: updatedItem.CompOil,
            CompWate: updatedItem.CompWate,
            HeightAlarm: updatedItem.HeightAlarm,
            HeightAlert: updatedItem.HeightAlert,
            LowAlarm: updatedItem.LowAlarm,
            WaterAlarm: updatedItem.WaterAlarm,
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
      console.error("Error updating tank:", error);
      alert(t("An error occurred while updating the information"));
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPS_Tank || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setTankCode(targetUser.Code);
      setSelectedController(targetUser.CTL_Code || '')
      setSelectedBranch(targetUser.Branch_Code || '')
      setSelectedFuelName(targetUser.FuelGrade_Code || '')
      setTankName(targetUser.Name);
      setProbe(targetUser.ProbeId ?? 0);
      setCapacity(targetUser.Capacity);
      setTankType(targetUser.TankType ?? 1);
      setVertical(targetUser.TankVerticalDiamete)
      setHorizontal(targetUser.TankHorizontalDiamete)
      setLength(targetUser.TankLength)
      //setCalc(user.VOLUME)
      setCompOil(targetUser.CompOil);
      setCompWater(targetUser.CompWate);
      setHighAlarm(targetUser.HeightAlarm);
      setHighAlert(targetUser.HeightAlert);
      setLowAlarm(targetUser.LowAlarm);
      setWaterHighAlarm(targetUser.WaterAlarm);
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (targetUser) => {
    if (user?.LEVEL?.VIPS_Tank?.includes('D')) {
      setUserToDelete(targetUser);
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
          { key: 'Code', label: t('CODE'), _style: { width: '85px' } },
          { key: 'CTL_Name', label: t('CTL_NAME'), _style: { width: '125px' } },
          { key: 'Name', label: t('NAME'), _style: { width: '175px' } },
          { key: 'FuelGrade_Name', label: t('FUEL NAME'), _style: { width: '175px' } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: '170px' } },
          { key: 'ProbeId', label: t('PROBE_ID'), _style: { width: '120px' } },
          { key: 'Capacity', label: t('CAPACITY(L)'), _style: { width: '140px' } },
          { key: 'TankRealCapacity', label: t('CALC CAPACITY(L)'), _style: { width: '140px' } },
          { key: 'CompOil', label: t('COMP OIL(MM)'), _style: { width: '110px' } },
          { key: 'CompWate', label: t('COMP WATER(MM)'), _style: { width: '135px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px', flexShrink: 0 }, sorter: false, }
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
          Capacity: (item) => <td>{formatNumber(item.Capacity)}</td>,
          TankRealCapacity: (item) => {
            const a = parseFloat(item.TankHorizontalDiamete);
            const b = parseFloat(item.TankVerticalDiamete);
            const l = parseFloat(item.TankLength);
            if (isNaN(a) || isNaN(b) || isNaN(l)) return <td>-</td>;

            const calcValue = Math.PI * a * b * l / 4_000_000;
            return <td>{formatNumber(calcValue)}</td>;
          },
          CompOil: (item) => <td>{formatNumber(item.CompOil, true)}</td>,
          CompWate: (item) => <td>{formatNumber(item.CompWate, true)}</td>,
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT TANK')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={tankCode} onChange={(e) => setTankCode(e.target.value)} style={{ width: '200px', marginRight: '-30px' }} placeholder={t("Enter Code")} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK_NAME :')}</CFormLabel>
              <CFormInput type="text" value={tankName} onChange={(e) => setTankName(e.target.value)} style={{ width: '245px' }} placeholder={t("Enter Tank Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CTL_CODE :')}</CFormLabel>
              <CFormSelect value={selectedController} onChange={(e) => setSelectedController(e.target.value)} style={{ width: '200px' }}>
                <option value="">{t('Select Controller')}</option>
                {controllerOptions.map((controller) => (
                  <option key={controller.value} value={controller.value}>
                    {controller.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginLeft: '-20px', marginRight: '10px', fontWeight: '500' }}>{t('PROBE_ID :')}</CFormLabel>
              <CFormSelect value={probe} onChange={(e) => setProbe(e.target.value)} style={{ width: '265px', marginRight: '-20px' }}>
                <option value="" disabled>{t('Select Probe')}</option>
                <option value="0">0</option>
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
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px', marginRight: '-40px' }}>
                <option value="" disabled={true}>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '155px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL NAME :')}</CFormLabel>
              <CFormSelect value={selectedFuelName} onChange={(e) => setSelectedFuelName(e.target.value)} style={{ width: '250px' }}>
                <option value="" disabled={true}>{t('Select Fuel')}</option>
                {fuelNameOptions.map((fuelName) => (
                  <option key={fuelName.value} value={fuelName.value}>
                    {fuelName.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('CAPACITY (L) :')}</CFormLabel>
              <CFormInput type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder={t("Enter Capacity")} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK TYPE :')}</CFormLabel>
              <CFormSelect value={tankType} onChange={(e) => setTankType(Number(e.target.value))} style={{ width: '255px' }}>
                <option value="" disabled>{t('Select Tank Type')}</option>
                {tankTypeOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('VERTICAL (MM) :')}</CFormLabel>
              <CFormInput type="text" value={vertical} onChange={(e) => setVertical(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder={t("Vertical Diameter")} />
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('HORIZONTAL (MM) :')}</CFormLabel>
              <CFormInput type="text" value={horizontal} onChange={(e) => setHorizontal(e.target.value)} style={{ width: '200px' }} placeholder={t("Horizontal Diameter")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK LENGTH (MM) :')}</CFormLabel>
              <CFormInput type="text" value={length} onChange={(e) => setLength(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Tank Length")} />
              <CFormLabel style={{ width: '163px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('Calc_CAPACITY (L) :')}</CFormLabel>
              <CFormInput type="text" value={formatNumber(calc)} onChange={(e) => setCalc(e.target.value)} style={{ width: '200px' }} placeholder={t("Calculate Tank")} disabled={true} />

            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('COMP_OIL (MM) :')}</CFormLabel>
              <CFormInput type="text" value={compOil} onChange={(e) => setCompOil(e.target.value)} style={{ width: '200px', marginRight: '15px' }} placeholder={t("Compensate Oil")} />
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('COMP_WATER (MM) :')}</CFormLabel>
              <CFormInput type="text" value={compWater} onChange={(e) => setCompWater(e.target.value)} style={{ width: '185px' }} placeholder={t("Compensate Water")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('HIGH_ALARM (L) :')}</CFormLabel>
              <CFormInput type="text" value={highAlarm} onChange={(e) => setHighAlarm(e.target.value)} style={{ width: '200px', marginRight: '10px' }} placeholder={t("Enter High Alarm")} />
              <CFormLabel style={{ width: '135px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('HIGH_ALERT (L) :')}</CFormLabel>
              <CFormInput type="text" value={highAlert} onChange={(e) => setHighAlert(e.target.value)} style={{ width: '220px' }} placeholder={t("Enter High Alert")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('LOW_ALARM (L) :')}</CFormLabel>
              <CFormInput type="text" value={lowAlarm} onChange={(e) => setLowAlarm(e.target.value)} style={{ width: '200px', marginRight: '-12px' }} placeholder={t("Enter Low Alarm")} />
              <CFormLabel style={{ width: '220px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('WATER_HIGH_ALARM (L) :')}</CFormLabel>
              <CFormInput type="text" value={waterHighAlarm} onChange={(e) => setWaterHighAlarm(e.target.value)} style={{ width: '150px' }} placeholder={t("Enter Water High Alarm")} />
            </div>


          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={handleEdit}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE TANK')}</CModalTitle>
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
