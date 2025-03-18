import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [nozzleCode, setNozzleCode] = useState('');
  const [nozzleName, setNozzleName] = useState('');
  const [ptsCode, setPtsCode] = useState('');
  const [fillmode, setFillMode] = useState('');
  const [pump, setPump] = useState('');
  const [nozzat, setNozzAt] = useState('');
  const [authmode, setAuthMode] = useState('');
  const [tank, setTank] = useState('');
  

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
  let newPump = pump.trim()
  let newNozzAt = nozzat.trim()
  if (authmode === 'IDLE') {
    newPump = 'NULL'
    newNozzAt = 'NULL'
  }
  //ส่วน handle error
  if (!nozzleCode.trim()) {
    alert("กรุณากรอก CODE");
    return;
  }
  if (!nozzleName.trim()) {
    alert("กรุณากรอกชื่อหัวจ่าย");
    return;
  }
  if (!tank.trim()) {
    alert("กรุณาเลือกถัง");
    return;
  }
  if (!ptsCode.trim()) {
    alert("กรุณาเลือก PTS");
    return;
  }
  if (!fillmode.trim()) {
    alert("กรุณาเลือก Fill Mode");
    return;
  }
  if (!authmode.trim()) {
    alert("กรุณาเลือก Authorize Mode");
    return;
  }
  
  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, NAME: nozzleName, CODE: nozzleCode , TANK: tank , PTS_CODE: ptsCode , FILL_MODE: fillmode, AUTHORIZE_MODE: authmode , PUMP: newPump , NOZZLE_AT: newNozzAt, } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

  const openEditModal = (user) => {
    setUserToEdit(user);
    setNozzleCode(user.CODE);
    setNozzleName(user.NAME);
    setTank(user.TANK);
    setPtsCode(user.PTS_CODE || '');
    setFillMode(user.FILL_MODE || '');
    setAuthMode(user.AUTHORIZE_MODE || '');
    setPump(user.PUMP === 'NULL' ? '':user.PUMP);
    setNozzAt(user.NOZZLE_AT === 'NULL' ? '':user.NOZZLE_AT);
    setEditModalOpen(true);
  };

  const openDeleteModal = (id) => {
    setUserToDelete(id);
    setDeleteModalOpen(true);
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
       {/* แสดง CODE ที่ถูกเลือก */}
       <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <CBadge color="primary">{selected.length > 0 ? `Selected: ${selected.join(', ')}` : 'No selected codes'}</CBadge>
      </div>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '80px'} },
          { key: 'NAME', label: 'NAME', _style: { width: 'auto'} },
          { key: 'TANK', label: 'TANK', _style: { width: 'auto'} },
          { key: 'PTS_CODE', label: 'PTS_CODE', _style: { width: '120px'} },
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
            <td>
              <CFormCheck
                id={`checkbox${item.id}`}
                checked={selected.includes(item.CODE)}
                onChange={(e) => check(e, item.CODE)}
              />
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
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
            <CFormInput type="text" value={nozzleCode} onChange={(e) => setNozzleCode(e.target.value)} style={{ width: '200px' }}/>
          </div>
         
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NAME :</CFormLabel>
            <CFormInput type="text" value={nozzleName} onChange={(e) => setNozzleName(e.target.value)} style={{ width: '200px' }}/>
          </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>TANK :</CFormLabel>
              <CFormSelect value={tank} onChange={(e) => setTank(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือกถัง</option>
                <option value='ถังน้ำมันเบนซิน 95'>ถังน้ำมันเบนซิน 95</option>
                <option value='ถังน้ำมันดีเซล'>ถังน้ำมันดีเซล</option>
                <option value='ถังน้ำมันแก๊สโซฮอล์ 91'>ถังน้ำมันแก๊สโซฮอล์ 91</option>
                <option value='ถังน้ำมันเบนซิน 91'>ถังน้ำมันเบนซิน 91</option>
                <option value='ถังน้ำมัน E85'>ถังน้ำมัน E85</option>
                <option value='ถังน้ำมันแก๊สโซฮอล์ E20'>ถังน้ำมันแก๊สโซฮอล์ E20</option>
                <option value='ถังน้ำมันเบนซิน 95 สำรอง'>ถังน้ำมันเบนซิน 95 สำรอง</option>
                <option value='ถังน้ำมันแก๊สโซฮอล์ 95'>ถังน้ำมันแก๊สโซฮอล์ 95</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS Code :</CFormLabel>
              <CFormSelect value={ptsCode} onChange={(e) => setPtsCode(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก PTS</option>
                <option value='PT001'>PT001</option>
                <option value='PT002'>PT002</option>
                <option value='PT003'>PT003</option>
                <option value='PT004'>PT004</option>
                <option value='PT005'>PT005</option>
                <option value='PT006'>PT006</option>
                <option value='PT007'>PT007</option>
                <option value='PT008'>PT008</option>
                <option value='PT009'>PT009</option>
                <option value='PT010'>PT010</option>
                <option value='PT011'>PT011</option>
                <option value='PT012'>PT012</option>
                <option value='PT013'>PT013</option>
                <option value='PT014'>PT014</option>
                <option value='PT015'>PT015</option>
                <option value='PT016'>PT016</option>
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>FILL_MODE :</CFormLabel>
              <CFormSelect value={fillmode} onChange={(e) => setFillMode(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก FILL_MODE</option>
                <option value="VOLUME">VOLUME</option>
                <option value="AMOUNT">AMOUNT</option>
                <option value="SYSTEM">SYSTEM</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>AUTH_MODE :</CFormLabel>
              <CFormSelect value={authmode} onChange={(e) => setAuthMode(e.target.value)} style={{ width: '200px' }}>
              <option value="">เลือก AUTH_MODE</option>
                <option value="IDLE">IDLE</option>
                <option value="AUTO">AUTO</option>
                <option value="NOZZLE">NOZZLE</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PUMP :</CFormLabel>
              <CFormSelect value={pump} onChange={(e) => setPump(e.target.value)} style={{ width: '200px' }} disabled={authmode === 'IDLE'}>
              <option value="">เลือก Pump</option>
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
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NOZZLE_AT :</CFormLabel>
              <CFormSelect value={nozzat} onChange={(e) => setNozzAt(e.target.value)} style={{ width: '200px' }} disabled={authmode === 'IDLE'}>
              <option value="">Nozzle-At</option>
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




