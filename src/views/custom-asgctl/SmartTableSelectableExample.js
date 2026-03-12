import { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CCardBody, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector } from 'react-redux'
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
  const [ctlCode, setCtlCode] = useState('');
  const [ctlName, setCtlName] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [controllerOptions, setControllerOptions] = useState([]);
  const [selectedController, setSelectedController] = useState('');
  const [ctlMode, setCtlMode] = useState('');
  //const [ctlID, setCtlID] = useState('');
  const [comport, setComport] = useState('');
  const [address, setAddress] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);

  // ฟังก์ชันลบข้อมูล
  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/Controller/${userToDelete}`,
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
        console.error("Error deleting controller:", error);
        alert(error?.response?.data?.Error?.message || t("An error occurred while deleting the information"));
      }
    }
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

  }, [ApiBranch])

  // ดึงข้อมูล Controller มาแสดงใน dropdown
  useEffect(() => {
    const fetchControllerOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Controller/DeviceId", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        setControllerOptions(response.data);

      } catch (err) {
        console.error("Unable to retrieve Controller data", err);
      }
    };

    fetchControllerOptions();

  }, []);

  // ฟังก์ชันแก้ไขข้อมูล
  const handleEdit = async () => {

    const finalDeviceID = ctlMode === 'Comport' ? null : selectedController.trim() || null;

    if (!ctlName.trim()) {
      alert(t("Please enter the controller name"));
      return;
    }
    if (!selectedBranch.trim()) {
      alert(t("Please select a branch"));
      return;
    }

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/Controller/${userToEdit.Code}`,
        {
          Name: ctlName,
          Branch_Code: selectedBranch,
          DeviceID: finalDeviceID === '' ? false : finalDeviceID,
          Address: address,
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

      const updatedUsers = usersData.map(user =>
        user.Code === userToEdit.Code
          ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            DeviceID: updatedItem.DeviceID,
            Address: updatedItem.Address,
            Branch_Code: updatedItem.Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem.Branch_Code)?.label || ''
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
      console.error("Error updating controller:", error);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  // ฟังก์ชันเปิด modal แก้ไข และตั้งค่าข้อมูลในฟอร์ม
  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPS_Ctrl || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setCtlCode(targetUser.Code);
      setCtlName(targetUser.Name);
      setSelectedBranch(targetUser.Branch_Code || '');
      setSelectedController(targetUser.DeviceID === null ? '' : targetUser.DeviceID);
      setAddress(targetUser.Address);
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
    }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPS_Ctrl?.includes('D')) {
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
      {/* ตารางแสดงข้อมูลหน้าเว็บ */}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'Code', label: t('CODE'), _style: { width: '80px' } },
          { key: 'Name', label: t('CONTROLLER'), _style: { width: 'auto' } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'DeviceID', label: t('CTL_ID'), _style: { width: '130px' } },
          { key: 'Address', label: t('ADDRESS'), _style: { width: '230px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '100px', flexShrink: 0 }, sorter: false, }
        ]}
        itemsPerPage={itemsPerPage}
        onFilteredItemsChange={(items) => {
          setFilteredItems(items);
          setFilteredItemsParent(items);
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
          DeviceID: (item) => (
            <td>
              {item.DeviceID === null || item.DeviceID === '' ? '-' : item.DeviceID}
            </td>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT CONTROLLER')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CODE :')}</CFormLabel>
              <CFormInput type="text" value={ctlCode} onChange={(e) => setCtlCode(e.target.value)} style={{ width: '200px' }} readOnly placeholder={t('Enter Code')} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CONTROLLER :')}</CFormLabel>
              <CFormInput type="text" value={ctlName} onChange={(e) => setCtlName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Controller")} />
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
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CTL_ID :')}</CFormLabel>
              <CFormSelect value={selectedController} onChange={(e) => setSelectedController(e.target.value)} style={{ width: '200px' }}
              >
                <option value="" disabled={false}>{t('Select CTL-ID')}</option>
                {controllerOptions.map((item, index) => (
                  <option key={index} value={item}>
                    {item}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('ADDRESS :')}</CFormLabel>
              <CFormTextarea value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Address")} />
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeEditModal}>
            {t('Cancel')}
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={handleEdit}>
            {t('Confirm')}
          </CButton>
        </CModalFooter>
      </CModal>

      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE CONTROLLER')}</CModalTitle>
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




