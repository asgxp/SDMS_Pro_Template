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
  const [ctlCode, setCTLCode] = useState('');
  const [ctlName, setCTLName] = useState('');
  const [branch, setBranch] = useState('');
  const [ptsmod, setPtsMod] = useState('');
  const [ptsID, setPtsID] = useState('');
  const [comport, setComport] = useState('');
  const [address, setAddress] = useState('');
  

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
  //ส่วนทำค่า NULL ใหเ PTSID และ Comport
  let newPtsID = ptsID.trim();
  let newComport = comport;
  if (ptsmod === 'Websocket') {
    newComport = 'NULL';
  }
  if (ptsmod === 'Comport') {
    newPtsID = 'NULL';
  }
  //ส่วน handle error
  if (!ctlCode.trim()) {
    alert("กรุณากรอก CODE");
    return;
  }
  if (!ctlName.trim()) {
    alert("กรุณากรอกชื่อหัวจ่าย");
    return;
  }
  if (!branch.trim()) {
    alert("กรุณาเลือกสาขา");
    return;
  }
  if (!ptsmod.trim()) {
    alert("กรุณาเลือก PTS MOD");
    return;
  }
  if (!address.trim()) {
    alert("กรุณาระบุที่อยู่");
    return;
  }
  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, DISPENSER: ctlName, CODE: ctlCode , BRANCH: branch , PTS_MOD: ptsmod , PTS_ID: newPtsID , COMPORT: newComport , ADDRESS: address } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

  const openEditModal = (user) => {
    setUserToEdit(user);
    setCTLCode(user.CODE);
    setCTLName(user.DISPENSER);
    setBranch(user.BRANCH || '');
    setPtsMod(user.PTS_MOD || '');
    setPtsID(user.PTS_ID === 'NULL' ? '': user.PTS_ID);
    setComport(user.COMPORT === 'NULL' ? '': user.COMPORT);
    setAddress(user.ADDRESS);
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
          { key: 'DISPENSER', label: 'DISPENSER', _style: { width: 'auto'} },
          { key: 'BRANCH', label: 'BRANCH', _style: { width: 'auto'} },
          { key: 'PTS_MOD', label: 'PTS_MOD', _style: { width: '150px'} },
          { key: 'PTS_ID', label: 'PTS_ID', _style: { width: '130px'} },
          { key: 'COMPORT', label: 'COMPORT', _style: { width: '130px'} },
          { key: 'ADDRESS', label: 'ADDRESS', _style: { width: '230px'} },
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT CONTROLLER</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CODE :</CFormLabel>
            <CFormInput type="text" value={ctlCode} onChange={(e) => setCTLCode(e.target.value)} style={{ width: '200px' }}/>
          </div>
         
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>DISPENSER :</CFormLabel>
            <CFormInput type="text" value={ctlName} onChange={(e) => setCTLName(e.target.value)} style={{ width: '200px' }}/>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="">เลือกสาขา</option>
                  <option value='สาขาปตท.สุขุมวิท'>สาขาปตท.สุขุมวิท</option>
                  <option value='สาขาบางจาก เพลินจิต'>สาขาบางจาก เพลินจิต</option>
                  <option value='สาขาเชลล์ สีลม'>สาขาเชลล์ สีลม</option>
                  <option value='สาขาเอสโซ่ พระราม9'>สาขาเอสโซ่ พระราม9</option>
                  <option value='สาขาคาลเท็กซ์ เจริญกรุง'>สาขาคาลเท็กซ์ เจริญกรุง</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
            </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS_MOD :</CFormLabel>
            <CFormSelect value={ptsmod} onChange={(e) => setPtsMod(e.target.value)} style={{ width: '200px'}} >
              <option value="">เลือก PTS_Mod</option>
                <option value="Comport">Comport</option>
                <option value="Websocket">Websocket</option>
            </CFormSelect>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>PTS_ID :</CFormLabel>
            <CFormInput type="text" value={ptsID} onChange={(e) => setPtsID(e.target.value)} style={{ width: '200px' }} disabled={ptsmod === 'Comport'}/>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>COMPORT :</CFormLabel>
            <CFormSelect value={comport} onChange={(e) => setComport(e.target.value)} style={{ width: '200px'}} disabled={ptsmod === 'Websocket'}>
              <option value="">เลือก Port</option>
                <option value="Com1">Com1</option>
                <option value="Com2">Com2</option>
                <option value="Com3">Com3</option>
                <option value="Com4">Com4</option>
                <option value="Com5">Com5</option>
                <option value="Com6">Com6</option>
            </CFormSelect>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>ADDRESS :</CFormLabel>
            <CFormTextarea value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }}/>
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
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE CONTROLLER</CModalTitle>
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




