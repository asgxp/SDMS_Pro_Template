import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage, }) => {
  const { t } = useTranslation()
  const { user } = useAuth(); // ใช้ useAuth() เพื่อดึงข้อมูลผู้ใช้
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [levelOptions, setLevelOptions] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

  }, [ApiBranch])

  useEffect(() => {
    const fetchDepartmentOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Department/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = [
          { label: 'ALL', value: 'ALL' },
          ...response.data.data.map(dep => ({
            label: dep.Name,
            value: dep.Code,
          }))
        ];


        setDepartmentOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Department data", err);
      }
    };

    fetchDepartmentOptions();

  }, []);

  useEffect(() => {
    const fetchLevelOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Level/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(level => ({
          label: level.Name,
          value: level.id,
        }));

        setLevelOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Level data", err);
      }
    };

    fetchLevelOptions();

  }, []);

  const handleEdit = async () => {

    // if (!userName.trim()) {
    //   alert("Please enter username");
    //   return;
    // }
    // if (!password.trim()) {
    //   alert("Please enter password");
    //   return;
    // }
    // if (!name.trim()) {
    //   alert("Please enter name");
    //   return;
    // }
    // if (!branch.trim()) {
    //   alert("Please select a branch");
    //   return;
    // }
    // if (!dept.trim()) {
    //   alert("Please select a department");
    //   return;
    // }
    // if (!level.trim()) {
    //   alert("Please select an access level");
    //   return;
    // }
    if (!userName) {
      alert(t('Please enter Username.'));
      return;
    }
    // if (!password) {
    //   alert('Please enter Password.');
    //   return;
    // }
    if (!name) {
      alert(t('Please enter Name.'));
      return;
    }
    if (!phone) {
      alert(t('Please enter PhoneNo.'));
      return;
    }
    if (!selectedBranch) {
      alert(t('Please select a Branch.'));
      return;
    }
    if (!selectedDepartment) {
      alert(t('Please select a Department.'));
      return;
    }
    if (!selectedLevel) {
      alert(t('Please select a Level.'));
      return;
    }

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/USER/${userToEdit.Username}`,
        {
          //Username: userName,
          Name: name,
          Password: password.trim() === '' ? null : password,
          PhoneNo: phone,
          Email: email,
          Branch_Code: selectedBranch,
          Dep_Code: selectedDepartment,
          Level_Id: parseInt(selectedLevel)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );

      const updatedItem = response.data?.data;
      // console.error("No updated item from API", updatedItem);

      const updatedUsers = usersData.map(user =>
        user.Username === userToEdit.Username
          ? {
            ...user,
            Username: updatedItem.Username,
            Password: updatedItem.Password,
            Name: updatedItem.Name,
            Branch_Code: selectedBranch,
            Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
            Dep_Code: selectedDepartment,
            Dep_Name: updatedItem.Dep_Name,
            Email: updatedItem.Email,
            PhoneNo: updatedItem.PhoneNo,
            Level_Id: parseInt(selectedLevel),
            Level_Name: levelOptions.find(l => l.value === parseInt(selectedLevel))?.label || ''
          }
          : user
      );

      setUsersData(updatedUsers);
      closeEditModal();
      Swal.fire({
        icon: "success",
        title: t("Data updated successfully"),
        showConfirmButton: false,
        timer: 1800
      });
      console.log("Editing updatedUsers:", updatedUsers);
    } catch (error) {
      console.error("Error updating user:", error);
      alert(t("An error occurred while updating the information"));
    }
  };

  // const branchList = [
  //   "ALL",
  //   "สาขาปตท.สุขุมวิท",
  //   "สาขาบางจาก เพลินจิต",
  //   "สาขาเชลล์ สีลม",
  //   "สาขาเอสโซ่ พระราม9",
  //   "สาขาคาลเท็กซ์ เจริญกรุง",
  // ]

  // branchList.sort((a, b) => {
  //   if (a === "ALL") return -1;
  //   if (b === "ALL") return 1;
  //   return a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })
  // }); // เรียงลำดับตามตัวอักษร

  // const check = (e, code) => { //สามารถเปลี่ยนไปมาได้ว่าจะเลือกจาก index(id) หรือ CODE
  //   setSelected(prevSelected => e.target.checked
  //     ? [...prevSelected, code]
  //     : prevSelected.filter(itemCode => itemCode !== code)
  //   );
  // };

  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/USER/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.Username !== userToDelete);

          // คำนวณจำนวนหน้าทั้งหมด
          const totalItems = updatedUsers.length;
          const totalPages = Math.ceil(totalItems / itemsPerPage);

          // ตรวจสอบว่าหน้าปัจจุบันเกินจำนวนหน้าที่ควรมีไหม
          if (currentPage > totalPages) {
            setCurrentPage((prev) => Math.max(prev - 1, 1)); // ย้อนกลับทีละหน้า ถ้ามี
          }

          return updatedUsers;
        });

        closeDeleteModal();
        Swal.fire({
          icon: "success",
          title: t("Data deleteed successfully"),
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.error("Error deleting user:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          t("An unexpected error occurred"));
      }
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.MA_USER || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setUserName(targetUser.Username);
      setPassword('');
      setName(targetUser.Name)
      setSelectedBranch(targetUser.Branch_Code || '');
      setEmail(targetUser.Email);
      setPhone(targetUser.PhoneNo);
      setSelectedDepartment(targetUser.Dep_Code || '');
      setSelectedLevel(targetUser.Level_Id ?? '');
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (Username) => {
    if (user?.LEVEL?.MA_USER?.includes('D')) {
      setUserToDelete(Username);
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
          { key: 'Username', label: t('USERNAME'), _style: { width: '150px' } },
          { key: 'Name', label: t('NAME'), _style: { width: '150px' } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'Email', label: t('EMAIL'), _style: { width: 'auto' } },
          { key: 'PhoneNo', label: t('PHONE'), _style: { width: '120px' } },
          { key: 'Dep_Name', label: t('DEPARTMENT'), _style: { width: '145px' } },
          { key: 'Level_Name', label: t('LEVEL'), _style: { width: '90px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px', flexShrink: 0 }, sorter: false, }
        ]}
        itemsPerPage={itemsPerPage}
        columnFilter
        columnSorter
        pagination={{
          activePage: currentPage,
          onActivePageChange: setCurrentPage,
          pages: Math.ceil(usersData.length / itemsPerPage),
        }}
        scopedColumns={{
          select: (item) => <td></td>,
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.Username)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT USER')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('USERNAME :')}</CFormLabel>
              <CFormInput type="text" value={userName} onChange={(e) => setUserName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Username")} readOnly />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'left', marginRight: '0px', fontWeight: '500' }}>{t('NEW PASSWORD :')}</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Password")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('NAME :')}</CFormLabel>
              <CFormInput type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Branch')}</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('EMAIL :')}</CFormLabel>
              <CFormInput type="text" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Email")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PHONE :')}</CFormLabel>
              <CFormInput type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Phone Number")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DEPARTMENT :')}</CFormLabel>
              <CFormSelect value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Department')}</option>
                {departmentOptions.map((department) => (
                  <option key={department.value} value={department.value}>
                    {department.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('LEVEL :')}</CFormLabel>
              <CFormSelect
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                style={{ width: '200px' }}
              >
                <option value="" disabled>{t('Select Level')}</option>
                {levelOptions.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE USER')}</CModalTitle>
          <CButton style={{ backgroundColor: '#e9e9e9', color: '#dc3545', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeDeleteModal}>
            <CIcon icon={cilX} size="lg" />
          </CButton>
        </CModalHeader>
        <CModalBody style={{ paddingTop: '30px', paddingBottom: '30px' }}>{t('Are you sure you want to remove this record?')}</CModalBody>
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
