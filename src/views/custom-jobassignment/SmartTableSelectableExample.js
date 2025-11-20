import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea, CDateRangePicker, CDatePicker, CMultiSelect, CTimePicker } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { format, parse } from 'date-fns'
import { th } from 'date-fns/locale'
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
  const [jobId, setJobId] = useState('');
  const [routeOptions, setRouteOptions] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [nozzleOptions, setNozzleOptions] = useState([]);
  const [selectedNozzle, setSelectedNozzle] = useState(null);
  const [selectedNozzleKey, setSelectedNozzleKey] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [notSpecific, setNotSpecific] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dose, setDose] = useState('');
  const [description, setDescription] = useState('')
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [miles, setMiles] = useState('');
  const [mode, setMode] = useState('');


  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };
  /*
    const branchList = [
      "ทุกสาขา",
      "สาขาปตท.สุขุมวิท",
      "สาขาบางจาก เพลินจิต",
      "สาขาเชลล์ สีลม",
      "สาขาเอสโซ่ พระราม9",
      "สาขาคาลเท็กซ์ เจริญกรุง",
    ]
  
    branchList.sort((a, b) => 
      { if (a ==="ทุกสาขา") return -1; 
        if (b ==="ทุกสาขา") return 1;
        return a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })
      }); // เรียงลำดับตามตัวอักษร
  
    const check = (e, code) => { //สามารถเปลี่ยนไปมาได้ว่าจะเลือกจาก index(id) หรือ CODE
  
      setSelected(prevSelected => e.target.checked
        ? [...prevSelected, code]
        : prevSelected.filter(itemCode => itemCode !== code)
      );
    };
  */
  const ApiBranch = useSelector((state) => state.ApiBranch)
  const checkMilesByBranch = useSelector((state) => state.checkMilesByBranch)
  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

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
          truck_code: emp.Truck_Code || null,   // เพิ่ม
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
          distance: route.Distance
        }));

        setRouteOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Route data", err);
      }
    };

    fetchRouteOptions();

  }, []);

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

  const autoSelectIfSingle = () => {
    // Branch
    if (branchOptions.length === 1) {
      setSelectedBranch(branchOptions[0])
      handleBranchChange(branchOptions[0])
    } else if (branchOptions.length === 0) {
      const all = { label: 'ALL', value: 'ALL' }
      setSelectedBranch(all)
      handleBranchChange(all)
    }

    // Employee
    if (employeeOptions.length === 1) {
      setSelectedEmployee(employeeOptions[0])
      if (employeeOptions[0].truck_code) {
        const truck = truckOptions.find(t => t.value === employeeOptions[0].truck_code)
        if (truck) setSelectedTruck(truck)
      }
    }

    // Truck
    if (truckOptions.length === 1) setSelectedTruck(truckOptions[0])

    // Route
    if (routeOptions.length === 1) setSelectedRoute(routeOptions[0])

    // Nozzle
    const branchKeys = Object.keys(nozzleOptions)
    if (branchKeys.length === 1) {
      const firstBranch = branchKeys[0]
      const nozzleKeys = Object.keys(nozzleOptions[firstBranch])
      if (nozzleKeys.length === 1) {
        const onlyNozzle = nozzleOptions[firstBranch][nozzleKeys[0]]
        setSelectedNozzle(onlyNozzle)
        setSelectedNozzleKey(nozzleKeys[0])
      }
    }
  }

  // useEffect(() => {
  //   // เมื่อ options ทั้งหมดโหลดครบแล้ว (หรือ branch เปลี่ยน)
  //   if (visible) {
  //     autoSelectIfSingle();
  //   }
  // }, [visible, branchOptions, employeeOptions, truckOptions, routeOptions, nozzleOptions]);


  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/JobAssignment/${userToDelete}`,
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
        console.error("Error deleting jobassignment:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          t("An unexpected error occurred"));
      }
    }
  };
  const formatDateTime = (date) => {

    if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
  };
  const formatDate = (date) => {
    if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
    const day = String(date.getDate()).padStart(2, '0');


    return `${year}/${month}/${day}`;
  };
  const handleEdit = async () => {
    const currentCheckMiles = checkMilesByBranch[selectedBranch] ?? 0;

    if (!selectedBranch) {
      alert(t('Please select a branch.'));
      return;
    }
    if (!selectedDate) {
      alert(t('Please select a work date.'));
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
    if (!selectedRoute) {
      alert(t('Please select a route.'));
      return;
    }
    if (!dateStart) {
      alert(t('Please select a fueling start date.'));
      return;
    }
    if (!dateEnd) {
      alert(t('Please select a fueling end date.'));
      return;
    }
    if (!mode) {
      alert(t('Please select a fueling mode.'));
      return;
    }
    if (!dose && mode !== "FullTank") {
      alert(t('Please enter the dose.'));
      return;
    }
    if (mode !== "FullTank" && dose !== '' && isNaN(dose)) {
      alert(t('Please enter Dose as a number.'));
      return;
    }
    if ((currentCheckMiles === 1 || currentCheckMiles === 3) && !miles) {
      alert(t('Please enter Mileage.'));
      return;
    }

    if (miles && isNaN(miles)) {
      alert(t('Please enter Mileage as a number.'));
      return;
    }
    if (miles && Number(miles) < selectedTruck?.last_miles) {
      alert(t('Mileage entered must be greater than the last mileage.'));
      return;
    }

    const formatDateForApi = (date) => {
      if (!date) return null;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      // const hour = String(date.getHours()).padStart(2, '0');
      // const min = String(date.getMinutes()).padStart(2, '0');
      // const sec = String(date.getSeconds()).padStart(2, '0');
      // return `${year}-${month}-${day} ${hour}:${min}:${sec}`;
      return `${year}-${month}-${day}`;
    };
    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/JobAssignment/${userToEdit.id}`,
        {
          id: jobId,
          Branch_Code: selectedBranch,
          Emp_Code: selectedEmployee?.value,
          Truck_Code: selectedTruck?.value,
          Route_Code: selectedRoute?.value,
          Dept_Code: selectedEmployee?.department_code,
          Distance: selectedRoute?.distance,
          WorkDate: formatDateForApi(selectedDate),
          // FuelTimeFrom: formatDateForApi(dateStart),
          // FuelTimeTo: formatDateForApi(dateEnd),
          FuelTimeFrom: new Date(dateStart).toISOString(),
          FuelTimeTo: new Date(dateEnd).toISOString(),
          OperationMode: mode,
          Dose: dose,
          MilesBefore: miles,
          Description: description,
          CTL_Code: selectedNozzle?.CTL_Code,
          Tank_Code: selectedNozzle?.Tank_Code,
          Dispenser_Code: selectedNozzle?.Dispenser_Code,
          Nozzle_Code: selectedNozzle?.Nozzle_Code,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );
      console.log(userToEdit);
      console.log("Raw WorkDate from API:", response.data.data.WorkDate);


      const updatedItem = response.data?.data;

      const updatedUsers = usersData.map(user =>
        user.id === userToEdit.id
          ? {
            ...user,
            id: updatedItem.id,
            Branch_Code: updatedItem.Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem.Branch_Code)?.label || '',
            Emp_Code: updatedItem.Emp_Code,
            Emp_Name: employeeOptions.find(emp => emp.value === updatedItem.Emp_Code)?.label || '',
            Truck_Code: updatedItem.Truck_Code,
            Truck_Name: truckOptions.find(truck => truck.value === updatedItem.Truck_Code)?.label || '',
            TruckType_Name: updatedItem.TruckType || selectedTruck?.type_name || '',
            Route_Code: updatedItem.Route_Code,
            Route_Name: routeOptions.find(route => route.value === updatedItem.Route_Code)?.label || '',
            WorkDate: updatedItem.WorkDate,
            Dept_Code: updatedItem.Dept_Code,
            Dept_Name: selectedEmployee?.department_name || '',
            Distance: updatedItem.Distance,
            FuelTimeFrom: updatedItem.FuelTimeFrom,
            FuelTimeTo: updatedItem.FuelTimeTo,
            OperationMode: updatedItem.OperationMode,
            Dose: updatedItem.Dose,
            MilesBefore: updatedItem.MilesBefore,
            Description: updatedItem.Description,
            Nozzle_Code: updatedItem.Nozzle_Code,
            CTL_Code: updatedItem.CTL_Code,
            Tank_Code: updatedItem.Tank_Code,
            Dispenser_Code: updatedItem.Dispenser_Code,
            Nozzle_Label: selectedNozzle?.label || '',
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
      console.error("Error updating jobassignment:", error);
      console.log("userToEdit", userToEdit);
      alert(t("An error occurred while updating the information"));
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPT_JobAssignment || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      const parseApiDateTime = (str) => {
        if (!str) return null;
        // แปลง 'yyyy-MM-dd HH:mm:ss' เป็น 'yyyy-MM-ddTHH:mm:ss' เพื่อ new Date ได้ถูกต้อง
        return new Date(str.replace(' ', 'T'));
      };
      setJobId(targetUser.id);
      setSelectedBranch(targetUser.Branch_Code || '');
      setSelectedDate(targetUser.WorkDate ? parseApiDateTime(targetUser.WorkDate) : null);
      setDateStart(targetUser.FuelTimeFrom ? parseApiDateTime(targetUser.FuelTimeFrom) : null);
      setDateEnd(targetUser.FuelTimeTo ? parseApiDateTime(targetUser.FuelTimeTo) : null);
      setDose(targetUser.Dose);
      setDescription(targetUser.Description);
      setMode(targetUser.OperationMode || '');
      setMiles(targetUser.MilesBefore);
      setSelectedEmployee(employeeOptions.find(e => e.value === targetUser.Emp_Code));
      setSelectedTruck(truckOptions.find(r => r.value === targetUser.Truck_Code));
      setSelectedRoute(routeOptions.find(r => r.value === targetUser.Route_Code));
      // setSelectedNozzle(Object.values(nozzleOptions[targetUser.Branch_Code] || {}).find(r => r.Nozzle_Code === targetUser.Nozzle_Code));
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
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
    console.log("targetUser:", targetUser.WorkDate);
    //console.log("targetUserDate:", targetUser.WorkDate ? parseApiDateTime(targetUser.WorkDate) : null);
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPT_JobAssignment?.includes('D')) {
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

  const handleNotSpecificChange = (e) => {
    const checked = e.target.checked;
    setNotSpecific(checked);

    if (checked) {
      const thisYear = new Date().getFullYear();
      setDateStart(new Date(`${thisYear}-01-01T00:00:00`));
      setDateEnd(new Date(`2999-01-01T00:00:00`));
    }
  };
  // Use useEffect to avoid unnecessary re-renders and update the notSpecific flag
  useEffect(() => {
    const thisYear = new Date().getFullYear();
    const parsedStart = dateStart ? new Date(dateStart) : null;
    const parsedEnd = dateEnd ? new Date(dateEnd) : null;
    const isNonSpecific =
      parsedStart?.getFullYear?.() === thisYear &&
      parsedStart?.getMonth?.() === 0 &&
      parsedStart?.getDate?.() === 1 &&
      parsedEnd?.getFullYear?.() === 2999 &&
      parsedEnd?.getMonth?.() === 0 &&
      parsedEnd?.getDate?.() === 1;

    setNotSpecific(isNonSpecific);
  }, [dateStart, dateEnd]); // This effect runs when dateStart or dateEnd changes

  return (
    <CCardBody>
      {/* แสดง CODE ที่ถูกเลือก */}
      {/*<div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'id', label: 'id', _style: { width: '80px' } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'WorkDate', label: t('WORKDATE'), _style: { width: '130px' } },
          { key: 'Emp_Name', label: t('EMPLOYEE'), _style: { width: '160px' } },
          { key: 'Truck_Name', label: t('TRUCK_NUM'), _style: { width: '140px' } },
          { key: 'Route_Name', label: t('ROUTE'), _style: { width: '175px' } },
          { key: 'Description', label: t('DESCRIPTION'), _style: { width: 'auto', minWidth: '130px' } },
          { key: 'OperationMode', label: t('MODE'), _style: { width: '90px' } },
          { key: 'Dose', label: t('DOSE'), _style: { width: '110px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px', flexShrink: 0 }, sorter: false, }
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
            <td></td>
          ),
          OperationMode: (item) => <td>{t(item.OperationMode)}</td>,
          Dose: (item) => <td>{item.OperationMode === "FullTank" ? "FullTank" : formatNumber(item.Dose)}</td>,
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


      <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT JOB')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch || ''} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '100px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('WORKDATE :')}</CFormLabel>
              <CDatePicker
                date={selectedDate}
                onDateChange={(date) => setSelectedDate(date)}
                locale="th-TH"
                portal={false}
                inputDateParse={(date) => parse(date, 'yyyy-MM-dd', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd')}
                placeholder={t("Select work date")}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>{t('EMPLOYEE :')}</CFormLabel>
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
              <CFormLabel style={{ width: '137px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DEPARTMENT :')}</CFormLabel>
              <CFormInput value={selectedEmployee?.department_name || ''} style={{ width: '230px', marginRight: '-20px' }} disabled={true} placeholder={t("Department name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('TRUCK_NUM :')}</CFormLabel>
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
              <CFormLabel style={{ width: '110px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('TRUCK_TYPE :')}</CFormLabel>
              <CFormInput value={selectedTruck?.type_name || ''} style={{ width: '238px', marginRight: '-20px' }} disabled placeholder={t("Truck type")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('ROUTE :')}</CFormLabel>
              <CFormSelect value={selectedRoute?.value || ''} onChange={(e) => { const selected = routeOptions.find(r => r.value === e.target.value); setSelectedRoute(selected) }} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Route')}</option>
                {routeOptions.map((route) => (
                  <option key={route.value} value={route.value}>
                    {route.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '90px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '20px', fontWeight: '500' }}>{t('DISTANCE :')}</CFormLabel>
              <CFormInput value={formatNumber(selectedRoute?.distance) || '0'} style={{ width: '218px', marginRight: '-20px' }} disabled placeholder={t("Distance")} />
              <CFormLabel style={{ width: '0px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('KM')}</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('DATE RANGE :')}</CFormLabel>
              <CDateRangePicker
                startDate={dateStart}
                endDate={dateEnd}
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                locale='th-TH'
                inputDateParse={(date) => parse(date, 'yyyy-MM-dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                disabled={notSpecific}
              />
              <CFormCheck id="notSpecific"
                checked={notSpecific}
                onChange={handleNotSpecificChange}
                style={{ marginLeft: '20px', fontWeight: '500' }}>
              </CFormCheck>
              <CFormLabel style={{ width: '90px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '350px' }}>{t('not specific')}</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>
                {t('NOZZLE :')}
              </CFormLabel>

              <CFormSelect
                value={selectedNozzleKey || ''}
                onChange={(e) => {
                  const selected = nozzleOptions[selectedBranch]?.[e.target.value];
                  setSelectedNozzle(selected);
                  setSelectedNozzleKey(e.target.value);
                }}
                style={{ width: '452px', marginRight: '-20px' }}
                disabled={selectedBranch === 'ALL'}
              >
                {/* <option value="" disabled>Select Nozzle</option> */}

                {Object.entries(nozzleOptions[selectedBranch] || {}).map(([key, nozzle]) => (
                  <option key={key} value={key}>
                    {nozzle.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('MODE :')}</CFormLabel>
              <CFormSelect value={mode || ''} onChange={(e) => setMode(e.target.value)} style={{ width: '200px', marginRight: '-20px' }} >
                <option value="" disabled>{t('Select Mode')}</option>
                <option value="Volume">{t('Volume')}</option>
                <option value="Amount">{t('Amount')}</option>
                <option value="FullTank">{t('FullTank')}</option>

              </CFormSelect>
              <CFormLabel style={{ width: '55px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('DOSE :')}</CFormLabel>
              <CFormInput type="text" value={mode === 'FullTank' ? '' : dose || ''} onChange={(e) => setDose(e.target.value)} style={{ width: '230px', marginRight: '-40px' }} placeholder={t("Enter amount")} disabled={mode === 'FullTank'} />
              {mode === 'Volume' && (
                <CFormLabel style={{ width: '20px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('L')}</CFormLabel>)}
              {mode === 'Amount' && (
                <CFormLabel style={{ width: '50px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('BAHT')}</CFormLabel>)}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500' }}>{t('MILEAGE (KM) :')}</CFormLabel>
              <div style={{ display: 'flex', flexDirection: 'column', marginTop: '18px' }}>
                <CFormInput type="text" value={miles ?? 0} onChange={(e) => setMiles(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder={t("Enter mileage")} />
                <span style={{ fontSize: '12px', color: 'gray', marginTop: '4px' }}>
                  {t('Last mileage:')} {selectedTruck?.last_miles ?? 0} {t('km')}
                </span>
              </div>
              <CFormLabel style={{ width: '173px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DESCRIPTION :')}</CFormLabel>
              <CFormTextarea value={description || ''} onChange={(e) => setDescription(e.target.value)} style={{ width: '233px' }} placeholder={t("Enter notes")} />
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE JOB')}</CModalTitle>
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
