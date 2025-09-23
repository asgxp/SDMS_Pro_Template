import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage, }) => {
  const { user } = useAuth(); // ใช้ useAuth() เพื่อดึงข้อมูลผู้ใช้
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [tailCode, setTailCode] = useState('');
  const [tailName, setTailName] = useState('');
  const [rate, setRate] = useState(0);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  /*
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
  */
  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/TruckTail/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.Code !== userToDelete);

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

      } catch (error) {
        console.error("Error deleting trucktail:", error);
        alert(error?.response?.data?.Error?.message || "An error occurred while deleting the information");
      }
    }
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

  }, [ApiBranch])


  const handleEdit = async () => {

    if (!tailName.trim()) {
      alert("กรุณากรอกเลขรถ");
      return;
    }
    if (!selectedBranch.trim()) {
      alert("กรุณาSelect Branch");
      return;
    }

    if (rate === '' || rate === null) {
      alert("กรุณากรอกอัตรากินน้ำมัน");
      return;
    }
    if (isNaN(rate)) {
      alert("กรุณากรอกอัตรากินน้ำมันเป็นตัวเลข");
      return;
    }
    /*
    if (!rate.trim()) {
      alert("กรุณากรอกอัตรากินน้ำมัน");
      return;
    }
    if (isNaN(rate)) {
      alert("กรุณากรอกอัตรากินน้ำมันเป็นตัวเลข");
      return;
    }
      */

    // console.log("usersData:", usersData);
    // console.log("userToEdit:", userToEdit);
    /*
    if (!distance.trim()) {
      alert("กรุณากรอกอัตรากินน้ำมัน");
      return;
    }
    if (isNaN(distance)) {
      alert("กรุณากรอกอัตรากินน้ำมันเป็นตัวเลข");
      return;
    }*/
    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/TruckTail/${userToEdit.Code}`,
        {
          //Code: tailCode,
          Name: tailName,
          AddKMPerLIT: rate,
          Branch_Code: selectedBranch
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
      console.log("Updated item:", response.data); // logข้อมูลที่ได้รับจาก API

      const updatedUsers = usersData.map(user =>
        user.Code === userToEdit.Code
          ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            AddKMPerLIT: updatedItem.AddKMPerLIT,
            Branch_Code: updatedItem.Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem.Branch_Code)?.label || ''
          }
          : user
      );

      setUsersData(updatedUsers);
      closeEditModal();
    } catch (error) {
      // console.log("error userToEdit",userToEdit)
      // console.log("error userToEdit.Code",userToEdit.Code)
      console.error("Error updating route:", error);
      alert("An error occurred while updating the information");
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPM_TruckTail || '----'; // จาก useAuth()
    console.log("Item passed to openEditModal:", targetUser);
    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setTailCode(targetUser.Code);
      setTailName(targetUser.Name);
      setRate(targetUser.AddKMPerLIT);
      setSelectedBranch(targetUser.Branch_Code || '');
      setEditModalOpen(true);
    } else {
      alert("You do not have permission to edit this information");
    }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPM_TruckTail?.includes('D')) {
      setUserToDelete(Code);
      setDeleteModalOpen(true);
    } else {
      alert("You do not have permission to delete information.");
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
          { key: 'Code', label: 'CODE', _style: { width: '120px' } },
          { key: 'Name', label: 'NAME', _style: { width: '180px' } },
          { key: 'Branch_Name', label: 'BRANCH' },
          { key: 'AddKMPerLIT', label: '+RATE (KM/L)', _style: { width: '150px' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px', flexShrink: 0 }, sorter: false, }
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
          select: (item) => (
            <td></td>
          ),
          Branch_Name: (item) => <td>{item.Branch_Name}</td>,
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.Code)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT TAIL</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>CODE : </CFormLabel>
              <CFormInput type="text" value={tailCode} onChange={(e) => setTailCode(e.target.value)} style={{ width: '200px' }} readOnly />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>NAME : </CFormLabel>
              <CFormInput type="text" value={tailName} onChange={(e) => setTailName(e.target.value)} style={{ width: '200px' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>Select Branch</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '135px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>CONS. RATE :</CFormLabel>
              <CFormInput type="text" value={rate} onChange={(e) => setRate(e.target.value)} style={{ width: '150px' }} placeholder="อัตราการใช้น้ำมัน" />
              <CFormLabel style={{ width: '53px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>KM/L</CFormLabel>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>DELETE TAIL</CModalTitle>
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
