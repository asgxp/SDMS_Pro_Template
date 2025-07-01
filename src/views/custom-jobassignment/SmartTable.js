import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea, CDateRangePicker, CDatePicker,
  CFormCheck
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt , cilBriefcase } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { format, parse } from 'date-fns'
import { th } from 'date-fns/locale'
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { useSelector, useDispatch } from 'react-redux'



const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [jobCode, setJobCode] = useState('');
  const [routeOptions, setRouteOptions] = useState('');
  const [selectedRoute, setSelectedRoute] = useState('');
  //const [distance, setDistance] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [tank, setTank] = useState('');
  const [dispenser, setDispenser] = useState('');
  //const [nozzle, setNozzle] = useState('');
  const [nozzleOptions, setNozzleOptions] = useState('');
  const [selectedNozzle, setSelectedNozzle] = useState('');
  const [ctl, setCtl] = useState('');
  const [name, setName] =useState('');
  //const [fuel, setFuel] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [notSpecific, setNotSpecific] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dose, setDose] = useState('');
  const [description, setDescription] = useState('')
  const [truckType, setTruckType] = useState('')
  const [truckOptions, setTruckOptions] = useState('');
  const [selectedTruck, setSelectedTruck] = useState('');
  const [employeeOptions, setEmployeeOptions] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  //const [departmentOptions, setDepartmentOptions] = useState('');
  //const [selectedDepartment, setSelectedDepartment] = useState('');
  //const [department, setDepartment] = useState('');
  const [miles, setMiles] = useState('');
  const [mode, setMode] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

  const ApiBranch = useSelector((state) => state.ApiBranch)
  
  useEffect(() => {
  
      setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])
  
  }, [ApiBranch])

    useEffect(() => {
    const fetchEmployeeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Employee/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(emp => ({
          label: emp.Name,
          value: emp.Code,
          department_code: emp.Dept_Code,
          department_name: emp.Dept_Name
        }));

        setEmployeeOptions(options);

      } catch (err) {
        console.error("ไม่สามารถดึงข้อมูลEmployeeได้", err);
      }
    };

    fetchEmployeeOptions();

  }, []);

    useEffect(() => {
    const fetchTruckOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Truck/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(truck => ({
          label: truck.Name,
          value: truck.Code,
          type_name: truck.TruckType_Name
        }));

        setTruckOptions(options);

      } catch (err) {
        console.error("ไม่สามารถดึงข้อมูลTruckได้", err);
      }
    };

    fetchTruckOptions();

  }, []);

    useEffect(() => {
    const fetchRouteOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Route/page", {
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
        console.error("ไม่สามารถดึงข้อมูลRouteได้", err);
      }
    };

    fetchRouteOptions();

  }, []);

