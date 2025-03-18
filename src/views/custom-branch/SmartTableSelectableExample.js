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
  const [branchCode, setBranchCode] = useState('');
  const [branchName, setBranchName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [receiptHead, setReceiptHead] = useState('');
  const [receiptEnd, setReceiptEnd] = useState('');
  const [system, setSystem] = useState('');
  const [nozzle, setNozzle] = useState('');
  const [reset, setReset] = useState('');
  const [continues, setContinues] = useState('');
  const [newJob, setNewJob] = useState('');
  const [confirm, setConfirm] = useState('');
  const [cancel, setCancel] = useState('');
  const [miles, setMiles] = useState('');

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
  if (!address.trim()) {
    alert("กรุณากรอกที่อยู๋");
    return;
  }
  if (!system.trim()) {
    alert("กรุณาเลือกระบบ");
    return;
  }
  if (!nozzle.trim()) {
    alert("อนุญาตแก้ไข nozzle หรือไม่");
    return;
  }
  if (!reset.trim()) {
    alert("สามารถแตะบัตรใหม่ได้หรือไม่");
    return;
  }
  if (!continues.trim()) {
    alert("สามารถเติมต่อได้หรือไม่");
    return;
  }
  if (!newJob.trim()) {
    alert("เลือกโหมดสร้าง Job");
    return;
  }
  if (!confirm.trim()) {
    alert("เลือกรูปแบบการแตะบัตร");
    return;
  }
  if (!cancel.trim()) {
    alert("อนุญาตให้ cancel การเติมได้หรือไม่");
    return;
  }
  if (!miles.trim()) {
    alert("เลือกรูปแบบการบันทึกเลขไมล์");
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
            CONTINUE: continues,
            NEWJOB: newJob,
            CONFIRM: confirm,
            CANCEL: cancel,
            MILES: miles, } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

  const openEditModal = (user) => {
    setUserToEdit(user);
    setBranchCode(user.CODE);
    setBranchName(user.NAME);
    setDescription(user.DESCRIPTION);
    setAddress(user.ADDRESS)
    setReceiptHead(user.RECEIPT_HEAD);
    setReceiptEnd(user.RECEIPT_END);
    setSystem(user.SYSTEM || '');
    setNozzle(user.NOZZLE || '');
    setReset(user.RESET || '');
    setContinues(user.CONTINUE || '');
    setNewJob(user.NEWJOB || '');
    setConfirm(user.CONFIRM || '');
    setCancel(user.CANCEL || '');
    setMiles(user.MILES || '');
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT BRANCH</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>BRANCH :</CFormLabel>
              <CFormInput type="text" value={branchName} onChange={(e) => setBranchName(e.target.value)} style={{ width: '200px' }} />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>DESCRIPTION :</CFormLabel>
              <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>ADDRESS :</CFormLabel>
              <CFormTextarea type="text" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }} />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>RECEIPT_HEAD :</CFormLabel>
              <CFormInput type="text" value={receiptHead} onChange={(e) => setReceiptHead(e.target.value)} style={{ width: '200px' }} />
            </div> 

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>RECEIPT_END :</CFormLabel>
              <CFormTextarea type="text" value={receiptEnd} onChange={(e) => setReceiptEnd(e.target.value)} style={{ width: '200px' }} />
            </div>
     
            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>SYSTEM :</CFormLabel>
              <CFormSelect value={system} onChange={(e) => setSystem(e.target.value)} style={{ width: '200px' }}>
                <option value="">เลือกระบบที่ใช้</option>
                  <option value="SDMS">SDMS</option>
                  <option value="POS">POS</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NOZZLE :</CFormLabel>
              <CFormSelect value={nozzle} onChange={(e) => setNozzle(e.target.value)} style={{ width: '200px' }}>
                <option value="">รูปแบบแก้ Nozzle</option>
                  <option value="อนุญาตแก้ไข">อนุญาตแก้ไข</option>
                  <option value="ไม่อนุญาต">ไม่อนุญาต</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>RESET :</CFormLabel>
              <CFormSelect value={reset} onChange={(e) => setReset(e.target.value)} style={{ width: '200px' }}>
                <option value="">อนุญาตแตะบัตรใหม่</option>
                  <option value="แตะบัตรเติมใหม่ได้">แตะบัตรเติมใหม่ได้</option>
                  <option value="ไม่อนุญาต">ไม่อนุญาต</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>JOB CONTINUE :</CFormLabel>
              <CFormSelect value={continues} onChange={(e) => setContinues(e.target.value)} style={{ width: '200px' }}>
                <option value="">การอนุญาตเติมต่อ</option>
                  <option value="อนุญาตเติมต่อ">อนุญาตเติมต่อ</option>
                  <option value="ไม่อนุญาต">ไม่อนุญาต</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>NEWJOB :</CFormLabel>
              <CFormSelect value={newJob} onChange={(e) => setNewJob(e.target.value)} style={{ width: '200px' }}>
                <option value="">การสร้างงานใหม่</option>
                  <option value="สั่งผ่าน KIOSK ได้">สั่งผ่าน KIOSK ได้</option>
                  <option value="Admin เท่านั้น">Admin เท่านั้น</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CONFIRM :</CFormLabel>
              <CFormSelect value={confirm} onChange={(e) => setConfirm(e.target.value)} style={{ width: '200px' }}>
                <option value="">รูปแบบการแตะบัตร</option>
                  <option value="รถ">รถ</option>
                  <option value="คนขับ">คนขับ</option>
                  <option value="รถ-คนขับ">รถ-คนขับ</option>
                  <option value="คนขับ-รถ">คนขับ-รถ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CANCEL :</CFormLabel>
              <CFormSelect value={cancel} onChange={(e) => setCancel(e.target.value)} style={{ width: '200px' }}>
                <option value="">การยกเลิกการเติม</option>
                  <option value="อนุญาตให้ยกเลิก">อนุญาตให้ยกเลิก</option>
                  <option value="ห้ามยกเลิกการเติม">ห้ามยกเลิกการเติม</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' }}>CHECK MILES :</CFormLabel>
              <CFormSelect value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '200px' }}>
                <option value="">การบันทึกไมล์</option>
                  <option value="ไม่จำเป็น">ไม่จำเป็น</option>
                  <option value="Admin">Admin</option>
                  <option value="คนขับ">คนขับ</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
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
