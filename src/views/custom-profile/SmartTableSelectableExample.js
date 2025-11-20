import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { t } = useTranslation()
  const { user } = useAuth(); // ใช้ useAuth() เพื่อดึงข้อมูลผู้ใช้
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [userCode, setUserCode] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dept, setDept] = useState('');
  const [level, setLevel] = useState('1');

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
    // if (!userName.trim()) {
    //   alert("กรุณากรอก Username");
    //   return;
    // }
    // if (!password.trim()) {
    //   alert("กรุณากรอก Password");
    //   return;
    // }
    // if (!name.trim()) {
    //   alert("กรุณากรอกชื่อ");
    //   return;
    // }
    // if (!branch.trim()) {
    //   alert("กรุณาSelect Branch");
    //   return;
    // }
    // if (!dept.trim()) {
    //   alert("กรุณาเลือกแผนก");
    //   return;
    // }
    // if (!level.trim()) {
    //   alert("กรุณาเลือกระดับการเข้าถึง");
    //   return;
    // }

    if (userToEdit !== null) {
      const updatedUsers = usersData.map(user =>
        user.CODE === userToEdit.CODE ? {
          ...user, USERNAME: userName, CODE: userCode, PASSWORD: password,
          NAME: name,
          BRANCH: branch,
          EMAIL: email,
          PHONE: phone,
          DEPARTMENT: dept,
          LEVEL: level
        } : user
      );
      setUsersData(updatedUsers);
      closeEditModal();
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.MA_USER || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setUserCode(targetUser.CODE);
      setUserName(targetUser.USERNAME);
      setPassword(targetUser.PASSWORD);
      setName(targetUser.NAME)
      setBranch(targetUser.BRANCH || '');
      setEmail(targetUser.EMAIL);
      setPhone(targetUser.PHONE);
      setDept(targetUser.DEPARTMENT || '');
      setLevel(targetUser.LEVEL || '');
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.MA_USER?.includes('D')) {
      setUserToDelete(id);
      setDeleteModalOpen(true);
    } else {
      alert(t("You do not have permission to delete information."));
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
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'CODE', label: t('CODE'), _style: { width: '80px' } },
          { key: 'USERNAME', label: t('USERNAME'), _style: { width: '150px' } },
          { key: 'NAME', label: t('NAME'), _style: { width: '150px' } },
          { key: 'BRANCH', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'EMAIL', label: t('EMAIL'), _style: { width: 'auto' } },
          { key: 'PHONE', label: t('PHONE'), _style: { width: '120px' } },
          { key: 'DEPARTMENT', label: t('DEPARTMENT'), _style: { width: '145px' } },
          { key: 'LEVEL', label: t('LEVEL'), _style: { width: '90px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px', flexShrink: 0 }, sorter: false, }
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT USER</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>USERNAME :</CFormLabel>
              <CFormInput type="text" value={userName} onChange={(e) => setUserName(e.target.value)} style={{ width: '200px' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>PASSWORD :</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>NAME :</CFormLabel>
              <CFormInput type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '200px' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={branch} onChange={(e) => setBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>Select Branch</option>
                <option value="สาขาปตท.สุขุมวิท">สาขาปตท.สุขุมวิท</option>
                <option value="สาขาบางจาก เพลินจิต">สาขาบางจาก เพลินจิต</option>
                <option value="สาขาเชลล์ สีลม">สาขาเชลล์ สีลม</option>
                <option value="สาขาเอสโซ่ พระราม9">สาขาเอสโซ่ พระราม9</option>
                <option value="สาขาคาลเท็กซ์ เจริญกรุง">สาขาคาลเท็กซ์ เจริญกรุง</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>EMAIL :</CFormLabel>
              <CFormInput type="text" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '200px' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>PHONE :</CFormLabel>
              <CFormInput type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '200px' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={dept} onChange={(e) => setDept(e.target.value)} style={{ width: '200px' }}>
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

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>LEVEL :</CFormLabel>
              <CFormSelect value={level} onChange={(e) => setLevel(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>Access Level</option>
                <option value="Admin">Admin</option>
                <option value="Technician">Technician</option>
                <option value="SuperUser">SuperUser</option>
                <option value="User">User</option>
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
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>DELETE USER</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeDeleteModal}>
            <CIcon icon={cilX} size="lg" />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ paddingTop: '30px', paddingBottom: '30px' }}>Are you sure you want to remove this record?</CModalBody>
        <CModalFooter>
          <CButton onClick={closeDeleteModal} style={{ backgroundColor: '#e9e9e9', color: '#dc3545' }}>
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
