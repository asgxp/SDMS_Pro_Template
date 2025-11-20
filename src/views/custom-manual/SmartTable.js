import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDatePicker, CMultiSelect
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, } from '@coreui/icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHand } from '@fortawesome/free-regular-svg-icons';
import { format, parse, isValid } from 'date-fns'
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [manualId, setManualId] = useState('');
  //const [branch, setBranch] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  // const [employee, setEmployee] = useState('');
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [department, setDepartment] = useState('');
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  //const [truck, setTruck] = useState('');
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  //const [type, setType] = useState('');
  const [trucTypekOptions, setTruckTypeOptions] = useState([]);
  const [selectedTruckType, setSelectedTruckType] = useState(null);
  const [miles, setMiles] = useState('');
  // const [route, setRoute] = useState('');
  const [routeOptions, setRouteOptions] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [description, setDescription] = useState('');
  //const [tank, setTank] = useState('');
  const [nozzleOptions, setNozzleOptions] = useState([]);
  const [selectedNozzle, setSelectedNozzle] = useState(null);
  const [selectedNozzleKey, setSelectedNozzleKey] = useState('');
  const [tank, setTank] = useState(null);
  const [price, setPrice] = useState(1);
  const [mode, setMode] = useState('');
  const [dose, setDose] = useState('');
  const [volume, setVolume] = useState('');
  const [amount, setAmount] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'External Branch', value: 'ExternalBranch' }, ...ApiBranch])

  }, [ApiBranch])

  const formatNumber = (value, noDecimal = false) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: noDecimal ? 0 : 2,
      maximumFractionDigits: noDecimal ? 0 : 2,
    });
  };

  // const branchList = [
  //   "External branch",
  //   "สาขาปตท.สุขุมวิท",
  //   "สาขาบางจาก เพลินจิต",
  //   "สาขาเชลล์ สีลม",
  //   "สาขาเอสโซ่ พระราม9",
  //   "สาขาคาลเท็กซ์ เจริญกรุง",
  // ]

  // branchList.sort((a, b) => {
  //   if (a === "External branch") return -1;
  //   if (b === "External branch") return 1;
  //   return a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })
  // }); // เรียงลำดับตามตัวอักษร

  // ฟังก์ชันลบข้อมูล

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

  // const mapUserData = (item) => {
  //   const price = parseFloat(item.Price) || 1;
  //   let volume = '';
  //   let amount = '';

  //   if (item.OperationMode === 'Volume') {
  //     volume = item.Dose || '';
  //     amount = item.Dose ? (parseFloat(item.Dose) * price).toFixed(2) : '';
  //   } else if (item.OperationMode === 'Amount') {
  //     amount = item.Dose || '';
  //     volume = item.Dose ? (parseFloat(item.Dose) / price).toFixed(2) : '';
  //   }

  //   return {
  //     ...item,
  //     Volume: volume,
  //     Amount: amount,
  //   };
  // };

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



  useEffect(() => {
    const fetchData = async (page = 1) => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: `/api/JobFueling/page?JobStatus=M&page=${page}&limit=1000`,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
          },
          withCredentials: true
        };

        const response = await axiosInstance.request(config);
        const apiData = response.data?.data || [];
        console.log("API Data:", apiData);
        console.log(apiData)
        // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
        const formatted = apiData.map(item => mapUserData({
          id: item.id,
          Branch_Code: item.Branch_Code || '',
          Branch_Name: item.Branch_Code !== 'ExternalBranch' ? item.Branch_Name : 'External Branch',
          Emp_Code: item.Emp_Code || '',
          Emp_Name: item.Emp_Name || '',
          Truck_Code: item.Truck_Code || '',
          Truck_Name: item.Truck_Name || '',
          Route_Code: item.Detail?.[0]?.Route_Code || item.Route_Code || '',
          Route_Name: item.Detail?.[0]?.Route_Name || item.Route_Name || '',
          StatusNew_Time: item.StatusNew_Time || '',
          RefuelTime: item.RefuelTime || '',
          Dep_Code: item.Dep_Code || '',
          Dep_Name: item.Dep_Name || '',
          TruckType_Name: item.TruckType_Name || '',
          OperationMode: item.OperationMode || '',
          Dose: item.Dose || '',
          Price: item.Price || '',
          MilesBefore: item.MilesBefore,
          Description: item.Description,
          Nozzle_Code: item.Detail?.[0]?.Nozzle_Code || item.Nozzle_Code || '',
          CTL_Code: item.Detail?.[0]?.CTL_Code || item.CTL_Code || '',
          Tank_Code: item.Detail?.[0]?.Tank_Code || item.Tank_Code || '',
          Dispenser_Code: item.Detail?.[0]?.Dispenser_Code || item.Dispenser_Code || '',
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

  // เมื่อ mode, dose, price เปลี่ยน อัปเดต volume/amount
  // useEffect(() => {
  //   if (!price) return;

  //   if (mode === 'Volume') {
  //     setVolume(dose || '');
  //     setAmount(dose ? (parseFloat(dose) * parseFloat(price)).toFixed(2) : '');
  //   } else if (mode === 'Amount') {
  //     setAmount(dose || '');
  //     setVolume(dose ? (parseFloat(dose) / parseFloat(price)).toFixed(2) : '');
  //   }
  // }, [dose, mode, price]);

  // useEffect(() => {
  //   if (mode === 'Volume' && price && volume && !isNaN(price) && !isNaN(volume)) {
  //     setAmount((parseFloat(price) * parseFloat(volume)).toFixed(2));
  //   } else if (mode === 'Amount' && price && amount && !isNaN(price) && !isNaN(amount)) {
  //     setVolume((parseFloat(amount) / parseFloat(price)).toFixed(2));
  //   }
  // }, [price, volume, amount, mode]);

  // // เมื่อกรอก volume
  // const handleVolumeChange = (val) => {
  //   setVolume(val);
  //   setDose(val); // update dose ตาม mode
  //   if (price && !isNaN(val)) {
  //     setAmount((parseFloat(val) * parseFloat(price)).toFixed(2));
  //   }
  // };

  // // เมื่อกรอก amount
  // const handleAmountChange = (val) => {
  //   setAmount(val);
  //   setDose(val); // update dose ตาม mode
  //   if (price && !isNaN(val)) {
  //     setVolume((parseFloat(val) / parseFloat(price)).toFixed(2));
  //   }
  // };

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
    //console.log("selectedDate type:", typeof new Date(selectedDate), new Date(selectedDate).toISOString())
    if (!selectedBranch) {
      alert(t('Please select a branch.'));
      return;
    }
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
    if (isNaN(miles) && miles != '') {
      alert(t('Please enter Mileage as a number.'));
      return;
    }
    if (Number(miles) < selectedTruck?.last_miles && miles != '') {
      alert(t('Mileage entered must be greater than the last mileage.'));
      return;
    }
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
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/JobFueling/Manual',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          id: manualId,
          Branch_Code: selectedBranch,
          Emp_Code: selectedEmployee?.value,
          Truck_Code: selectedTruck?.value,
          Route_Code: selectedRoute?.value,
          //WorkDate: selectedDate,
          Dep_Code: selectedEmployee?.department_code,
          //FuelTimeFrom: dateStart,
          //FuelTimeTo: dateEnd,
          RefuelTime: new Date(selectedDate).toISOString(),
          //StatusNew_Time: new Date(selectedDate).toISOString(),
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
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      console.log("addOrUpdateData:", apiData);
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
      // const newUser = {
      //   id: apiData.id,
      //   Branch_Code: apiData.Branch_Code,
      //   Branch_Name: branchOptions.find(b => b.value === apiData.Branch_Code)?.label || '',
      //   Emp_Code: apiData.Emp_Code,
      //   Emp_Name: employeeOptions.find(emp => emp.value === apiData.Emp_Code)?.label || '',
      //   Truck_Code: apiData.Truck_Code,
      //   Truck_Name: truckOptions.find(truck => truck.value === apiData.Truck_Code)?.label || '',
      //   TruckType_Name: apiData.TruckType || selectedTruck?.type_name || '',
      //   Route_Code: apiData.Route_Code,
      //   Route_Name: routeOptions.find(route => route.value === apiData.Route_Code)?.label || '',
      //   RefuelTime: apiData.RefuelTime
      //     ? format(parse(apiData.RefuelTime, 'yyyy-MM-dd HH:mm:ss', new Date()), 'yyyy/MM/dd HH:mm')
      //     : '',
      //   Dep_Code: apiData.Dep_Code,
      //   Dep_Name: selectedEmployee?.department_name || '',
      //   OperationMode: apiData.OperationMode,
      //   Price: apiData.Price,
      //   Dose: apiData.Dose,
      //   MilesBefore: apiData.MilesBefore,
      //   Description: apiData.Description,
      //   Nozzle_Code: apiData.Nozzle_Code,
      //   CTL_Code: apiData.CTL_Code,
      //   Tank_Code: apiData.Tank_Code,
      //   Dispenser_Code: apiData.Dispenser_Code,
      //   Nozzle_Label: selectedNozzle?.label || '',
      // };

      // setUsers(prevUsers => {
      //   if (isEditing) {

      //     return prevUsers.map(user => (user.id === editingUser.id ? newUser : user));
      //   }
      //   return [...prevUsers, newUser];
      // });

      const newUserRaw = {
        id: apiData.id,
        Branch_Code: apiData.Branch_Code,
        Branch_Name: branchOptions.find(b => b.value === apiData.Branch_Code)?.label || '',
        Emp_Code: apiData.Emp_Code,
        Emp_Name: employeeOptions.find(emp => emp.value === apiData.Emp_Code)?.label || '',
        Truck_Code: apiData.Truck_Code,
        Truck_Name: truckOptions.find(truck => truck.value === apiData.Truck_Code)?.label || '',
        TruckType_Name: apiData.TruckType || selectedTruck?.type_name || '',
        Route_Code: apiData.Route_Code || apiData.Detail?.[0]?.Route_Code || '',
        Route_Name: apiData.Route_Name || apiData.Detail?.[0]?.Route_Name || '',
        RefuelTime: apiData.RefuelTime,
        StatusNew_Time: apiData.StatusNew_Time,
        Dep_Code: apiData.Dep_Code,
        Dep_Name: selectedEmployee?.department_name || '',
        OperationMode: apiData.OperationMode,
        Price: apiData.Price,
        Dose: apiData.Dose,
        MilesBefore: apiData.MilesBefore,
        Description: apiData.Description,
        Nozzle_Code: apiData.Nozzle_Code,
        CTL_Code: apiData.CTL_Code,
        Tank_Code: apiData.Tank_Code,
        Dispenser_Code: apiData.Dispenser_Code,
        Nozzle_Label: selectedNozzle?.label || '',
      };

      // map ข้อมูลก่อนใส่ state
      const newUser = mapUserData(newUserRaw);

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
      console.error('API add/update error:', error);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  }
  const openAddModal = () => {
    setPrice(1);
    setVisible(true);
  }

  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setManualId(user.id);
    setSelectedBranch(user.Branch_Code || '');
    const parseApiDateTime = (str) => {
      if (!str) return null;
      return new Date(str.replace(' ', 'T'));
    };

    setSelectedDate(user.StatusNew_Time ? parseApiDateTime(user.StatusNew_Time) : null);
    setSelectedEmployee(employeeOptions.find(e => e.value === user.Emp_Code));
    setSelectedTruck(truckOptions.find(r => r.value === user.Truck_Code));
    setSelectedRoute(routeOptions.find(r => r.value === user.Route_Code));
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
    // setSelectedNozzle(Object.values(nozzleOptions[user.Branch_Code] || {}).find(r => r.Nozzle_Code === user.Nozzle_Code));
    setMiles(user.MilesBefore);
    setDescription(user.Description);
    setPrice(user.Price);
    setMode(user.OperationMode || '');
    setDose(user.Dose);
    // setVolume(user.VOLUME);
    // setAmount(user.AMOUNT);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };
  useEffect(() => {
    if (editingUser && routeOptions.length > 0) {
      setSelectedRoute(routeOptions.find(r => r.value === editingUser.Route_Code) || null);
    }
  }, [routeOptions, editingUser]);

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setManualId('');
    setSelectedBranch('');
    setSelectedDate('');
    setSelectedEmployee(null);
    setSelectedTruck(null);
    setSelectedRoute(null);
    setSelectedNozzle(null);
    setMiles('');
    setDescription('');
    setPrice('');
    setMode('');
    setDose('');
    setVolume('');
    setAmount('');
    setIsEditing(false);
    setEditingUser(null);
  }
  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '2000px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FontAwesomeIcon icon={faHand} className="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('MANUAL FUELING')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPT_JobFueling_Manual?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Manual')}</span>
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
            />
          </CCardBody>
        </CCard>
      </CCol>


      <CModal visible={visible} onClose={closeModal} size="lg">
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT FUELING MANUAL') : t('MANUAL SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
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
                    {t('DESCRIPTION :')}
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
              {/* <CFormSelect value={selectedEmployee?.value || ''} onChange={(e) => {
                const selected = employeeOptions.find(emp => emp.value === e.target.value);
                setSelectedEmployee(selected);

                if (selected?.truck_code) {
                  const matchedTruck = truckOptions.find(truck => truck.value === selected.truck_code);
                  setSelectedTruck(matchedTruck || null);
                }
              }}
                style={{ width: '235px' }}>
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

                    if (selected?.truck_code) {
                      const matchedTruck = truckOptions.find(truck => truck.value === selected.truck_code)
                      setSelectedTruck(matchedTruck || null)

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
                // onChange={(e) => handleVolumeChange(e.target.value)}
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
                // onChange={(e) => handleAmountChange(e.target.value)}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder={t("Total refueling cost")}
                disabled={mode === 'Volume'}
              />
              <CFormLabel style={{ width: '55px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BAHT')}</CFormLabel>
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
      </CModal >

    </CRow >
  );
};

export default SmartTable;