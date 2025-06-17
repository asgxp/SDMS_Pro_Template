import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import MultiSelect from './MultiSelect';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [truckCode, setTruckCode] = useState('');
  const [truckName, setTruckName] = useState('');
  const [type, setType] = useState('');
  const [limit, setLimit] = useState('');
  const [unit, setUnit] = useState('');
  const [fuel, setFuel] = useState('');
  const [miles, setMiles] = useState('');
  const [distance, setDistance] = useState('');
  const [IDCard, setIDCard] = useState('');
  const [pin, setPin] = useState('');
  const [branch, setBranch] = useState('');
  const [fuelbranch, setFuelBranch] = useState([]);

  const formatNumber = (value) => {
  const number = parseFloat(value);
  if (isNaN(number)) return value;
  return number.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  };

  const branchList = [
    "สาขาปตท.สุขุมวิท",
    "สาขาบางจาก เพลินจิต",
    "สาขาเชลล์ สีลม",
    "สาขาเอสโซ่ พระราม9",
    "สาขาคาลเท็กซ์ เจริญกรุง",
  ]

  branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร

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

const handleEdit = () => {
  if (!truckCode.trim()) {
    alert("กรุณากรอกรหัสที่ต้องการแก้ไข");
    return;
  }
  if (!truckName.trim()) {
    alert("กรุณากรอกเลขรถ");
    return;
  }
  if (!type.trim()) {
    alert("กรุณาเลือกประเภทรถ");
    return;
  }
  if (!limit.trim()) {
    alert("กรุณากรอกปริมาณน้ำมันที่เติมได้");
    return;
  }
  if (!unit.trim()) {
    alert("กรุณาเลือกหน่วย");
    return;
  }
  if (isNaN(limit)) {
    alert("กรุณากรอกปริมาณน้ำมันที่เติมได้เป็นตัวเลข");
    return;
  }
  if (!fuel.trim()) {
    alert("กรุณาเลือกประเภทน้ำมัน");
    return;
  }
  if (!miles.trim()) {
    alert("กรุณากรอกเลขไมล์");
    return;
  }
  if (isNaN(miles)) {
    alert("กรุณากรอกเลขไมล์เป็นตัวเลข");
    return;
  }

  if (!distance.trim()) {
    alert("กรุณากรอกอัตรากินน้ำมัน");
    return;
  }
  if (isNaN(distance)) {
    alert("กรุณากรอกอัตรากินน้ำมันเป็นตัวเลข");
    return;
  }
  if (!branch.trim()) {
    alert("กรุณาเลือกสาขา");
    return;
  }
  
  /*if (!fuelbranch || fuelbranch.length === 0) {
    alert("กรุณากำหนดสาขาที่สามารถเติมน้ำมันได้");
    return;
  }*/
  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, NAME: truckName, CODE: truckCode ,  TYPE: type, LIMIT: limit, UNIT: unit ,  FUEL: fuel,  MILES: miles,  DISTANCE: distance ,ID_CARD: IDCard , PIN: pin , BRANCH: branch , FUEL_BRANCH: fuelbranch} : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPM_Truck || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setTruckCode(targetUser.CODE);
    setTruckName(targetUser.NAME);
    setType(targetUser.TYPE || '');
    setLimit(targetUser.LIMIT);
    setUnit(targetUser.UNIT || '');
    setFuel(targetUser.FUEL || '');
    setMiles(targetUser.MILES);
    setDistance(targetUser.DISTANCE);
    setIDCard(targetUser.ID_CARD);
    setPin(targetUser.PIN);
    setBranch(targetUser.BRANCH || '');
    setFuelBranch(targetUser.FUEL_BRANCH || []);
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPM_Truck?.includes('D')) {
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
       {/* แสดง CODE ที่ถูกเลือก */}{/*
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>*/}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '100px' } },
          { key: 'NAME', label: 'NAME', _style: { width: '130px' }},
          { key: 'TYPE', label: 'TYPE', _style: { width: '180px' }},
          { key: 'LIMIT', label: 'LIMIT', _style: { width: '80px' }},
          { key: 'UNIT', label: 'UNIT', _style: { width: '130px' }},
          { key: 'FUEL', label: 'FUEL', _style: { width: '130px' } },
          'BRANCH',
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px' , flexShrink: 0},sorter: false, }
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
        scopedColumns={{
          select: (item) => (
            <td style={{ textAlign: 'right' }}>
              {/*<CFormCheck
                id={`checkbox${item.id}`}
                checked={selected.includes(item.CODE)}
                onChange={(e) => check(e, item.CODE)}
              />*/}
            </td>
          ),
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
          LIMIT: (item) => (
            <td style={{ textAlign: 'right' }}>
                {formatNumber(item.LIMIT)} 
            </td>
        ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT TRUCK</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE : </CFormLabel>
            <CFormInput type="text" value={truckCode} onChange={(e) => setTruckCode(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>NAME : </CFormLabel>
            <CFormInput type="text" value={truckName} onChange={(e) => setTruckName(e.target.value)} style={{ width: '200px' }}/>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TYPE :</CFormLabel>
            <CFormSelect value={type} onChange={(e) => setType(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือกประเภทรถ</option>
                <option value="รถบรรทุก10ล้อ">รถบรรทุก10ล้อ</option>
                <option value="รถปิคอัพ">รถปิคอัพ</option>
                <option value="รถบรรทุก8ล้อ">รถบรรทุก8ล้อ</option>
                <option value="รถกระบะ">รถกระบะ</option>
                <option value="รถบรรทุก6ล้อ">รถบรรทุก6ล้อ</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
            </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>LIMIT :</CFormLabel>
            <CFormInput type="text" value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: '80px' }} placeholder="ปริมาณ" />
            <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>UNIT :</CFormLabel>
            <CFormSelect value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '140px' }}>
              <option value="">เลือกหน่วย</option>
                <option value="L/DAY">L/DAY</option>
                <option value="L/MONTH">L/MONTH</option>
                <option value="L/YEAR">L/YEAR</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
            </CFormSelect>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL :</CFormLabel>
            <CFormSelect value={fuel} onChange={(e) => setFuel(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือกชนิดน้ำมัน</option>
                <option value="ดีเซล">ดีเซล</option>
                <option value="เบนซิน">เบนซิน</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
            </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>MILES : </CFormLabel>
            <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CONS. RATE :</CFormLabel>
              <CFormInput type="text" value={distance} onChange={(e) => setDistance(e.target.value)} style={{ width: '140px' }} />
              <CFormLabel style={{ width: '50px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM/L</CFormLabel>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ID_CARD : </CFormLabel>
            <CFormInput type="text" value={IDCard} onChange={(e) => setIDCard(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PIN : </CFormLabel>
            <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center'  , marginBottom: '10px'}}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกสาขา</option>
                {branchList.map((branchName) => (
                  <option key={branchName} value={branchName}>{branchName}</option>
                ))}
              </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginLeft: '10px'  }}>
            <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL STATION :</CFormLabel>
            <MultiSelect value={fuelbranch} onChange={(selectedValues) => setFuelBranch(selectedValues)} selectedValues={fuelbranch} style={{ width: '200px' }}
                options = {[
                  { value: "สาขาปตท.สุขุมวิท", label: "สาขาปตท.สุขุมวิท" },
                  { value: "สาขาบางจาก เพลินจิต", label: "สาขาบางจาก เพลินจิต" },
                  { value: "สาขาเชลล์ สีลม", label: "สาขาเชลล์ สีลม" },
                  { value: "สาขาเอสโซ่ พระราม9", label: "สาขาเอสโซ่ พระราม9" },
                  { value: "สาขาคาลเท็กซ์ เจริญกรุง", label: "สาขาคาลเท็กซ์ เจริญกรุง" }
                ]}
            />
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
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE SUPPLIER</CModalTitle>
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
