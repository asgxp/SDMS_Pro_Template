import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CCol, CMultiSelect } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt, cilQrCode } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'
// import CMultiSelect from './MultiSelect';

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  openQrCodeModal,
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
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [deptOptions, setDeptOptions] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [fuelBranchOptions, setFuelBranchOptions] = useState([]);
  const [selectedFuelBranch, setSelectedFuelBranch] = useState([]);
  const [ID_Card, setID_Card] = useState('');
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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
          url: `/api/Employee/${userToDelete}`,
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
          title: t("Data deleted successfully"),
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.error("Error deleting employee:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          t("An unexpected error occurred"));
      }
    }
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions(ApiBranch)
    setFuelBranchOptions(ApiBranch)

  }, [ApiBranch])

  useEffect(() => {
    const fetchDeptOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Department/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(dept => ({
          label: dept.Name,
          value: dept.Code,
        }));

        setDeptOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Department data", err);
      }
    };

    fetchDeptOptions();

  }, []);

  useEffect(() => {
    const fetchTruckOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Truck/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(truck => ({
          label: truck.Name,
          value: truck.Code,
        }));

        setTruckOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Truck data", err);
      }
    };

    fetchTruckOptions();

  }, []);

  const handleEdit = async () => {
    if (!empName.trim()) {
      alert(t("Please enter the employee name"));
      return;
    }
    if (!selectedDept.trim()) {
      alert(t("Please select a department"));
      return;
    }
    if (!selectedBranch.trim()) {
      alert(t("Please select a branch"));
      return;
    }
    if (pin.trim() && !/^\d+$/.test(pin)) {
      alert(t("Please enter a valid PIN (numbers only)"));
      return;
    }

    const finalFuelBranch =
      selectedFuelBranch.length === 0
        ? ['ALL']
        : selectedFuelBranch.map(b => b.value); //  แปลงให้เหลือเฉพาะ value

    const finalTruckCode = selectedTruck?.trim() ? selectedTruck : "ALL";

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/Employee/${userToEdit.Code}`,
        {
          //Code: empCode,
          Name: empName,
          Dep_Code: selectedDept,
          Truck_Code: finalTruckCode,
          Branch_Code: selectedBranch,
          FuelingBranch: finalFuelBranch,
          IDCard: ID_Card,
          PIN: pin.trim() === '' ? null : pin,
          Username: username,
          Password: password.trim() === '' ? null : password
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true
        }
      );

      console.log("PATCH response:", response.data);

      const updatedItem = response.data?.data;

      const updatedUsers = usersData?.map(user =>
        user.Code === userToEdit.Code
          ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            Dep_Code: updatedItem.Dep_Code,
            Dep_Name: deptOptions.find(b => b.value === updatedItem.Dep_Code)?.label || '',
            Truck_Code: updatedItem.Truck_Code,
            Truck_Name: truckOptions.find(b => b.value === updatedItem.Truck_Code)?.label || 'ALL',
            Branch_Code: updatedItem.Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem.Branch_Code)?.label || '',
            FuelingBranch: finalFuelBranch,
            IDCard: updatedItem.IDCard,
            PIN: updatedItem.PIN,
            Username: updatedItem.Username,
            Password: updatedItem.Password,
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
    } catch (error) {
      console.error("Error updating employee:", error);
      alert(t("An error occurred while updating the information"));
    }
  };

  const openEditModal = (targetUser) => {

    const permission = user?.LEVEL?.VIPM_Employee || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setEmpCode(targetUser.Code);
      setEmpName(targetUser.Name);
      setSelectedDept(targetUser.Dep_Code || '');
      setSelectedTruck(targetUser.Truck_Code || '');
      setSelectedBranch(targetUser.Branch_Code || '');
      let fuelBranchArray = [];
      try {
        if (Array.isArray(targetUser.FuelingBranch)) {
          fuelBranchArray = targetUser.FuelingBranch.map(b => ({
            label: fuelBranchOptions.find(opt => opt.value === b)?.label || b,
            value: b,
          }));
        } else if (typeof targetUser.FuelingBranch === 'string' && targetUser.FuelingBranch.startsWith('[')) {
          const parsed = JSON.parse(targetUser.FuelingBranch);
          fuelBranchArray = parsed.map(b => ({
            label: fuelBranchOptions.find(opt => opt.value === b)?.label || b,
            value: b,
          }));
        }
      } catch (error) {
        console.error('Error parsing FuelingBranch:', error);
      }

      setSelectedFuelBranch(fuelBranchArray);
      setID_Card(targetUser.IDCard || '');
      setPin('');
      setUsername(targetUser.Username || '');
      setPassword('');
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPM_Employee?.includes('D')) {
      setUserToDelete(Code);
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
          { key: 'Code', label: t('CODE'), _style: { width: '85px' } },
          { key: 'Name', label: t('Name') },
          { key: 'Dep_Name', label: t('DEPARTMENT') },
          { key: 'Truck_Name', label: t('TRUCK_NUM'), _style: { width: '150px' } },
          //{ key: 'IDCard', label: 'ID_CARD', _style: { width: '150px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '150px', flexShrink: 0 }, sorter: false, }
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
              <CButton color="gradient" size="sm" onClick={() => openQrCodeModal(item)}>
                <CIcon icon={cilQrCode} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openEditModal(item)}>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT EMPLOYEE')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={empCode} onChange={(e) => setEmpCode(e.target.value)} style={{ width: '200px' }} placeholder={t("Leave blank to auto-generate")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('NAME :')}</CFormLabel>
              <CFormInput type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Employee Name")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DEPARTMENT :')}</CFormLabel>
              <CFormSelect value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Department')}</option>
                {deptOptions.map((dept) => (
                  <option key={dept.value} value={dept.value}>
                    {dept.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            {/* <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>TRUCK_NUM :</CFormLabel>
              <CFormSelect
                value={selectedTruck}
                onChange={(e) => setSelectedTruck(e.target.value)}
                style={{ width: '200px' }}>
                <option value="" disabled={false}>Select Truck</option>
                {truckOptions.map((truck) => (
                  <option key={truck.value} value={truck.value}>
                    {truck.label}
                  </option>
                ))}
              </CFormSelect>
            </div> */}

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TRUCK_NUM :')}</CFormLabel>
              <div style={{ width: "200px" }}>
                <CMultiSelect
                  // options={truckOptions}
                  options={
                    truckOptions.map(option => ({
                      ...option,
                      selected: (option.value && option.value === selectedTruck),
                    }))
                  }

                  onChange={(selectedOptions) => setSelectedTruck(selectedOptions[0]?.value || '')}
                  multiple={false}
                  className="truck-select"
                  optionsStyle="text"
                  optionsMaxHeight={250}
                  selectionType="tags"
                  search={true}
                  style={{ color: 'black' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t()}Select Branch</option>
                {branchOptions.map((branch) => (
                  <option key={branch.value} value={branch.value}>
                    {branch.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>
                {t('GAS STATION :')}
              </CFormLabel>
              <CCol style={{ width: '200px' }}>
                <CMultiSelect
                  options={
                    fuelBranchOptions.map(option => ({
                      ...option,
                      selected: Array.isArray(selectedFuelBranch) &&
                        selectedFuelBranch.some(sel => sel.value === option.value),
                    }))
                  }
                  selectedValues={selectedFuelBranch}
                  onChange={(selectedOptions) => setSelectedFuelBranch(selectedOptions)}
                  className="fuel-branch-select"
                  optionsMaxHeight={250}
                />
              </CCol>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('ID CARD :')}</CFormLabel>
              <CFormInput type="text" value={ID_Card} onChange={(e) => setID_Card(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter ID-CARD")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PIN :')}</CFormLabel>
              <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter pin")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('USERNAME :')}</CFormLabel>
              <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter username")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PASSWORD :')}</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter password")} />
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE NAME')}</CModalTitle>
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
