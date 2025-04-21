import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt, cilQrCode } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ usersData, setUsersData, openQrCodeModal }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [empDept, setEmpDept] = useState('');
  const [truckNum, setTruckNum] = useState('');
  const [ID_Card, setID_Card] = useState('');
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  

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
  if (!empCode.trim()) {
    alert("กรุณากรอกรหัสที่ต้องการแก้ไข");
    return;
  }
  if (!empName.trim()) {
    alert("กรุณากรอกชื่อ");
    return;
  }
  if (!empDept.trim()) {
    alert("กรุณาเลือกแผนก");
    return;
  }
  if (!truckNum.trim()) {
    alert("กรุณาเลือกรถ");
    return;
  }
  if (!ID_Card.trim()) {
    alert("กรุณากรอกID-CARD");
    return;
  }
  if (!pin.trim()) {
    alert("กรุณากรอก Pin");
    return;
  }
  if (isNaN(pin)) {
    alert("กรุณากรอก Pin เป็นตัวเลขเท่านั้น");
    return;
  }
  if (!username.trim()) {
    alert("กรุณากรอก Username");
    return;
  }
  if (!password.trim()) {
    alert("กรุณากรอก Password");
    return;
  }
  if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
          user.CODE === userToEdit.CODE ? { ...user, NAME: empName, CODE: empCode ,DEPARTMENT: empDept,  TRUCK_NUM: truckNum,  ID_CARD: ID_Card, PIN: pin , USERNAME: username, PASSWORD: password } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPM_Employee || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setEmpCode(targetUser.CODE);
    setEmpName(targetUser.NAME);
    setEmpDept(targetUser.DEPARTMENT || '');
    setTruckNum(targetUser.TRUCK_NUM || '');
    setID_Card(targetUser.ID_CARD);
    setPin(targetUser.PIN);
    setUsername(targetUser.USERNAME);
    setPassword(targetUser.PASSWORD);
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.VIPM_Employee?.includes('D')) {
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
          { key: 'CODE', label: 'CODE', _style: { width: '85px' } },
          'NAME',
          'DEPARTMENT',
          { key: 'TRUCK_NUM', label: 'TRUCK_NUM', _style: { width: '150px' } },
          { key: 'ID_CARD', label: 'ID_CARD', _style: { width: '150px' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '150px' , flexShrink: 0},sorter: false, }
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
              <CButton color="gradient" size="sm" onClick={() => openQrCodeModal(item)}>
                <CIcon icon={cilQrCode} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openEditModal(item)}>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT EMPLOYEE</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE : </CFormLabel>
            <CFormInput type="text" value={empCode} onChange={(e) => setEmpCode(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>NAME : </CFormLabel>
            <CFormInput type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
            <CFormSelect value={empDept} onChange={(e) => setEmpDept(e.target.value)} style={{ width: '200px' }}>
              <option value="" disabled>เลือกแผนก</option>
                <option value="คลังสินค้า">คลังสินค้า</option>
                  <option value="ขนส่ง">ขนส่ง</option>
                  <option value="ซ่อมบำรุง">ซ่อมบำรุง</option>
                  <option value="ลานตู้">ลานตู้</option>
                  <option value="ความปลอดภัย">ความปลอดภัย</option>
                  <option value="โลจิสติกส์">โลจิสติกส์</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
            </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TRUCK_NUM :</CFormLabel>
              <CFormSelect value={truckNum} onChange={(e) => setTruckNum(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>เลือกรถ</option>
                  <option value="หก5461">หก5461</option>
                  <option value="ฟห6546">ฟห6546</option>
                  <option value="32ปป4687">32ปป4687</option>
                  <option value="44ปด9874">44ปด9874</option>
                  <option value="หท4621">หท4621</option>
                  <option value="สท1354">สท1354</option>
                  <option value="ทส4873">ทส4873</option>
                  <option value="8อป3487">8อป3487</option>
                  <option value="หก4798">หก4798</option>
                  <option value="ผป4687">ผป4687</option>
                  <option value="98ผป9845">98ผป9845</option>
                  <option value="21ปท3246">21ปท3246</option>
                  <option value="97กห3215">97กห3215</option>
                  {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ID CARD :</CFormLabel>
            <CFormInput type="text" value={ID_Card} onChange={(e) => setID_Card(e.target.value)} style={{ width: '200px' }}/>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PIN :</CFormLabel>
            <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>USERNAME :</CFormLabel>
            <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PASSWORD :</CFormLabel>
            <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} />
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
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE NAME</CModalTitle>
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
