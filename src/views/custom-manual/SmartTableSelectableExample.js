import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea, CDatePicker, CMultiSelect } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { format, parse, isValid } from 'date-fns'
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage, }) => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [manualId, setManualId] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [department, setDepartment] = useState('');
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [trucTypekOptions, setTruckTypeOptions] = useState([]);
  const [selectedTruckType, setSelectedTruckType] = useState(null);
  const [miles, setMiles] = useState('');
  const [routeOptions, setRouteOptions] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [description, setDescription] = useState('');
  const [nozzleOptions, setNozzleOptions] = useState([]);
  const [selectedNozzle, setSelectedNozzle] = useState(null);
  const [selectedNozzleKey, setSelectedNozzleKey] = useState('');
  const [tank, setTank] = useState(null);
  const [price, setPrice] = useState(1);
  const [mode, setMode] = useState('');
  const [dose, setDose] = useState('');
  const [volume, setVolume] = useState('');
  const [amount, setAmount] = useState('');

  const formatNumber = (value, noDecimal = false) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: noDecimal ? 0 : 2,
      maximumFractionDigits: noDecimal ? 0 : 2,
    });
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)
  useEffect(() => {

    setBranchOptions([{ label: 'External Branch', value: 'ExternalBranch' }, ...ApiBranch])

  }, [ApiBranch])

  useEffect(() => {
    const fetchEmployeeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Employee/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(emp => ({
          label: emp.Name,
          value: emp.Code,
          department_code: emp.Dep_Code,
          department_name: emp.Dep_Name,
          truck_code: emp.Truck_Code || null
        }));

        setEmployeeOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Employee data", err);
      }
    };

    fetchEmployeeOptions();

  }, []);

  useEffect(() => {
    const fetchTruckOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Truck/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(truck => ({
          label: truck.Name,
          value: truck.Code,
          type_name: truck.TruckType_Name,
          last_miles: truck.Miles
        }));

        setTruckOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Truck data", err);
      }
    };

    fetchTruckOptions();

  }, []);

  useEffect(() => {
    const fetchRouteOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Route/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(route => ({
          label: route.Name,
          value: route.Code,
        }));

        // const finalOptions = [
        //   { label: "No specific route", value: "no_specific" },
        //   ...options
        // ];

        // setRouteOptions(finalOptions);

        setRouteOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Route data", err);
      }
    };

    fetchRouteOptions();

  }, []);

  useEffect(() => {
    const fetchPrice = async () => {
      if (!selectedNozzle?.FuelGrade_Code) return;

      const token = localStorage
        .getItem("auth_token")
        ?.replace(/"/g, "");

      try {
        const response = await axiosInstance.get(
          "/api/UnitPrice/FuelPrice",
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        const priceData = response.data;
        const priceValue = priceData?.[selectedBranch]?.[selectedNozzle?.FuelGrade_Code]?.Prices?.[0] ?? 1;

        setPrice(priceValue);
      } catch (err) {
        console.error("Unable to retrieve Price data", err);
        setPrice(1);
      }
    };

    fetchPrice();
  }, [selectedNozzle]);

  useEffect(() => {
    const fetchNozzleOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Nozzle/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        const rawNozzles = response.data.data;

        // แปลงเป็นรูปแบบแยกตาม BRANCH พร้อม key เป็นตัวเลข
        const groupedByBranch = {};

        rawNozzles.forEach((nozzle) => {
          const branch = nozzle.Branch_Code;

          if (!groupedByBranch[branch]) {
            groupedByBranch[branch] = {};
          }

          const key = Object.keys(groupedByBranch[branch]).length + 1;

          groupedByBranch[branch][key] = {
            CTL_Code: nozzle.CTL_Code,
            Tank_Code: nozzle.Tank_Code,
            Dispenser_Code: nozzle.Dispenser_Code,
            Nozzle_Code: nozzle.Code,
            FuelGrade_Code: nozzle.FuelGrade_Code,
            label: `${nozzle.Tank_Name} - ${nozzle.Dispenser_Name} - ${nozzle.Name}`,
          };
        });

        // setNozzleOptions เป็นข้อมูลแบบแยกตาม branch
        setNozzleOptions(groupedByBranch);

      } catch (err) {
        console.error("Unable to retrieve Nozzle data", err);
      }
    };

    fetchNozzleOptions();
  }, []);

  const mapUserData = (item) => {
    const price = parseFloat(item.Price) || 1;
    let volume = '';
    let amount = '';

    if (item.OperationMode === 'Volume') {
      volume = item.Dose || '';
      amount = item.Dose ? (parseFloat(item.Dose) * price).toFixed(2) : '';
    } else if (item.OperationMode === 'Amount') {
      amount = item.Dose || '';
      volume = item.Dose ? (parseFloat(item.Dose) / price).toFixed(2) : '';
    }

    return {
      ...item,
      Volume: volume,
      Amount: amount,
      StatusNew_Time: item.StatusNew_Time || item.RefuelTime || '',
    };
  };

  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/JobFueling/Manual/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.id !== userToDelete);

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
        console.error("Error deleting manual:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          t("An unexpected error occurred"));
      }
    }
  };
  // เวลาเปลี่ยน Volume → คำนวณ Amount
  const handleVolumeChange = (val) => {
    setVolume(val);
    setDose(val); // เก็บค่าไว้เผื่อส่งกลับ API
    if (price && !isNaN(val)) {
      setAmount((parseFloat(val) * parseFloat(price)).toFixed(2));
    } else {
      setAmount('');
    }
  };

  // เวลาเปลี่ยน Amount → คำนวณ Volume
  const handleAmountChange = (val) => {
    setAmount(val);
    setDose(val); // เก็บค่าไว้เผื่อส่งกลับ API
    if (price && !isNaN(val)) {
      setVolume((parseFloat(val) / parseFloat(price)).toFixed(2));
    } else {
      setVolume('');
    }
  };
  // useEffect(() => {
  //   if (mode === 'Volume' && price && volume && !isNaN(price) && !isNaN(volume)) {
  //     setAmount((parseFloat(price) * parseFloat(volume)).toFixed(2));
  //   } else if (mode === 'Amount' && price && amount && !isNaN(price) && !isNaN(amount)) {
  //     setVolume((parseFloat(amount) / parseFloat(price)).toFixed(2));
  //   }
  // }, [price, volume, amount, mode]);

  const handleEdit = async () => {
    if (selectedBranch !== 'ExternalBranch' && !selectedNozzle) {
      alert(t('Please select a nozzle.'));
      return;
    }
    if (!selectedDate) {
      alert(t('Please select a fuel date.'));
      return;
    }
    if (!selectedEmployee) {
      alert(t('Please select an employee.'));
      return;
    }
    if (!selectedTruck) {
      alert(t('Please select a truck.'));
      return;
    }
    if (!price) {
      alert(t('Please enter the price.'));
      return;
    }
    // if (miles != '' && isNaN(miles)) {
    //   alert('Please enter Price as a number.');
    //   return;
    // }
    if (isNaN(miles) && miles != '') {
      alert(t('Please enter Mileage as a number.'));
      return;
    }
    // if (Number(miles) < selectedTruck?.last_miles && miles != '') {
    //   alert('Mileage entered must be greater than the last mileage.');
    //   return;
    // }
    if (price != '' && isNaN(price)) {
      alert(t('Please enter Price as a number.'));
      return;
    }
    if (!mode) {
      alert(t('Please select a fueling mode.'));
      return;
    }
    if (mode === 'Volume' && !volume) {
      alert(t('Please enter the volume.'));
      return;
    }
    if (volume != '' && isNaN(volume)) {
      alert(t('Please enter Volume as a number.'));
      return;
    }
    if (mode === 'Amount' && !amount) {
      alert(t('Please enter the amount.'));
      return;
    }
    if (amount != '' && isNaN(amount)) {
      alert(t('Please enter Amount as a number.'));
      return;
    }
    const formatDateForApi = (date) => {
      if (!date) return null;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hour = String(date.getHours()).padStart(2, '0');
      const min = String(date.getMinutes()).padStart(2, '0');
      const sec = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
    };

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/JobFueling/Manual/${userToEdit.id}`,
        {
          id: manualId,
          Branch_Code: selectedBranch,
          Emp_Code: selectedEmployee?.value,
          Truck_Code: selectedTruck?.value,
          Route_Code: selectedRoute?.value,
          Dep_Code: selectedEmployee?.department_code,
          RefuelTime: new Date(selectedDate).toISOString(),
          // StatusNew_Time: formatDateForApi(selectedDate),
          OperationMode: mode,
          Dose: parseInt(dose) || 0,
          MilesBefore: miles,
          Price: price,
          Description: description,
          CTL_Code: selectedNozzle?.CTL_Code,
          Tank_Code: selectedNozzle?.Tank_Code,
          Dispenser_Code: selectedNozzle?.Dispenser_Code,
          Nozzle_Code: selectedNozzle?.Nozzle_Code,
        },
        {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          withCredentials: true
        }
      );

      const updatedItem = response.data?.data;

      const updatedUsers = usersData.map(user =>
        user.id === userToEdit.id
          ? mapUserData({
            ...user,
            id: updatedItem.id,
            Branch_Code: updatedItem.Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem.Branch_Code)?.label || '',
            Emp_Code: updatedItem.Emp_Code,
            Emp_Name: employeeOptions.find(emp => emp.value === updatedItem.Emp_Code)?.label || '',
            Truck_Code: updatedItem.Truck_Code,
            Truck_Name: truckOptions.find(truck => truck.value === updatedItem.Truck_Code)?.label || '',
            TruckType_Name: updatedItem.TruckType || selectedTruck?.type_name || '',

            Route_Code: updatedItem.Detail?.[0]?.Route_Code || updatedItem.Route_Code || '',
            Route_Name: updatedItem.Detail?.[0]?.Route_Name || updatedItem.Route_Name || '',
            RefuelTime: updatedItem.StatusNew_Time,
            StatusNew_Time: updatedItem.StatusNew_Time,
            Dep_Code: updatedItem.Dep_Code,
            Dep_Name: selectedEmployee?.department_name || '',
            OperationMode: updatedItem.OperationMode,
            Price: updatedItem.Price,
            Dose: updatedItem.Dose,
            MilesBefore: updatedItem.MilesBefore,
            Description: updatedItem.Description,
            Nozzle_Code: updatedItem.Nozzle_Code,
            CTL_Code: updatedItem.CTL_Code,
            Tank_Code: updatedItem.Tank_Code,
            Dispenser_Code: updatedItem.Dispenser_Code,
            Nozzle_Label: selectedNozzle?.label || '',
          })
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
      console.error("Error updating manual:", error);
      alert(t("An error occurred while updating the information"));
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPT_JobFueling_Manual || '----';

    if (permission.includes('E')) {
      const parseApiDateTime = (str) => str ? new Date(str.replace(' ', 'T')) : null;

      setUserToEdit(targetUser);
      setManualId(targetUser.id);
      setSelectedDate(targetUser.StatusNew_Time ? parseApiDateTime(targetUser.StatusNew_Time) : null);

      // ตั้งค่า Branch โดยใช้ targetUser.Branch_Code
      setSelectedBranch(targetUser.Branch_Code);

      setSelectedEmployee(employeeOptions.find(e => e.value === targetUser.Emp_Code));
      setSelectedTruck(truckOptions.find(r => r.value === targetUser.Truck_Code));
      setSelectedRoute(routeOptions.find(r => r.value === targetUser.Route_Code));

      // แก้ไขการค้นหา Nozzle
      const nozzleKey = Object.keys(nozzleOptions[targetUser.Branch_Code] || {}).find(
        key => nozzleOptions[targetUser.Branch_Code][key].Nozzle_Code === targetUser.Nozzle_Code
      );

      if (nozzleKey) {
        setSelectedNozzle(nozzleOptions[targetUser.Branch_Code][nozzleKey]);
        setSelectedNozzleKey(nozzleKey);
      } else {
        setSelectedNozzle(null);
        setSelectedNozzleKey('');
      }

      setMiles(targetUser.MilesBefore);
      setDescription(targetUser.Description);
      setPrice(targetUser.Price);
      setMode(targetUser.OperationMode || '');
      setDose(targetUser.Dose); // ตั้งค่า dose เพื่อให้ useEffect คำนวณ volume/amount
      setVolume(targetUser.Volume); // ดึงค่า Volume จากข้อมูลแถวที่เลือก
      setAmount(targetUser.Amount); // ดึงค่า Amount จากข้อมูลแถวที่เลือก
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPT_JobFueling_Manual?.includes('D')) {
      setUserToDelete(id);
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
      {/* แสดง CODE ที่ถูกเลือก */}{/*}
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'id', label: 'id', _style: { width: '80px' } },
          { key: 'StatusNew_Time', label: t('DATE'), _style: { width: '180px' } },
          { key: 'Branch_Name', label: t('STATION'), _style: { width: 'auto' } },
          { key: 'Description', label: t('DESCRIPTION'), _style: { width: '160px' } },
          { key: 'Emp_Name', label: t('EMPLOYEE'), _style: { width: 'auto' } },
          { key: 'Dep_Name', label: t('DEPARTMENT'), _style: { width: '150px' } },
          { key: 'Truck_Name', label: t('TRUCK'), _style: { width: '110px' } },
          { key: 'TruckType_Name', label: t('TYPE'), _style: { width: '130px' } },
          { key: 'MilesBefore', label: t('MILES (KM)'), _style: { width: '90px' } },
          { key: 'Route_Name', label: t('ROUTE'), _style: { width: '160px' } },
          { key: 'Price', label: t('PRICE (BAHT/L)'), _style: { width: '110px' } },
          { key: 'Volume', label: t('VOLUME (L)'), _style: { width: '130px' } },
          { key: 'Amount', label: t('AMOUNT (BAHT)'), _style: { width: '110px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px' }, filter: false, sorter: false },
        ]}
        itemsPerPage={itemsPerPage}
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
          id: (item) => <td>{item.id && item.id.includes('ExternalBranch_')
            ? item.id.replace('_', '\n').split('\n').map((line, index) => (
              <div key={index}>{line}</div>
            ))
            : item.id}</td>,
          // StatusNew_Time: (item) => <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>{item.StatusNew_Time
          //   ? item.StatusNew_Time.replace(' ', '\n').split('\n').map((line, index) => (
          //     <div key={index}>{line}</div>
          //   ))
          //   : item.id}</td>,
          StatusNew_Time: (item) => (
            <td>{item.StatusNew_Time ? item.StatusNew_Time : ''}</td>
          ),
          MilesBefore: (item) => <td>{formatNumber(item.MilesBefore, true)}</td>,
          Price: (item) => <td>{formatNumber(item.Price)}</td>,
          Volume: (item) => <td>{formatNumber(item.Volume)}</td>,
          Amount: (item) => <td>{formatNumber(item.Amount)}</td>,
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.id)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal} size="lg">
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT FUELING MANUAL')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }} disabled>
                <option value="" disabled={true}>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
              {/* {branch === 'สาขาภายนอก โปรดระบุ' &&
                <span style={{ display: 'flex', alignItems: 'center', marginBottom: '0' }}>
                  <CFormLabel style={{ width: '147px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
                  <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="กรอกสาขาที่ไปเติมน้ำมัน" />
                </span>}
              {branch !== 'สาขาภายนอก โปรดระบุ' &&
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0' }}>
                  <CFormLabel style={{ width: '147px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>TANK SELECT :</CFormLabel>
                  <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '290px' }}>
                    <option value="" disabled>Select Tank</option>
                    <option value="Tank01 - Dispenser01 - Nozzle#1">Tank01 - Dispenser01 - Nozzle#1</option>
                    <option value="Tank01 - Dispenser01 - Nozzle#2">Tank01 - Dispenser01 - Nozzle#2</option>
                    <option value="Tank01 - Dispenser02 - Nozzle#1">Tank01 - Dispenser02 - Nozzle#1</option>
                  </CFormSelect>
                </div>} */}


              {/* {branch === 'External branch' &&
                <span style={{ display: 'flex', alignItems: 'center', marginBottom: '0' }}>
                  <CFormLabel style={{ width: '147px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>
                    DESCRIPTION :
                  </CFormLabel>
                  <CFormTextarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ width: '200px' }}
                    placeholder="Enter the branch where fuel was filled"
                  />
                </span>
              }

              {branch !== 'External branch' &&
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0' }}>
                  <CFormLabel style={{ width: '147px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>
                    TANK SELECT :
                  </CFormLabel>
                  <CFormSelect
                    value={tank}
                    onChange={(e) => setTank(e.target.value)}
                    style={{ width: '290px' }}
                  >
                    <option value="" disabled>Select Tank</option>
                    <option value="Tank01 - Dispenser01 - Nozzle#1">Tank01 - Dispenser01 - Nozzle#1</option>
                    <option value="Tank01 - Dispenser01 - Nozzle#2">Tank01 - Dispenser01 - Nozzle#2</option>
                    <option value="Tank01 - Dispenser02 - Nozzle#1">Tank01 - Dispenser02 - Nozzle#1</option>
                  </CFormSelect>
                </div>
              } */}

              {selectedBranch === 'ExternalBranch' ? (
                // ถ้าเป็น External Branch → แสดง Description
                <span style={{ display: 'flex', alignItems: 'center', marginBottom: '0' }}>
                  <CFormLabel
                    style={{
                      width: '147px',
                      marginBottom: '0',
                      textAlign: 'right',
                      marginRight: '10px',
                      fontWeight: '500'
                    }}
                  >
                    DESCRIPTION :
                  </CFormLabel>
                  <CFormTextarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ width: '200px' }}
                    placeholder={t("Enter the branch where fuel was filled")}
                  />
                </span>
              ) : (
                // ถ้าเป็นสาขาปกติ → ใช้ Nozzle จาก API
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0' }}>
                  <CFormLabel
                    style={{
                      width: '147px',
                      marginBottom: '0',
                      textAlign: 'right',
                      marginRight: '10px',
                      fontWeight: '500'
                    }}
                  >
                    {t('NOZZLE SELECT :')}
                  </CFormLabel>

                  <CFormSelect
                    value={selectedNozzleKey || ''}
                    onChange={(e) => {
                      const selected = nozzleOptions[selectedBranch]?.[e.target.value];
                      setSelectedNozzle(selected);
                      setSelectedNozzleKey(e.target.value);
                    }}
                    style={{ width: '290px' }}
                    disabled={selectedBranch === 'ALL'}
                  >
                    <option value="" disabled>{t('Select Nozzle')}</option>
                    {Object.entries(nozzleOptions[selectedBranch] || {}).map(([key, nozzle]) => (
                      <option key={key} value={key}>
                        {nozzle.label}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              )}

            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '100px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('FUEL DATE :')}</CFormLabel>
              <CDatePicker
                date={selectedDate}
                onDateChange={(date) => setSelectedDate(date)}
                locale="th-TH"
                portal={false}
                timepicker={true}
                inputDateParse={(date) => parse(date, 'yyyy-MM-dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('EMPLOYEE :')}</CFormLabel>
              <div style={{ width: "200px" }}>
                <CMultiSelect
                  options={
                    employeeOptions.map(option => {
                      return ({
                        ...option,
                        selected: (option.value && option.value === selectedEmployee?.value || ""),
                      })
                    })
                  }
                  value={selectedEmployee ? [selectedEmployee] : []}
                  onChange={(selectedOptions) => {
                    const selected = selectedOptions[0] || null
                    setSelectedEmployee(selected)
                    console.log("selected", selected.truck_code)
                    if (selected?.truck_code) {
                      const matchedTruck = truckOptions.find(truck => truck.value === selected.truck_code)
                      setSelectedTruck(matchedTruck || null)
                      console.log("matchedTruck", matchedTruck)
                    }
                  }}
                  multiple={false} className="employee-select"
                  optionsStyle="text"
                  optionsMaxHeight={200}
                  selectionType="text"
                  search={true}
                  style={{ color: 'black' }} />
              </div>
              <CFormLabel style={{ width: '133px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DEPARTMENT :')}</CFormLabel>
              <CFormInput value={selectedEmployee?.department_name || ''} style={{ width: '200px' }} disabled={true} placeholder={t("Department name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TRUCK :')}</CFormLabel>
              <div style={{ width: "200px" }}>
                <CMultiSelect
                  options={
                    truckOptions.map(option => {
                      return ({
                        ...option,
                        selected: (option.value && option.value === selectedTruck?.value || ""),
                      })
                    })
                  }
                  value={selectedTruck ? [selectedTruck] : []}
                  onChange={(selectedOptions) => setSelectedTruck(selectedOptions[0] || null)}
                  multiple={false}
                  className="truck-select"
                  optionsStyle="text"
                  optionsMaxHeight={200}
                  selectionType="text"
                  search={true}
                  style={{ color: 'black' }} />
              </div>
              <CFormLabel style={{ width: '92px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TYPE :')}</CFormLabel>
              <CFormInput value={selectedTruck?.type_name || ''} style={{ width: '262px' }} disabled placeholder={t("Truck type")} />
            </div>


            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('MILEAGE :')}</CFormLabel>
              <div style={{ display: 'flex', flexDirection: 'column', marginTop: '18px' }}>
                <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '190px' }} placeholder={t("Enter vehicle mileage")} />
                <span style={{ fontSize: '12px', color: 'gray', marginTop: '4px' }}>
                  {t('Last mileage:')} {selectedTruck?.last_miles ?? 0} {t('km')}
                </span>
              </div>
              {/* <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '190px' }} placeholder="Enter vehicle mileage" /> */}
              <CFormLabel style={{ width: '30px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('KM')}</CFormLabel>
              <CFormLabel style={{ width: '90px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('ROUTE :')}</CFormLabel>
              <CFormSelect value={selectedRoute?.value || ''} onChange={(e) => { const selected = routeOptions.find(r => r.value === e.target.value); setSelectedRoute(selected) }} style={{ width: '250px' }}>
                <option value="" disabled={true}>{t('Select Route')}</option>
                {routeOptions.map((route) => (
                  <option key={route.value} value={route.value}>
                    {route.label}
                  </option>
                ))}
              </CFormSelect>

            </div>


            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PRICE :')}</CFormLabel>
              <CFormInput type="text" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '150px' }} placeholder={t("Fuel price per liter")} disabled={selectedBranch !== 'ExternalBranch'} />
              <CFormLabel style={{ width: '70px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BAHT/L')} </CFormLabel>
              <CFormLabel style={{ width: '84px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('MODE :')}</CFormLabel>
              <CFormSelect value={mode} onChange={(e) => setMode(e.target.value)} style={{ width: '258px' }}>
                <option value="" disabled>{t('Select Mode')}</option>
                <option value="Volume">{t('Volume')}</option>
                <option value="Amount">{t('Amount')}</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('VOLUME :')}</CFormLabel>
              {/* <CFormInput type="text" value={mode === 'Amount' ? formatNumber(volume) : volume} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px' }} placeholder="Enter refueled volume" disabled={mode === 'Amount'} /> */}
              <CFormInput
                type="text"
                value={volume}
                style={{ width: '200px' }}
                //onChange={(e) => setVolume(e.target.value)}
                onChange={(e) => handleVolumeChange(e.target.value)}
                placeholder={t("Enter refueled volume")}
                disabled={mode === 'Amount'}
              />
              <CFormLabel style={{ width: '25px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('L')}</CFormLabel>
              <CFormLabel style={{ width: '103px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('AMOUNT :')}</CFormLabel>
              {/* <CFormInput type="text" value={mode === 'Volume' ? formatNumber(amount) : amount} onChange={(e) => setAmount(e.target.value)} style={{ width: '180px' }} placeholder="Total refueling cost" disabled={mode === 'Volume'} /> */}
              <CFormInput
                type="text"
                value={amount}
                style={{ width: '180px' }}
                //onChange={(e) => setAmount(e.target.value)}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder={t("Total refueling cost")}
                disabled={mode === 'Volume'}
              />
              <CFormLabel style={{ width: '55px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BAHT')}</CFormLabel>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE FUELING MANUAL')}</CModalTitle>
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
