import React, { useState,useEffect } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea, CDateRangePicker, CDatePicker , CTimePicker} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { format, parse } from 'date-fns'
import { th } from 'date-fns/locale'
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [jobCode, setJobCode] = useState('');
  const [route, setRoute] = useState('');
  const [distance, setDistance] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [fuel, setFuel] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [notSpecific, setNotSpecific] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dose, setDose] = useState('');
  const [description, setDescription] = useState('')
  const [truckType, setTruckType] = useState('')
  const [truckNum, setTruckNum] = useState('');
  const [employee, setEmployee] = useState('');
  const [department, setDepartment] = useState('');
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


  const handleDelete = () => {
    if (userToDelete !== null) {
      setUsersData(prevUsers => prevUsers.filter(user => user.id !== userToDelete));  // ใช้ setUsersData เพื่อลบข้อมูล
      closeDeleteModal();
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

    return`${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
};
const formatDate = (date) => {
  if (!date) return ''; // ตรวจสอบว่า date เป็นค่าที่ถูกต้องหรือไม่

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // เดือนเริ่มต้นที่ 0
  const day = String(date.getDate()).padStart(2, '0');


  return`${year}/${month}/${day}`;
};
const handleEdit = () => {
  

  if (!selectedDate || !dateStart || !dateEnd || !branch || !tank || !truckType || !truckNum || !employee || !department || !mode || !dose) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }
  if (isNaN(miles) || isNaN(distance) || isNaN(dose)){
    alert('กรุณากรอกข้อมูลเป็นตัวเลข');
    return;
  }

  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, CODE: jobCode , BRANCH: branch,
            FUEL: fuel,
            WORKDATE: formatDate(selectedDate),
            START: formatDateTime(dateStart), 
            END: formatDateTime(dateEnd),
            DESCRIPTION: description,
            TANK: tank,
            MODE: mode,
            DOSE: dose,
            TRUCK_TYPE: truckType,
            TRUCK_NUM: truckNum,
            EMPLOYEE: employee,
            DEPARTMENT: department,
            ROUTE: route,
            DISTANCE: distance,
            MILES: miles } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPT_JobAssignment || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setJobCode(targetUser.CODE);
    setBranch(targetUser.BRANCH || '')
    setRoute(targetUser.ROUTE || '')
    setDistance(targetUser.DISTANCE || '')
    setTank(targetUser.TANK || '');
    setFuel(targetUser.FUEL || '');
    setSelectedDate(targetUser.WORKDATE ? new Date(targetUser.WORKDATE.replace(/,/g, 'T')) : '');
    setDateStart(targetUser.START ? new Date(targetUser.START.replace(/,/g, 'T')) : '');
    setDateEnd(targetUser.END? new Date(targetUser.END.replace(/,/g, 'T')) : '')
    setDose(targetUser.DOSE);
    setDescription(targetUser.DESCRIPTION)
    setMode(targetUser.MODE || '');
    setTruckType(targetUser.TRUCK_TYPE || '');
    setTruckNum(targetUser.TRUCK_NUM || '');
    setEmployee(targetUser.EMPLOYEE);
    setDepartment(targetUser.DEPARTMENT || '');
    setMiles(targetUser.MILES);
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPT_JobAssignment?.includes('D')) {
    setUserToDelete(id);
    setDeleteModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการลบข้อมูล");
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
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'BRANCH', label: 'BRANCH', _style: { width: 'auto' }},
          { key: 'WORKDATE', label: 'WORKDATE', _style: { width: '130px' } },
          { key: 'EMPLOYEE', label: 'EMPLOYEE', _style: { width: '160px' } },
          { key: 'TRUCK_NUM', label: 'TRUCK_NUM', _style: { width: '140px' } },
          { key: 'ROUTE', label: 'ROUTE', _style: { width: '175px' } },
          { key: 'DESCRIPTION', label: 'DESCRIPTION', _style: { width: 'auto', minWidth:'130px' }},
          { key: 'MODE', label: 'MODE', _style: { width: '90px' } },
          { key: 'DOSE', label: 'DOSE', _style: { width: '110px' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px' , flexShrink: 0},sorter: false, }
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
        scopedColumns={{
          select: (item) => (
            <td>
              {/*<CFormCheck
                id={`checkbox${item.id}`}
                checked={selected.includes(item.CODE)}
                onChange={(e) => check(e, item.CODE)}
              />*/}
            </td>
          ),
          DOSE: (item) => <td>{formatNumber(item.DOSE)}</td>,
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT JOB</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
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
                date={formatDate(selectedDate)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '150px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '10px' , fontWeight: '500' }}>EMPLOYEE :</CFormLabel>
              <CFormSelect value={employee} onChange={(e) => setEmployee(e.target.value)} style={{ width: '200px' }} >
                <option value="" disabled>เลือกพนักงาน</option>
                  <option value="สมชาย ใจดี">สมชาย ใจดี</option>
                  <option value="สุภาพร มั่นคง">สุภาพร มั่นคง</option>
                  <option value="วิชัย ศรีสุข">วิชัย ศรีสุข</option>
                  <option value="จันทิมา พรหมมา">จันทิมา พรหมมา</option>
                  <option value="เดชา กล้าหาญ">เดชา กล้าหาญ</option>
                  <option value="นารีรัตน์ รุ่งเรือง">นารีรัตน์ รุ่งเรือง</option>
                  <option value="เอกชัย ชัยชนะ">เอกชัย ชัยชนะ</option>
                  <option value="บุษบา มาลี">บุษบา มาลี</option>
                  <option value="ประวิทย์ สุขเกษม">ประวิทย์ สุขเกษม</option>
                  <option value="อรัญญา จันทร์เพ็ญ">อรัญญา จันทร์เพ็ญ</option>
                  <option value="สุรชัย พลอยงาม">สุรชัย พลอยงาม</option>
                  <option value="วาสนา รัตนโกสินทร์">วาสนา รัตนโกสินทร์</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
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
              <CFormSelect value={truckNum} onChange={(e) => setTruckNum(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }}>
                <option value="" disabled>เลือกรถ</option>
                  <option value="กด5498">กด5498</option>
                  <option value="87ปห6548">87ปห6548</option>
                  <option value="บป9451">บป9451</option>
                  <option value="32หก3297">32หก3297</option>
                  <option value="12กก1234">12กก1234</option>
                  <option value="ขข5678">ขข5678</option>
                  <option value="คค9012">คค9012</option>
                  <option value="46งง3456">46งง3456</option>
                  <option value="95จจ7890">95จจ7890</option>
                  <option value="12ฉฉ1357">12ฉฉ1357</option>
                  <option value="ชช2468">ชช2468</option>
                  <option value="ซซ9135">ซซ9135</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '110px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>TRUCK_TYPE :</CFormLabel>
              <CFormSelect value={truckType} onChange={(e) => setTruckType(e.target.value)} style={{ width: '238px', marginRight: '-20px'  }} disabled={true}>
                <option value="" disabled>เลือกประเภทรถ</option>
                  <option value="รถบรรทุก10ล้อ">รถบรรทุก10ล้อ</option>
                  <option value="รถปิคอัพ">รถปิคอัพ</option>
                  <option value="รถบรรทุก8ล้อ">รถบรรทุก8ล้อ</option>
                  <option value="รถกระบะ">รถกระบะ</option>
                  <option value="รถบรรทุก6ล้อ">รถบรรทุก6ล้อ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>ROUTE :</CFormLabel>
              <CFormSelect value={route} onChange={(e) => setRoute(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }} >
                <option value="" disabled>เลือกเส้นทาง</option>
                  <option value="ไม่กำหนดเส้นทาง">ไม่กำหนดเส้นทาง</option>
                  <option value="กรุงเทพมหานคร-นครพนม">กรุงเทพมหานคร-นครพนม</option>
                  <option value="กรุงเทพมหานคร-ศรีสะเกษ">กรุงเทพมหานคร-ศรีสะเกษ</option>
                  <option value="นนทบุรี-ชุมพร">นนทบุรี-ชุมพร</option>
                  <option value="นนทบุรี-สระแก้ว">นนทบุรี-สระแก้ว</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '90px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>DISTANCE :</CFormLabel>
              <CFormSelect value={formatNumber(distance)} onChange={(e) => setDistance(e.target.value)} style={{ width: '200px', marginRight: '-20px'  }} disabled={true}> 
                <option value="" disabled>ระยะทาง</option>
                  <option value="0">0</option>
                  <option value="730">730</option>
                  <option value="60">60</option>
                  <option value="200">200</option>
                  <option value="130">130</option>
              </CFormSelect>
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
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '452px', marginRight: '-20px'  }} disabled={branch === 'ทุกสาขา'}>
                <option value="" disabled>เลือก TANK</option>
                  <option value="Tank01 - Dispenser01 - Nozzle#1">Tank01 - Dispenser01 - Nozzle#1</option>
                  <option value="Tank01 - Dispenser01 - Nozzle#2">Tank01 - Dispenser01 - Nozzle#2</option>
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
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={handleEdit}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white',height:'42px' }} className="position-relative">
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE JOB</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeDeleteModal}>
                      <CIcon icon={cilX} size = "lg" />
                    </CButton>
        </CModalHeader>
        <CModalBody style={{paddingTop:'30px',paddingBottom:'30px'}}>Are you sure you want to remove this record?</CModalBody>
        <CModalFooter>
          <CButton onClick={closeDeleteModal} style={{ backgroundColor: '#e9e9e9' , color: '#dc3545'}}>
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
