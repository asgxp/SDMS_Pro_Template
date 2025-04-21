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
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [receiptHead, setReceiptHead] = useState('');
  const [receiptEnd, setReceiptEnd] = useState('');
  const [system, setSystem] = useState('');
  const [nozzle, setNozzle] = useState('');
  const [reset, setReset] = useState('');
  const [newJob, setNewJob] = useState('');
  const [confirm, setConfirm] = useState('');
  const [cancel, setCancel] = useState('');
  const [miles, setMiles] = useState('');
  const [expire, setExpire] = useState('')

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
  if (!branchName.trim()) {
    alert("กรุณากรอกชื่อสาขา");
    return;
  }
  if (!system.trim()) {
    alert("กรุณาเลือก System")
    return;
  }
  if (!miles.trim()) {
    alert("กรุณาเลือกว่าบันทึกเลขไมล์โดยใคร")
    return;
  }
  if (!expire.trim()) {
    alert("กรุณากำหนดระยะเวลาหมดอายุ")
    return;
  }
  if (isNaN(expire)) {
    alert("กรุณากำหนดระยะเวลาหมดอายุเป็นตัวเลข")
    return;
  }
  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, NAME: branchName, CODE: branchCode , DESCRIPTION: description,
            ADDRESS: address,
            RECEIPT_HEAD: receiptHead,
            RECEIPT_END: receiptEnd,
            SYSTEM: system,
            NOZZLE: nozzle,
            RESET: reset,
            NEWJOB: newJob,
            CONFIRM: confirm,
            CANCEL: cancel,
            MILES: miles,
            EXPIRE: expire } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPM_Branch || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setBranchCode(targetUser.CODE);
    setBranchName(targetUser.NAME);
    setDescription(targetUser.DESCRIPTION);
    setAddress(targetUser.ADDRESS)
    setReceiptHead(targetUser.RECEIPT_HEAD);
    setReceiptEnd(targetUser.RECEIPT_END);
    setSystem(targetUser.SYSTEM || '');
    setNozzle(targetUser.NOZZLE || '');
    setReset(targetUser.RESET || '');
    setNewJob(targetUser.NEWJOB || '');
    setConfirm(targetUser.CONFIRM || '');
    setCancel(targetUser.CANCEL || '');
    setMiles(targetUser.MILES || '');
    setExpire(targetUser.EXPIRE);
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPM_Branch?.includes('D')) {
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
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'NAME', label: 'NAME', _style: { width: 'auto' }},
          { key: 'DESCRIPTION', label: 'DESCRIPTION', _style: { width: 'auto' }},
          { key: 'ADDRESS', label: 'ADDRESS', _style: { width: 'auto' }},
          { key: 'SYSTEM', label: 'SYSTEM', _style: { width: '120px' }},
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


      <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT BRANCH</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormInput type="text" value={branchName} onChange={(e) => setBranchName(e.target.value)} style={{ width: '210px' }} placeholder="กรอกชื่อสาขา" />
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '23px', fontWeight: '500' }}>RECEIPT_HEAD :</CFormLabel>
              <CFormInput type="text" value={receiptHead} onChange={(e) => setReceiptHead(e.target.value)} style={{ width: '170px' }} placeholder="กรอกหัวใบเสร็จ" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '210px' }} placeholder="รายละเอียดสาขา" />
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '14px', fontWeight: '500' }}>RECEIPT_END :</CFormLabel>
              <CFormTextarea type="text" value={receiptEnd} onChange={(e) => setReceiptEnd(e.target.value)} style={{ width: '180px' }} placeholder="กรอกท้ายใบเสร็จ" />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>ADDRESS :</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '210px' }} placeholder="กรอกที่อยู่สาขา" />
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', marginLeft: '-25px' , fontWeight: '500' }}>SYSTEM :</CFormLabel>
              <CFormSelect value={system} onChange={(e) => setSystem(e.target.value)} style={{ width: '217px' }}>
                <option value="" disabled>เลือกระบบที่ใช้</option>
                  <option value="SDMS">SDMS</option>
                  <option value="POS">POS</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>CHANGE NOZZLE :</CFormLabel>
              <CFormSelect value={nozzle} onChange={(e) => setNozzle(e.target.value)} style={{ width: '210px' }}>
              <option value="" disabled>เลือกมือจ่าย</option>
                  <option value="Admin">Admin</option>
                  <option value="Kiosk">Kiosk</option>
                  <option value="All">All</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '-7px', fontWeight: '500' }}>JOB RESET :</CFormLabel>
              <CFormSelect value={reset} onChange={(e) => setReset(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>การแตะบัตรใหม่</option>
                  <option value="Allowed">Allowed</option>
                  <option value="Not-Allowed">Not-Allowed</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>


            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>CREATE NEWJOB :</CFormLabel>
              <CFormSelect value={newJob} onChange={(e) => setNewJob(e.target.value)} style={{ width: '210px' }}>
                <option value="" disabled>การสร้างงานใหม่</option>
                  <option value="Kiosk">Kiosk</option>
                  <option value="Admin">Admin</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px', marginLeft: '10px', fontWeight: '500' }}>CONFIRM MODE :</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(e.target.value)} style={{ width: '165px' }}>
                <option value="" disabled>รูปแบบการแตะบัตร</option>
                  <option value="รถ">รถ</option>
                  <option value="คนขับ">คนขับ</option>
                  <option value="รถ-คนขับ">รถ-คนขับ</option>
                  <option value="คนขับ-รถ">คนขับ-รถ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>


            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '20px', fontWeight: '500' }}>FUELING CANCEL :</CFormLabel>
              <CFormSelect value={cancel} onChange={(e) => setCancel(e.target.value)} style={{ width: '210px' }}>
                <option value="" disabled>การยกเลิกการเติม</option>
                  <option value="Allowed">Allowed</option>
                  <option value="Not-Allowed">Not-Allowed</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '13px', fontWeight: '500' }}>CHECK MILES :</CFormLabel>
              <CFormSelect value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '185px' }}>
                <option value="" disabled>การบันทึกไมล์</option>
                <option value="No-need">No-need</option>
                  <option value="Admin">Admin</option>
                  <option value="Kiosk">Kiosk</option>
                  <option value="All">All</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>



            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '40px', fontWeight: '500' }}>JOB EXPIRE :</CFormLabel>
              <CFormInput type="text" value={expire} onChange={(e) => setExpire(e.target.value)} style={{ width: '70px' }} placeholder="กำหนดเวลาหมดอายุ" />
              <CFormLabel style={{ width: '40px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , marginLeft: '0px', fontWeight: '500' }}>SEC</CFormLabel>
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
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE BRANCH</CModalTitle>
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
