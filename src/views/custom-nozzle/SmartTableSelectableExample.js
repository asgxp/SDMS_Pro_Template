import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [nozzleCode, setNozzleCode] = useState('');
  const [nozzleName, setNozzleName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [fillmode, setFillMode] = useState('');
  const [pump, setPump] = useState('');
  const [nozzat, setNozzAt] = useState('');
  const [authmode, setAuthMode] = useState('');
  const [tank, setTank] = useState('');
  const [dispenser, setDispenser] = useState('');
  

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
  //ส่วน handle error
  if (!nozzleCode.trim()) {
    alert("กรุณากรอก CODE");
    return;
  }
  if (!nozzleName.trim()) {
    alert("กรุณากรอกชื่อหัวจ่าย");
    return;
  }
  if (!ctlCode.trim()) {
    alert("กรุณาเลือก CTL");
    return;
  }
  if (!tank.trim()) {
    alert("กรุณาเลือกแทงค์");
    return;
  }
  if (!dispenser.trim()) {
    alert("กรุณาเลือกตู้จ่าย");
    return;
  }
  if (!fillmode.trim()) {
    alert("กรุณาเลือก fill mode");
    return;
  }
  if (!authmode.trim()) {
    alert("กรุณาเลือก authorize mode");
    return;
  }
  if (!pump.trim()) {
    alert("กรุณาเลือกมือจ่าย");
    return;
  }
  if (!nozzat.trim()) {
    alert("กรุณาเลือกราคาที่ใช้");
    return;
  }
  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, NAME: nozzleName, CODE: nozzleCode , TANK: tank , DISPENSER: dispenser , CTL_CODE: ctlCode , FILL_MODE: fillmode, AUTHORIZE_MODE: authmode , PUMP: pump , NOZZLE_AT: nozzat, } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPS_Nozzle || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setNozzleCode(targetUser.CODE);
    setNozzleName(targetUser.NAME);
    setCtlCode(targetUser.CTL_CODE || '');
    setTank(targetUser.TANK);
    setDispenser(targetUser.DISPENSER || '');
    setFillMode(targetUser.FILL_MODE || '');
    setAuthMode(targetUser.AUTHORIZE_MODE || '');
    setPump(targetUser.PUMP === 'NULL' ? '':targetUser.PUMP);
    setNozzAt(targetUser.NOZZLE_AT === 'NULL' ? '':targetUser.NOZZLE_AT);
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPS_Nozzle?.includes('D')) {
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
          { key: 'CODE', label: 'CODE', _style: { width: '80px'} },
          { key: 'NAME', label: 'NAME', _style: { width: 'auto'} },
          { key: 'CTL_CODE', label: 'CTL_CODE', _style: { width: '120px'} },
          { key: 'TANK', label: 'TANK', _style: { width: 'auto'} },
          { key: 'FILL_MODE', label: 'FILL MODE', _style: { width: '120px'} },
          { key: 'AUTHORIZE_MODE', label: 'AUTHORIZE MODE', _style: { width: '120px'} },
          { key: 'PUMP', label: 'PUMP', _style: { width: '100px'} },
          { key: 'NOZZLE_AT', label: 'NOZZLE AT', _style: { width: '90px'} },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px' , flexShrink: 0},sorter: false, }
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


      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT NOZZLE</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE :</CFormLabel>
            <CFormInput type="text" value={nozzleCode} onChange={(e) => setNozzleCode(e.target.value)} style={{ width: '200px' }}/>
          </div>
         
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NAME :</CFormLabel>
            <CFormInput type="text" value={nozzleName} onChange={(e) => setNozzleName(e.target.value)} style={{ width: '240px' }}/>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CTL Code :</CFormLabel>
              <CFormSelect value={ctlCode} onChange={(e) => setCtlCode(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือก CTL</option>
                <option value='CTL01'>CTL01</option>
                <option value='CTL02'>CTL02</option>
                <option value='CTL03'>CTL03</option>
                <option value='CTL04'>CTL04</option>
                <option value='CTL05'>CTL05</option>
                <option value='CTL06'>CTL06</option>
                <option value='CTL07'>CTL07</option>
                <option value='CTL08'>CTL08</option>

              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '160px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '240px' }}>
              <option value="" disabled>เลือกแทงค์</option>
                <option value='แทงค์น้ำมันเบนซิน 95'>แทงค์น้ำมันเบนซิน 95</option>
                <option value='แทงค์น้ำมันดีเซล'>แทงค์น้ำมันดีเซล</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ 91'>แทงค์น้ำมันแก๊สโซฮอล์ 91</option>
                <option value='แทงค์น้ำมันเบนซิน 91'>แทงค์น้ำมันเบนซิน 91</option>
                <option value='แทงค์น้ำมัน E85'>แทงค์น้ำมัน E85</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ E20'>แทงค์น้ำมันแก๊สโซฮอล์ E20</option>
                <option value='แทงค์น้ำมันเบนซิน 95 สำรอง'>แทงค์น้ำมันเบนซิน 95 สำรอง</option>
                <option value='แทงค์น้ำมันแก๊สโซฮอล์ 95'>แทงค์น้ำมันแก๊สโซฮอล์ 95</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DISPENSER :</CFormLabel>
              <CFormSelect value={dispenser} onChange={(e) => setDispenser(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือกตู้จ่าย</option>
                <option value='DISPENSER#1'>DISPENSER#1</option>
                <option value='DISPENSER#2'>DISPENSER#2</option>
                <option value='DISPENSER#3'>DISPENSER#3</option>
                <option value='DISPENSER#4'>DISPENSER#4</option>
                <option value='DISPENSER#5'>DISPENSER#5</option>
                <option value='DISPENSER#6'>DISPENSER#6</option>
                <option value='DISPENSER#7'>DISPENSER#7</option>
                <option value='DISPENSER#8'>DISPENSER#8</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FILL_MODE :</CFormLabel>
              <CFormSelect value={fillmode} onChange={(e) => setFillMode(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือก FILL_MODE</option>
                <option value="VOLUME">VOLUME</option>
                <option value="AMOUNT">AMOUNT</option>
                <option value="SYSTEM">SYSTEM</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>AUTH_MODE :</CFormLabel>
              <CFormSelect value={authmode} onChange={(e) => setAuthMode(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือก AUTH_MODE</option>
                <option value="IDLE">IDLE</option>
                <option value="AUTO">AUTO</option>
                <option value="NOZZLE">NOZZLE</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PUMP_ID :</CFormLabel>
              <CFormSelect value={pump} onChange={(e) => setPump(e.target.value)} style={{ width: '200px' }} >
              <option value="" disabled>เลือก PumpId</option>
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
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>NOZZLE_AT :</CFormLabel>
              <CFormSelect value={nozzat} onChange={(e) => setNozzAt(e.target.value)} style={{ width: '200px' }} >
              <option value="" disabled>Nozzle-At</option>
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
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={handleEdit}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white',height:'42px' }} className="position-relative">
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE NOZZLE</CModalTitle>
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




