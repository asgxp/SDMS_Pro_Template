import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDateRangePicker, CDatePicker,
  CFormCheck, CToast, CToastBody, CToaster, CToastHeader, CMultiSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilBriefcase } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { format, parse } from 'date-fns'
import { th } from 'date-fns/locale'
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [jobId, setJobId] = useState('');
  const [routeOptions, setRouteOptions] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  //const [distance, setDistance] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  //const [tank, setTank] = useState('');
  //const [dispenser, setDispenser] = useState('');
  //const [nozzle, setNozzle] = useState('');
  const [nozzleOptions, setNozzleOptions] = useState([]);
  const [selectedNozzle, setSelectedNozzle] = useState(null);
  const [selectedNozzleKey, setSelectedNozzleKey] = useState('');
  //const [ctl, setCtl] = useState('');
  //const [name, setName] =useState('');
  //const [fuel, setFuel] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [notSpecific, setNotSpecific] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dose, setDose] = useState('');
  const [description, setDescription] = useState('')
  //const [truckType, setTruckType] = useState('')
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  //const [departmentOptions, setDepartmentOptions] = useState('');
  //const [selectedDepartment, setSelectedDepartment] = useState('');
  //const [department, setDepartment] = useState('');
  const [miles, setMiles] = useState('');
  const [mode, setMode] = useState('');
  const [users, setUsers] = useState([]);
  const [toast, addToast] = useState();
  const toaster = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  /*const nozzleData = tankOptions[selectedBranch]?.[selectedNozzle];
  const price = parseFloat(nozzleData?.Price) || 0;*/
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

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

  useEffect(() => {
    // เมื่อ options ทั้งหมดโหลดครบแล้ว (หรือ branch เปลี่ยน)
    if (visible) {
      autoSelectIfSingle();
    }
  }, [visible, branchOptions, employeeOptions, truckOptions, routeOptions, nozzleOptions]);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/JobAssignment/page?JobStatus=0',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
          },
          withCredentials: true
        };

        const response = await axiosInstance.request(config);
        const apiData = response.data?.data || [];
        console.log("API ฺBranch:", ApiBranch);
        console.log("CheckMiles:", checkMilesByBranch);
        console.log("API Data:", apiData);
        // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
        const formatted = apiData.map((item, index) => ({
          id: item.id,
          Branch_Code: item.Branch_Code || '',
          Branch_Name: item.Branch_Name || '',
          Emp_Code: item.Emp_Code || '',
          Emp_Name: item.Emp_Name || '',
          Truck_Code: item.Truck_Code || '',
          Truck_Name: item.Truck_Name || '',
          Route_Code: item.Route_Code || '',
          Route_Name: item.Route_Name || '',
          WorkDate: item.WorkDate || '',
          Dept_Code: item.Dept_Code || '',
          Dept_Name: item.Dept_Name || '',
          TruckType_Name: item.TruckType || '',
          Distance: item.Distance || '',
          FuelTimeFrom: item.FuelTimeFrom || '',
          FuelTimeTo: item.FuelTimeTo || '',
          OperationMode: item.OperationMode || '',
          Dose: item.Dose || '',
          MilesBefore: item.MilesBefore,
          Description: item.Description,
          Nozzle_Code: item.Nozzle_Code || '',
          CTL_Code: item.CTL_Code || '',
          Tank_Code: item.Tank_Code || '',
          Dispenser_Code: item.Dispenser_Code || '',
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
  */
  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userId) => {
    setUsers(prevUsers => {
      const filteredUsers = prevUsers.filter(user => user.id !== userId);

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
  useEffect(() => {
    const nozzleData = tankOptions[selectedBranch]?.[selectedNozzle];
    const price = parseFloat(nozzleData?.Price);
  
    if (mode === 'Volume' && !isNaN(price) && !isNaN(volume)) {
      setAmount((volume * price).toFixed(2));
    } else if (mode === 'Amount' && !isNaN(price) && !isNaN(amount)) {
      setVolume((amount / price).toFixed(2));
    }
  }, [volume, amount, selectedBranch, selectedNozzle, mode]);*/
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
    //const newCode = jobCode.trim() ? jobCode : getNextCode();
    console.log("checkMilesByBranch:", checkMilesByBranch);
    console.log("selectedBranch:", selectedBranch);

    const currentCheckMiles = checkMilesByBranch[selectedBranch] ?? 0;
    console.log("currentCheckMiles:", currentCheckMiles);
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


    // if (!selectedDate) {
    //   alert('กรุณาเลือกวันที่ทำงาน');
    //   return;
    // }
    // if (!dose && mode !== "FullTank") {
    //   alert('กรุณากรอก dose');
    //   return;
    // }
    // if (!dateStart) {
    //   alert('กรุณาเลือกวันเริ่มเติม');
    //   return;
    // }
    // if (!dateEnd) {
    //   alert('กรุณาเลือกวันสิ้นสุดการเติม');
    //   return;
    // }
    // if (!selectedBranch) {
    //   alert('กรุณาSelect Branch');
    //   return;
    // }
    // if (!selectedTruck) {
    //   alert('กรุณาเลือกรถ');
    //   return;
    // }
    // if (!selectedEmployee) {
    //   alert('กรุณาเลือกพนักงาน');
    //   return;
    // }
    // if (!mode) {
    //   alert('กรุณาเลือกโหมดการเติม');
    //   return;
    // }
    // if (isNaN(miles) && miles != '') {
    //   alert('กรุณากรอก Miles เป็นตัวเลข');
    //   return;
    // }
    // if (isNaN(dose)) {
    //   alert('กรุณากรอก Dose เป็นตัวเลข');
    //   return;
    // }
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
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/JobAssignment',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          id: jobId,
          Branch_Code: selectedBranch,
          Emp_Code: selectedEmployee?.value,
          Truck_Code: selectedTruck?.value,
          Route_Code: selectedRoute?.value,
          //WorkDate: selectedDate,
          Dept_Code: selectedEmployee?.department_code,
          Distance: selectedRoute?.distance,
          //FuelTimeFrom: dateStart,
          //FuelTimeTo: dateEnd,
          WorkDate: formatDateForApi(selectedDate),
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
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      console.log("currentCheckMiles:", currentCheckMiles);
      //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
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
      const newUser = {
        id: apiData.id,
        Branch_Code: apiData.Branch_Code,
        Branch_Name: branchOptions.find(b => b.value === apiData.Branch_Code)?.label || '',
        Emp_Code: apiData.Emp_Code,
        Emp_Name: employeeOptions.find(emp => emp.value === apiData.Emp_Code)?.label || '',
        Truck_Code: apiData.Truck_Code,
        Truck_Name: truckOptions.find(truck => truck.value === apiData.Truck_Code)?.label || '',
        TruckType_Name: apiData.TruckType || selectedTruck?.type_name || '',
        Route_Code: apiData.Route_Code,
        Route_Name: routeOptions.find(route => route.value === apiData.Route_Code)?.label || '',
        WorkDate: apiData.WorkDate,
        Dept_Code: apiData.Dept_Code,
        Dept_Name: selectedEmployee?.department_name || '',
        Distance: apiData.Distance,
        FuelTimeFrom: apiData.FuelTimeFrom,
        FuelTimeTo: apiData.FuelTimeTo,
        OperationMode: apiData.OperationMode,
        Dose: apiData.Dose,
        MilesBefore: apiData.MilesBefore,
        Description: apiData.Description,
        Nozzle_Code: apiData.Nozzle_Code,
        CTL_Code: apiData.CTL_Code,
        Tank_Code: apiData.Tank_Code,
        Dispenser_Code: apiData.Dispenser_Code,
        Nozzle_Label: selectedNozzle?.label || '',
      };

      setUsers(prevUsers => {
        if (isEditing) {

          return prevUsers.map(user => (user.id === editingUser.id ? newUser : user));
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

  const openAddModal = () => {
    const today = new Date();
    setSelectedBranch('ALL');
    setSelectedDate(today);
    setMode('Volume');
    setVisible(true);

  }
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    const parseApiDateTime = (str) => {
      if (!str) return null;
      // แปลง 'yyyy-MM-dd HH:mm:ss' เป็น 'yyyy-MM-ddTHH:mm:ss' เพื่อ new Date ได้ถูกต้อง
      return new Date(str.replace(' ', 'T'));
    };
    setJobId(user.id);
    setSelectedBranch(user.Branch_Code || '');
    setSelectedDate(user.WorkDate ? parseApiDateTime(user.WorkDate) : null);
    setDateStart(user.FuelTimeFrom ? parseApiDateTime(user.FuelTimeFrom) : null);
    setDateEnd(user.FuelTimeTo ? parseApiDateTime(user.FuelTimeTo) : null);
    setDose(user.Dose);
    setDescription(user.Description);
    setMode(user.OperationMode || '');
    setMiles(user.MilesBefore);
    setSelectedEmployee(employeeOptions.find(e => e.value === user.Emp_Code));
    setSelectedTruck(truckOptions.find(r => r.value === user.Truck_Code));
    setSelectedRoute(routeOptions.find(r => r.value === user.Route_Code));
    // setSelectedNozzle(Object.values(nozzleOptions[user.Branch_Code] || {}).find(r => r.Nozzle_Code === user.Nozzle_Code));
    const nozzleKey = Object.keys(nozzleOptions[user.Branch_Code] || {}).find(
      key => nozzleOptions[user.Branch_Code][key].Nozzle_Code === user.Nozzle_Code
    );
    if (nozzleKey) {
      setSelectedNozzle(nozzleOptions[user.Branch_Code][nozzleKey]);
      setSelectedNozzleKey(nozzleKey);
    } else {
      setSelectedNozzle(null);
      setSelectedNozzleKey('');
    }
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);

  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setJobId('');
    setSelectedBranch('');
    setSelectedRoute(null);
    //setDistance('');
    setSelectedNozzle(null);
    setSelectedDate('');
    setDateStart('');
    setDateEnd('');
    setDose('');
    setDescription('');
    setMode('');
    setSelectedTruck(null);
    setSelectedEmployee(null);
    setMiles('');
    setIsEditing(false);
    setEditingUser(null);
  };

  const handleNotSpecificChange = (e) => {
    const checked = e.target.checked;
    setNotSpecific(checked);

    if (checked) {
      const thisYear = new Date().getFullYear();
      setDateStart(new Date(`${thisYear}-01-01T00:00:00`));
      setDateEnd(new Date(`2999-01-01T00:00:00`));
    }
  }

  const showTestToast = () => {
    const exampleToast = (
      <CToast>
        <CToastHeader closeButton>
          <span className="me-2" style={{ fontSize: '20px' }}>🚨</span>
          <div className="fw-bold me-auto">Approve Alert</div>
          <small>Just now</small>
        </CToastHeader>
        <CToastBody>Alert Test. Please approve to proceed</CToastBody>
        {/* <CToastBody>ทดสอบแจ้งเตือนแบบ Alert จาก โปรดอนุญาตการเติม</CToastBody> */}
      </CToast>
    )
    addToast(exampleToast)
  }

  return (

    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1400px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilBriefcase} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t("JOB ASSIGNMENT")}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              {/* <CButton onClick={showTestToast}
                style={{ backgroundColor: '#5856D6' }}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">Test Alert</span>
              </CButton> */}
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPT_JobAssignment?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t("Job")}</span>
              </CButton>
            </div>

            {/* ตำแหน่งแสดง Toast*/}
            <CToaster className="p-3" placement="top-end" push={toast} ref={toaster} />
            {/*
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPT_JobAssignment?.includes('W')) {
                  openAddModal();
                } else {
                  alert('You do not have permission to add information.');
                }
              }} style={{ backgroundColor: '#5856D6' }}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">Add Data</span>
              </CButton>
            </div>
            */}
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
              key={users.length}
            />
          </CCardBody>
        </CCard>
      </CCol>


      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT JOB') : t('JOB SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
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
              {/* <CFormSelect value={selectedEmployee?.value || ''} onChange={(e) => {
                const selected = employeeOptions.find(emp => emp.value === e.target.value);
                setSelectedEmployee(selected);

                if (selected?.truck_code) {
                  const matchedTruck = truckOptions.find(truck => truck.value === selected.truck_code);
                  setSelectedTruck(matchedTruck || null);
                }
              }}
                style={{ width: '200px' }}>
                <option value="" disabled={true}>Select Employee</option>
                {employeeOptions.map((emp) => (
                  <option key={emp.value} value={emp.value}>
                    {emp.label}
                  </option>
                ))}
              </CFormSelect> */}
              <div style={{ width: "200px" }}>
                <CMultiSelect
                  options={employeeOptions}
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
              {/* <CFormSelect value={selectedTruck?.value || ''} onChange={(e) => { const selected = truckOptions.find(truck => truck.value === e.target.value); setSelectedTruck(selected) }} style={{ width: '200px' }}>
                <option value="" disabled={true}>Select Truck</option>
                {truckOptions.map((truck) => (
                  <option key={truck.value} value={truck.value}>
                    {truck.label}
                  </option>
                ))}
              </CFormSelect> */}
              <div style={{ width: "200px" }}>
                <CMultiSelect
                  // options={truckOptions}
                  options={
                    truckOptions.map(option => {
                      return ({
                        ...option,
                        selected: (option.value && option.value === selectedTruck?.value || ""),
                      })
                    })
                  }
                  // value={selectedTruck ? [selectedTruck] : []}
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
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
    </CRow >
  );
};

export default SmartTable;