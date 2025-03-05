import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil } from '@coreui/icons';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const [selected, setSelected] = useState([]); // เก็บ id ของแถวที่ถูกเลือก
  const [modalOpen, setModalOpen] = useState(false); // State สำหรับเปิด/ปิด Modal
  const [userToDelete, setUserToDelete] = useState(null); // State สำหรับเก็บข้อมูลผู้ใช้ที่ต้องการลบ
  const [userToEdit, setUserToEdit] = useState(null); // เก็บข้อมูลของผู้ที่ต้องการแก้ไข
  const [dispCode, setDispCode] = useState(''); // ค่า DISP CODE ที่จะแก้ไข
  const [dispPTS, setDispPTS] = useState(''); // ค่า DISP NAME ที่จะแก้ไข
  const [dispName, setDispName] = useState(''); // ค่า DISP NAME ที่จะแก้ไข
  

  const check = (e, id) => {
    setSelected(prevSelected => {
      const newSelected = e.target.checked
        ? [...prevSelected, id] // ถ้าเลือกเพิ่ม id เข้าไป
        : prevSelected.filter(itemId => itemId !== id); // ถ้ายกเลิกการเลือกเอา id ออก
      return newSelected;
    });
  };

  const handleDelete = () => {
    if (userToDelete !== null) {
      setUsersData(usersData.filter(user => user.id !== userToDelete)); // ลบผู้ใช้ที่มี id ตรงกัน
      setModalOpen(false); // ปิด modal หลังจากลบ
      setUserToDelete(null); // รีเซ็ตผู้ใช้ที่ต้องการลบ
    }
  };

  const handleEdit = () => {
    if (userToEdit !== null) {
      const updatedUsers = usersData.map(user => 
        user.id === userToEdit.id 
        ? { ...user, DISP_NAME: dispName, CODE: dispCode, PTS_CODE: dispPTS } // แก้ไขข้อมูล
        : user
      );
      setUsersData(updatedUsers); // อัปเดตข้อมูลในตาราง
      closeModal(); // ปิด modal
    }
  };

  const openEditModal = (user) => {
    setUserToEdit(user); // เก็บข้อมูลที่ต้องการแก้ไข
    setDispCode(user.CODE); // กำหนดค่า DISP CODE
    setDispName(user.DISP_NAME); // กำหนดค่า DISP NAME
    setDispPTS(user.PTS_CODE || ''); // ตั้งค่า selectedPTS ด้วยค่าจาก user
    setModalOpen(true); // เปิด modal
  };

  const openDeleteModal = (id) => {
    setUserToDelete(id); // เก็บ id ของผู้ใช้ที่ต้องการลบ
    setModalOpen(true); // เปิด modal
  };

  const closeModal = () => {
    setModalOpen(false); // ปิด modal
    setUserToDelete(null); // รีเซ็ตผู้ใช้ที่ต้องการลบ
    setUserToEdit(null); //รีเซ็ตข้อมูลที่ต้องการแก้ไข
  };

  const getBadge = (status) => {
    switch (status) {
      case 'Active':
        return 'success';
      case 'Inactive':
        return 'secondary';
      case 'Pending':
        return 'warning';
      case 'Banned':
        return 'danger';
      default:
        return 'primary';
    }
  };



  const usersDataWithSelection = usersData.map((item, index) => {
    const _selected = selected.includes(item.id);
    return {
      ...item,
      _selected,
      _classes: [item._classes, _selected && 'table-selected'],
    };
  });

  return (
    <CCardBody>
      <div>Selected IDs: {JSON.stringify(selected)}</div> {/* แสดงผล ID ของแถวที่เลือก */}

      <CSmartTable
        items={usersDataWithSelection}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false },
          'CODE',
          'DISP_NAME',
          'DATE',
          'EDIT_BY',
          { key: 'EDIT', label: 'EDIT', _style: { width: '130px', textAlign: 'center'} },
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
                checked={item._selected}
                onChange={(e) => check(e, item.id)} // เปลี่ยนแปลงสถานะการเลือก
              />
              <CFormLabel variant="custom-checkbox" htmlFor={`checkbox${item.id}`} />
            </td>
          ),
          EDIT: (item) => (
            <td>
              <CButton
                color="gradient"
                size="sm"
                onClick={() => openEditModal(item)}
              >
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton 
                color="gradient" 
                size="sm" 
                className="ml-2"
                onClick={() => openDeleteModal(item.id)}
              >
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
          status: (item) => (
            <td>
              <CBadge color={getBadge(item.EDIT)}>{item.EDIT}</CBadge>
            </td>
          ),
        }}
        tableProps={{
          hover: true,
        }}
      />

     
      {/* Modal สำหรับยืนยันการลบ */}
      <CModal 
        visible={modalOpen} 
        onClose={closeModal}
        
      >
          <CModalHeader style={{ backgroundColor: userToEdit ? '#225ec4': '#dc3545' , color: 'white', padding: '10px 10px' }}>
          <CModalTitle style={{ fontSize: '17px' }}>{userToEdit ? 'EDIT DISPENSER' : 'DELETE DISPENSER'}</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {userToEdit ? (
            <CForm style={{ display: 'flex', flexDirection: 'column',alignItems: 'center', gap: '15px'}}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px'}}>
                <CFormLabel style={{ width: '120px', marginBottom: '0' }}>DISP CODE</CFormLabel>
                <CFormInput type="text" value={dispCode} onChange={(e) => setDispCode(e.target.value)} style={{ width: '200px'}} placeholder="Enter DISP CODE" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center'}}>
                <CFormLabel style={{ width: '120px', marginBottom: '0' }}>PTS</CFormLabel>
                <CFormSelect value={dispPTS} onChange={(e) => setDispPTS(e.target.value)} style={{ width: '200px'}} >
                <option value="">เลือก PTS</option>
                <option value="electronics">PT001</option>
                <option value="clothing">PT002</option>
                <option value="books">PT003</option>
                </CFormSelect>
              </div>
              <div style={{ display: 'flex', alignItems: 'center'}}>
                <CFormLabel style={{ width: '120px', marginBottom: '0' }}>DISP NAME</CFormLabel>
                <CFormInput type="text" value={dispName} onChange={(e) => setDispName(e.target.value)} style={{ width: '200px'}} placeholder="Enter DISP NAME" />
              </div>
            </CForm>
          ) : (
            <div>Are you sure you want to remove this record?</div>  
          )}
        </CModalBody>
        <CModalFooter>
          <CButton onClick={closeModal} style={{ backgroundColor: '#dddddd'}}>❌</CButton>
          <CButton color="danger" onClick={userToEdit ? handleEdit : handleDelete} style={{ color: 'white' }}>
            {userToEdit ? 'บันทึก' : 'ยืนยัน'}
          </CButton>
        </CModalFooter>
      </CModal>
    </CCardBody>
  );
};

export default SmartTableSelectableExample;