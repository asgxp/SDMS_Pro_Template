import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setFilteredItemsParent, }) => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [fuelTypeCode, setFuelTypeCode] = useState('');
  const [fuelTypeName, setFuelTypeName] = useState('');
  //const [fuelName, setFuelName] = useState('');
  const [flamability, setFlamability] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);
  /*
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
          url: `/api/FuelGradeType/${userToDelete}`,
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
        Swal.fire({
          icon: "success",
          title: "Data deleted successfully",
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.log("userToDelete", userToDelete);
        console.error("Error deleting fuelgradetype:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          "An unexpected error occurred");
      }
    }
  };

  const handleEdit = async () => {
    if (!fuelTypeCode.trim()) {
      alert("Please enter the fueltype code");
      return;
    }
    if (!fuelTypeName.trim()) {
      alert("Please enter the fueltype name");
      return;
    }
    if (!flamability.trim()) {
      alert("Please select the flamability level");
      return;
    }
    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/FuelGradeType/${userToEdit.Code}`,
        {
          //Code: fuelTypeCode,
          Name: fuelTypeName,
          Flam: flamability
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

      console.log("👉 PATCH response:", response.data);
      console.log("👉 updatedItem:", updatedItem);

      const updatedUsers = usersData.map(user =>
        user.Code === userToEdit.Code
          ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            Flam: updatedItem.Flam,
          }
          : user
      );

      setUsersData(updatedUsers);
      closeEditModal();
      Swal.fire({
        icon: "success",
        title: "Data updated successfully",
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("Error updating fuelgradetype:", error);
      alert("An error occurred while updating the information");
    }
  };

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPS_FuelGradeType || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setFuelTypeCode(targetUser.Code);
      setFuelTypeName(targetUser.Name);
      setFlamability(targetUser.Flam || '');
      setEditModalOpen(true);
    } else {
      alert("You do not have permission to edit this information");
    }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPS_FuelGradeType?.includes('D')) {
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
          { key: 'Code', label: 'CODE', _style: { width: '80px' } },
          { key: 'Name', label: 'TYPE', _style: { width: 'auto' } },
          //{ key: 'FUELNAME', label: 'FUELNAME', _style: { width: 'auto'} },
          { key: 'Flam', label: 'FLAMABILITY', _style: { width: 'auto' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px', flexShrink: 0 }, sorter: false, }
        ]}
        itemsPerPage={itemsPerPage}
        onFilteredItemsChange={(items) => {
          setFilteredItems(items);                // ของตัวเอง (ถ้ายังอยากเก็บ)
          setFilteredItemsParent(items);          //  ส่งกลับขึ้นไปให้ SmartTable
        }}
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT FUELTYPE</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>CODE :</CFormLabel>
              <CFormInput type="text" value={fuelTypeCode} onChange={(e) => setFuelTypeCode(e.target.value)} style={{ width: '200px' }} readOnly />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>TYPE :</CFormLabel>
              <CFormInput type="text" value={fuelTypeName} onChange={(e) => setFuelTypeName(e.target.value)} style={{ width: '200px' }} placeholder="Enter Fuel Type" />
            </div>
            {/*<div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUELTYPE :</CFormLabel>
            <CFormInput type="text" value={fuelName} onChange={(e) => setFuelName(e.target.value)} style={{ width: '200px' }}/>
          </div>*/}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>FLAMABILITY :</CFormLabel>
              <CFormSelect value={flamability} onChange={(e) => setFlamability(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled>Flamability</option>
                <option value="-">-</option>
                <option value="Low Fire Risk">Low Fire Risk</option>
                <option value="Moderate Fire Risk">Moderate Fire Risk</option>
                <option value="High Fire Risk">High Fire Risk</option>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>DELETE DISPENSER</CModalTitle>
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