useEffect(() => {
  const fetchNozzleOptions = async () => {
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    try {
      const response = await axios.get("http://192.168.1.14:3000/api/Nozzle/page", {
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
      console.error("ไม่สามารถดึงข้อมูล Nozzle ได้", err);
    }
  };

  fetchNozzleOptions();
}, []);

  useEffect(() => {
  const fetchData = async () => {
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: 'http://192.168.1.14:3000/api/JobAssignment/page',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        withCredentials: true
      };

      const response = await axios.request(config);
      const apiData = response.data?.data || [];
      console.log("API Data:", apiData);
      // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
      const formatted = apiData.map((item, index) => ({
        Code: item.Code,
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

    /*useEffect(() => {
      if (mode === 'Volume' && price && volume && !isNaN(price) && !isNaN(volume)) {
        setAmount((parseFloat(price) * parseFloat(volume)).toFixed(2));
      } else if (mode === 'Amount' && price && amount && !isNaN(price) && !isNaN(amount)) {
        setVolume((parseFloat(amount) / parseFloat(price)).toFixed(2));
      }
    }, [price, volume, amount, mode]); */   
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

  if (!selectedDate || !dateStart || !dateEnd || !branch || !tank || !truckType || !truckNum || !employee || !department || !mode || !dose) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }
  if (isNaN(miles) || isNaN(distance) || isNaN(dose)){
    alert('กรุณากรอกข้อมูลเป็นตัวเลข');
    return;
  }
    const config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: 'http://192.168.1.14:3000/api/JobAssignment',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
    },
    data:{
        Code: jobCode,
        Branch_Code: selectedBranch,
        Emp_Code: selectedEmployee,
        Truck_Code: selectedTruck,
        Route_Code: selectedRoute.Code,
        WorkDate: selectedDate,
        Dept_Code: selectedEmployee.Dept_Code,
        Distance: selectedRoute.Distance,
        FuelTimeFrom: dateStart,
        FuelTimeTo: dateEnd,
        OperationMode: mode,
        Dose: dose,
        MilesBefore: miles,
        Description: description,
        CTL_Code: selectedNozzle.CTL_Code,
        Tank_Code: selectedNozzle.Tank_Code,
        Dispenser_Code: selectedNozzle.Dispenser_Code,
        Nozzle_Code: selectedNozzle.Code,
    },
    withCredentials: true
  };

  const response = await axios.request(config);
  const apiData = response.data?.data || {};
  
  console.log("addOrUpdateData:",apiData);
  //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
  const formatDateTime = (date) => {
    if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0'); 
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return`${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
};
const formatDate = (date) => {
  if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
  const day = String(date.getDate()).padStart(2, '0');


  return`${year}/${month}/${day}`;
};
  const newUser = {
    Code: apiData.Code,
    Branch_Code: selectedBranch,
    Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
    Emp_Code: selectedEmployee,
    Emp_Name: employeeOptions.find(b => b.value === selectedEmployee)?.label || '',
    Truck_Code: selectedTruck,
    Truck_Name: truckOptions.find(b => b.value === selectedTruck)?.label || '',
    Route_Code: selectedRoute,
    Route_Name: routeOptions.find(b => b.value === selectedRoute)?.label || '',
    WorkDate: apiData.WorkDate,
    Dept_Code: selectedEmployee.department_code,
    Dept_Name: selectedEmployee.department_name,
    Distance: selectedRoute.distance,
    FuelTimeFrom: apiData.FuelTimeFrom,
    FuelTimeTo: apiData.FuelTimeTo,
    OperationMode: mode,
    Dose: apiData.Dose,
    MilesBefore: apiData.MilesBefore,
    Description: apiData.Description,
    Nozzle_Code: selectedNozzle.label,
  };
  
  setUsers(prevUsers => {
    if (isEditing) {
      
      return prevUsers.map(user => (user.Code === editingUser.Code ? newUser : user));
    }
    return [...prevUsers, newUser];
  });

  closeModal();
};
/*
    const openAddModal = () => {
    setBranch('ทุกสาขา');
    setRoute('ไม่กำหนดเส้นทาง');
    setMode('Volume');
    setVisible(true);
    }*/
    // เปิด modal แก้ไข
    const openEditModal = (user) => {
    setJobCode(user.Code);
    setSelectedBranch(user.Branch_Code || '')
    setSelectedRoute(user.Route)
    setDistance(user.distance)
    setSelectedNozzle(user.TANK || '');
    //setFuel(user.FUEL || '');
    setSelectedDate(user.WorkDate ? new Date(user.WORKDATE.replace(/,/g, 'T')) : '');
    setDateStart(user.START ? new Date(user.START.replace(/,/g, 'T')) : '');
    setDateEnd(user.END? new Date(user.END.replace(/,/g, 'T')) : '')
    setDose(user.Dose);
    setDescription(user.DESCRIPTION)
    setMode(user.Mo || '');
    setTruckType(user.TRUCK_TYPE || '');
    setTruckNum(user.TRUCK_NUM || '');
    setEmployee(user.EMPLOYEE || '');
    setDepartment(user.DEPARTMENT || '');
    setMiles(user.MILES);
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setJobCode('');
    setBranch('')
    setRoute('')
    setDistance('')
    setTank('');
    //setFuel('');
    setSelectedDate('');
    setDateStart('');
    setDateEnd('')
    setDose('');
    setDescription('')
    setMode('');
    setTruckType('');
    setTruckNum('');
    setEmployee('');
    setDepartment('');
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

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1400px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilBriefcase} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>JOB ASSIGNMENT</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.VIPT_JobAssignment?.includes('W')) {
                  setVisible(true);
                } else {
                  alert('คุณไม่มีสิทธิ์ในการเพิ่มข้อมูล');
                  }   
              }}  style={{ backgroundColor: '#5856D6' }}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span>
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

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT JOB' : 'JOB SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                {branchList.map((branchName) => (
                  <option key={branchName} value={branchName}>{branchName}</option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px' , fontWeight: '500' }}>WORKDATE :</CFormLabel>
              <CDatePicker
                value={selectedDate}
                onDateChange={(date) => setSelectedDate(date)}
                locale="th-TH"
                portal={false}
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd', new Date() )}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd' )}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>EMPLOYEE :</CFormLabel>
              <CFormSelect value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือก Employee</option>
                {employeeOptions.map((emp) => (
                <option key={emp.value} value={emp.value}>
                  {emp.label}
                </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '137px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={department} onChange={(e) => setDepartment(e.target.value)} style={{ width: '230px', marginRight: '-20px'  }} >
                <option value="" disabled>เลือกแผนก</option>
                  <option value="ลานตู้">ลานตู้</option>
                  <option value="คลังสินค้า">คลังสินค้า</option>
                  <option value="โลจิสติกส์">โลจิสติกส์</option>
                  <option value="ความปลอดภัย">ความปลอดภัย</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>TRUCK_NUM :</CFormLabel>
              <CFormSelect value={selectedTruck} onChange={(e) => setSelectedTruck(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือก Truck</option>
                {truckOptions.map((truck) => (
                <option key={truck.value} value={truck.value}>
                  {truck.label}
                </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '110px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>TRUCK_TYPE :</CFormLabel>
              <CFormInput value={truckType} onChange={(e) => setTruckType(e.target.value)} style={{ width: '238px', marginRight: '-20px'  }} disabled={true}>
                <option value="" disabled>เลือกประเภทรถ</option>
                  <option value="รถบรรทุก10ล้อ">รถบรรทุก10ล้อ</option>
                  <option value="รถปิคอัพ">รถปิคอัพ</option>
                  <option value="รถบรรทุก8ล้อ">รถบรรทุก8ล้อ</option>
                  <option value="รถกระบะ">รถกระบะ</option>
                  <option value="รถบรรทุก6ล้อ">รถบรรทุก6ล้อ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormInput>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>ROUTE :</CFormLabel>
              <CFormSelect value={selectedRoute} onChange={(e) => setSelectedRoute(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือก Route</option>
                {routeOptions.map((route) => (
                <option key={route.value} value={route.value}>
                  {route.label}
                </option>
                ))}
              </CFormSelect>
              <CFormLabel style={{ width: '90px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DISTANCE :</CFormLabel>
                <input type="text" value={selectedRoute.distance} readOnly />
              <CFormLabel style={{ width: '0px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>KM</CFormLabel>
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DATE RANGE :</CFormLabel>
              <CDateRangePicker 
                startDate={dateStart}
                endDate={dateEnd}
                onStartDateChange={(date) => setDateStart(date)}
                onEndDateChange={(date) => setDateEnd(date)}
                timepicker={true}
                portal={false}
                locale='th-TH'
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                disabled={notSpecific}
              />
              <CFormCheck   id="notSpecific"
                            checked={notSpecific}
                            onChange={handleNotSpecificChange}
                            style={{ marginLeft: '20px' , fontWeight: '500' }}>
              </CFormCheck>
              <CFormLabel style={{ width: '90px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '350px' }}>not specific</CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tankKey} onChange={(e) => setTank(e.target.value)} style={{ width: '452px', marginRight: '-20px'  }} disabled={branch === 'ทุกสาขา'}>
                <option value="" disabled>เลือก TANK</option>
                  <option value="1">name</option>
                  <option value="2">Tank01 - Dispenser01 - Nozzle#2</option>'
                  <option value="Tank01 - Dispenser02 - Nozzle#1">Tank01 - Dispenser02 - Nozzle#1</option>
                  <option value="Tank01 - Dispenser02 - Nozzle#2">Tank01 - Dispenser02 - Nozzle#2</option>
                  <option value="Tank02 - Dispenser01 - Nozzle#1">Tank02 - Dispenser01 - Nozzle#1</option>
                  <option value="Tank02 - Dispenser01 - Nozzle#2">Tank02 - Dispenser01 - Nozzle#2</option>
                  <option value="Tank02 - Dispenser02 - Nozzle#1">Tank02 - Dispenser02 - Nozzle#1</option>
                  <option value="Tank02 - Dispenser02 - Nozzle#2">Tank02 - Dispenser02 - Nozzle#2</option>
                  <option value="Tank03 - Dispenser01 - Nozzle#1">Tank03 - Dispenser01 - Nozzle#1</option>
                  <option value="Tank03 - Dispenser01 - Nozzle#2">Tank03 - Dispenser01 - Nozzle#2</option>
                  <option value="Tank03 - Dispenser02 - Nozzle#1">Tank03 - Dispenser02 - Nozzle#1</option>
                  <option value="Tank03 - Dispenser02 - Nozzle#2">Tank03 - Dispenser02 - Nozzle#2</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>MODE :</CFormLabel>
              <CFormSelect value={mode} onChange={(e) => setMode(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }} >
                <option value="" disabled>เลือก Mode</option>
                  <option value="Volume">Volume</option>
                  <option value="Amount">Amount</option>
                  <option value="FullTank">FullTank</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '55px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DOSE :</CFormLabel>
              <CFormInput type="text" value={dose} onChange={(e) => setDose(e.target.value)} style={{ width: '230px', marginRight: '-40px' }} placeholder="กรอกปริมาณ" disabled={mode==='FullTank'}/>
              { mode === 'Volume' && (
              <CFormLabel style={{ width: '20px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>L</CFormLabel>)}
              { mode === 'Amount' && (
              <CFormLabel style={{ width: '50px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>BAHT</CFormLabel>)}
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>MILES (KM) :</CFormLabel>
              <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '200px', marginRight: '-40px' }} placeholder="กรอกเลขไมล์"/>
              <CFormLabel style={{ width: '173px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '233px' }} placeholder="กรอกหมายเหตุ"/>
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