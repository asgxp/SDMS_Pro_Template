import React, { useState,useEffect } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea,CDatePicker} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { format, parse } from 'date-fns'
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [manualCode, setManualCode] = useState('');
  const [branch, setBranch] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [employee, setEmployee] = useState('');
  const [department, setDepartment] = useState('');
  const [truck, setTruck] = useState('');
  const [type, setType] = useState('');
  const [miles, setMiles] = useState('');
  const [route, setRoute] = useState('');
  const [description, setDescription] = useState('');
  const [tank, setTank] = useState(''); 
  const [price, setPrice] = useState('');
  const [mode, setMode] = useState(''); // 'Volume' หรือ 'Amount'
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

  const branchList = [
    "สาขาภายนอก โปรดระบุ",
    "สาขาปตท.สุขุมวิท",
    "สาขาบางจาก เพลินจิต",
    "สาขาเชลล์ สีลม",
    "สาขาเอสโซ่ พระราม9",
    "สาขาคาลเท็กซ์ เจริญกรุง",
  ]

  branchList.sort((a, b) => 
    { if (a ==="สาขาภายนอก โปรดระบุ") return -1; 
      if (b ==="สาขาภายนอก โปรดระบุ") return 1;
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

     useEffect(() => {
        if (mode === 'Volume' && price && volume && !isNaN(price) && !isNaN(volume)) {
          setAmount((parseFloat(price) * parseFloat(volume)).toFixed(2));
        } else if (mode === 'Amount' && price && amount && !isNaN(price) && !isNaN(amount)) {
          setVolume((parseFloat(amount) / parseFloat(price)).toFixed(2));
        }
      }, [price, volume, amount, mode]);    


const handleEdit = () => {
  if (!branch || !selectedDate || !employee || !department || !truck || !type || !price || !mode) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }
  if (isNaN(miles) || isNaN(price) || isNaN(volume) || isNaN(amount)) {
    alert('กรุณากรอกข้อมูลตัวเลขให้ถูกต้อง');
    return;
  }
  if (branch === 'สาขาภายนอก โปรดระบุ' && !description) {
    alert('กรุณากรอกข้อมูลสาขาภายนอก');
    return;
  } else if (branch !== 'สาขาภายนอก โปรดระบุ' && !tank) {
    alert('กรุณาเลือก tank');
    return;
  }

  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, CODE: manualCode , 
            DATE: formatDateTime(selectedDate),
            BRANCH: branch,
            EMPLOYEE: employee,
            DEPARTMENT: department,
            TRUCK: truck,
            TYPE: type,
            MILES: miles,
            ROUTE: route,
            DESCRIPTION: description,
            TANK: tank,
            PRICE: price,
            MODE: mode,
            VOLUME: volume,
            AMOUNT: amount,
        } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPT_JobAssignment || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setManualCode(targetUser.CODE);
    setBranch(targetUser.BRANCH || '');
    setSelectedDate(targetUser.DATE ? new Date(targetUser.DATE.replace(/,/g, 'T')) : '');
    setEmployee(targetUser.EMPLOYEE || '');
    setDepartment(targetUser.DEPARTMENT || '');
    setTruck(targetUser.TRUCK || '');
    setType(targetUser.TYPE || '');
    setMiles(targetUser.MILES);
    setRoute(targetUser.ROUTE || '');
    setDescription(targetUser.DESCRIPTION);
    setTank(targetUser.TANK || '');
    setPrice(targetUser.PRICE);
    setMode(targetUser.MODE || '');
    setVolume(targetUser.VOLUME);
    setAmount(targetUser.AMOUNT);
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

  return (
    <CCardBody>
       {/* แสดง CODE ที่ถูกเลือก */}{/*}
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'DATE', label: 'DATE', _style: { width: '180px' } },
          { key: 'BRANCH', label: 'STATION', _style: { width: 'auto' }},
          { key: 'DESCRIPTION', label: 'DESCRIPTION', _style: { width: '160px' }},
          { key: 'EMPLOYEE', label: 'EMPLOYEE', _style: { width: '150px' }},
          { key: 'DEPARTMENT', label: 'DEPARTMENT', _style: { width: '150px' }},
          { key: 'TRUCK', label: 'TRUCK', _style: { width: '110px' }},
          { key: 'TYPE', label: 'TYPE', _style: { width: '130px' }},
          { key: 'MILES', label: 'MILES (KM)', _style: { width: '90px' }},
          { key: 'ROUTE', label: 'ROUTE', _style: { width: '160px' }},
          { key: 'PRICE', label: 'PRICE (BAHT/L)', _style: { width: '110px' } },
          { key: 'VOLUME', label: 'VOLUME (L)', _style: { width: '130px' } },
          { key: 'AMOUNT', label: 'AMOUNT (BAHT)', _style: { width: '110px' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px' }, filter: false, sorter: false },
          
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
        scopedColumns={{
          select: (item) => (
            <td>{/*
              <CFormCheck
                id={`checkbox${item.id}`} 
                checked={selected.includes(item.CODE)}
                onChange={(e) => check(e, item.CODE)}
              />*/}
            </td>
          ),
          MILES: (item) => <td>{formatNumber(item.MILES,true)}</td>,
          PRICE: (item) => <td>{formatNumber(item.PRICE)}</td>,
          VOLUME: (item) => <td>{formatNumber(item.VOLUME)}</td>,
          AMOUNT: (item) => <td>{formatNumber(item.AMOUNT)}</td>,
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT FUELING MANUAL</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                {branchList.map((branchName) => (
                  <option key={branchName} value={branchName}>{branchName}</option>
                ))}
              </CFormSelect>
              {branch === 'สาขาภายนอก โปรดระบุ' && 
            <span style={{ display: 'flex', alignItems: 'center' , marginBottom: '0' }}>
              <CFormLabel style={{ width: '147px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder="กรอกสาขาที่ไปเติมน้ำมัน" />
            </span>}
            {branch !== 'สาขาภายนอก โปรดระบุ' && 
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '0' }}>
              <CFormLabel style={{ width: '147px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK SELECT :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '290px' }}>
                <option value="" disabled>เลือกแทงค์</option>
                  <option value="Tank01 - Dispenser01 - Nozzle#1">Tank01 - Dispenser01 - Nozzle#1</option>
                  <option value="Tank01 - Dispenser01 - Nozzle#2">Tank01 - Dispenser01 - Nozzle#2</option>
                  <option value="Tank01 - Dispenser02 - Nozzle#1">Tank01 - Dispenser02 - Nozzle#1</option>      
              </CFormSelect>
            </div>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '100px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px' , fontWeight: '500' }}>FUEL DATE :</CFormLabel>
              <CDatePicker
                value={selectedDate}
                onDateChange={(date) => setSelectedDate(date)}
                locale="th-TH"
                portal={false}
                timepicker={true}
                inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date() )}
                inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss' )}
                date={formatDateTime(selectedDate)}
              />
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>EMPLOYEE :</CFormLabel>
              <CFormSelect value={employee} onChange={(e) => setEmployee(e.target.value)} style={{ width: '235px' }}>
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
              </CFormSelect>
              <CFormLabel style={{ width: '133px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={department} onChange={(e) => setDepartment(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกแผนก</option>
                  <option value="คลังสินค้า">คลังสินค้า</option>
                  <option value="ขนส่ง">ขนส่ง</option>
                  <option value="ซ่อมบำรุง">ซ่อมบำรุง</option>
                  <option value="ลานตู้">ลานตู้</option>
                  <option value="ความปลอดภัย">ความปลอดภัย</option>
                  <option value="โลจิสติกส์">โลจิสติกส์</option>         
              </CFormSelect>
            </div> 


            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TRUCK :</CFormLabel>
              <CFormSelect value={truck} onChange={(e) => setTruck(e.target.value)} style={{ width: '235px', marginRight: '-20px'  }} >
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
              <CFormLabel style={{ width: '92px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TYPE :</CFormLabel>
              <CFormSelect value={type} onChange={(e) => setType(e.target.value)} style={{ width: '262px' }} disabled={true}>
                <option value="" disabled>เลือกประเภทรถ</option>
                  <option value="รถบรรทุก10ล้อ">รถบรรทุก10ล้อ</option>
                  <option value="รถปิคอัพ">รถปิคอัพ</option>
                  <option value="รถบรรทุก8ล้อง">รถบรรทุก8ล้อ</option>
                  <option value="รถกระบะ">รถกระบะ</option>
                  <option value="รถบรรทุก6ล้อ">รถบรรทุก6ล้อ</option>
              </CFormSelect>
            </div>


            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>MILES :</CFormLabel>
              <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '190px' }} placeholder="กรอกเลขไมล์รถ" />
              <CFormLabel style={{ width: '30px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM</CFormLabel>
              <CFormLabel style={{ width: '90px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ROUTE :</CFormLabel>
              <CFormSelect value={route} onChange={(e) => setRoute(e.target.value)} style={{ width: '250px' }}>
                <option value="" disabled>เลือกเส้นทาง</option>
                  <option value="ไม่กำหนดเส้นทาง">ไม่กำหนดเส้นทาง</option>
                  <option value="กรุงเทพมหานคร-นครพนม">กรุงเทพมหานคร-นครพนม</option>
                  <option value="กรุงเทพมหานคร-ศรีสะเกษ">กรุงเทพมหานคร-ศรีสะเกษ</option>
                  <option value="สมุทรปราการ-แม่ฮ่องสอน">สมุทรปราการ-แม่ฮ่องสอน</option>
                  <option value="นครปฐม-กระบี่">นครปฐม-กระบี่</option>
              </CFormSelect>
            </div>

            
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PRICE :</CFormLabel>
              <CFormInput type="text" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '150px' }} placeholder="ราคาน้ำมันต่อลิตร" disabled={branch!=='สาขาภายนอก โปรดระบุ'}/>
              <CFormLabel style={{ width: '70px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BAHT/L </CFormLabel>
              <CFormLabel style={{ width: '82px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>Mode :</CFormLabel>
              <CFormSelect value={mode} onChange={(e) => setMode(e.target.value)} style={{ width: '260px' }}>
                <option value="" disabled>เลือก Mode</option>
                  <option value="Volume">Volume</option>
                  <option value="Amount">Amount</option>         
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>VOLUME :</CFormLabel>
              <CFormInput type="text" value={mode==='Amount'? formatNumber(volume) : volume} onChange={(e) => setVolume(e.target.value)} style={{ width: '200px' }} placeholder="กรอกปริมาณน้ำมันที่เติมไป" disabled={mode==='Amount'}/>
              <CFormLabel style={{ width: '25px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>L</CFormLabel>
              <CFormLabel style={{ width: '103px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>AMOUNT :</CFormLabel>
              <CFormInput type="text" value={mode==='Volume'? formatNumber(amount) : amount} onChange={(e) => setAmount(e.target.value)} style={{ width: '180px' }} placeholder="เงินที่ใช้เติมทั้งหมด" disabled={mode==='Volume'}/>
              <CFormLabel style={{ width: '55px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BAHT</CFormLabel>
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
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE FUELING MANUAL</CModalTitle>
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
