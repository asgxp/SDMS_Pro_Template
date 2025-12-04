import React, { useState } from 'react'
import axiosInstance from '../../utils/axiosInstance'
import {
  CBadge,
  CCardBody,
  CFormCheck,
  CFormLabel,
  CSmartTable,
  CButton,
  CModal,
  CModalHeader,
  CModalBody,
  CModalFooter,
  CModalTitle,
  CForm,
  CFormInput,
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons'
import { useAuth } from '../../hooks/useAuth';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'
// import { t } from 'i18next'

const permissionModules = [
  'Setting_System',
  'MA_LEVEL',
  'MA_USER',
  'VIPM_Branch',
  'VIPM_Department',
  'VIPM_Employee',
  'VIPM_TruckType',
  'VIPM_Truck',
  //'VIPM_TruckTail',
  'VIPM_Route',
  'VIPM_Supplier',
  'VIPS_Ctrl',
  'VIPS_FuelGradeType',
  'VIPS_FuelGrade',
  'VIPS_Tank',
  'VIPS_Dispenser',
  'VIPS_Nozzle',
  'VIPT_UnitPrice',
  'VIPT_Probe',
  'VIPT_AdjustOil',
  'VIPT_ReceivingOil',
  'VIPT_JobAssignment',
  'VIPT_JobFueling',
  'VIPT_JobFueling_Manual',
  'VIPT_JobFueling_Miles',
  'VIPT_JobFueling_Cancel',
  'VIPT_LOG'
]

const disabledPermissions = {
  W: ["Setting_System", "VIPT_Probe", "VIPT_LOG"],

  E: ["VIPT_UnitPrice", "VIPT_Probe", "VIPT_AdjustOil", "VIPT_LOG"],

  D: [
    "Setting_System",
    "VIPT_UnitPrice",
    "VIPT_Probe",
    "VIPT_AdjustOil",
    "VIPT_JobFueling",
    "VIPT_LOG"
  ]
}

const permissionLetters = ['R', 'W', 'E', 'D']

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage, }) => {
  const { t } = useTranslation()
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [userToEdit, setUserToEdit] = useState(null)
  const { user } = useAuth();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [name, setName] = useState('');
  const [levelId, setLevelId] = useState('');
  const [permissions, setPermissions] = useState({});


  const moduleDisplayNames = {
    Setting_System: t("Setting"),
    MA_LEVEL: t("Level"),
    MA_USER: t("User"),
    VIPM_Branch: t("Branch"),
    VIPM_Department: t("Department"),
    VIPM_Employee: t("Employee"),
    VIPM_TruckType: t("Truck Type"),
    VIPM_Truck: t("Truck"),
    //VIPM_TruckTail: "หางรถ",
    VIPM_Route: t("Route"),
    VIPM_Supplier: t("Supplier"),
    VIPS_Ctrl: t("ASG CTL"),
    VIPS_FuelGradeType: t("Fuel Type"),
    VIPS_FuelGrade: t("Fuel Name"),
    VIPS_Tank: t("Tank"),
    VIPS_Dispenser: t("Dispenser"),
    VIPS_Nozzle: t("Nozzle"),
    VIPT_UnitPrice: t("Price"),
    VIPT_Probe: t("Fuel Level"),
    VIPT_AdjustOil: t("Stock Adjustment"),
    VIPT_ReceivingOil: t("Fuel Loading"),
    VIPT_JobAssignment: t("Job Assignment"),
    VIPT_JobFueling: t("Fuel Consumption"),
    VIPT_JobFueling_Manual: t("Manual Fueling"),
    VIPT_JobFueling_Miles: t("Mileage"),
    VIPT_JobFueling_Cancel: t("Cancel Fueling"),
    VIPT_LOG: t("Log"),
  }

  const handleEdit = async () => {
    if (!name.trim()) {
      alert(t("Please enter the level name"))
      return
    }
    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const objectToPermission = (obj) =>
        `${obj.R ? 'R' : '-'}${obj.W ? 'W' : '-'}${obj.E ? 'E' : '-'}${obj.D ? 'D' : '-'}`
      const payload = {
        Name: name,
        ...permissionModules.reduce((acc, mod) => {
          if (mod === 'VIPT_JobFueling_Miles' || mod === 'VIPT_JobFueling_Cancel') {
            acc[mod] = 1   // fix ค่าเป็นตัวเลข 1
          } else {
            acc[mod] = objectToPermission(permissions[mod])
          }
          return acc
        }, {})
      }


      const response = await axiosInstance.patch(`/api/Level/${userToEdit.id}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        withCredentials: true
      });

      const updatedItem = response.data?.data;

      const updatedUsers = usersData.map(user =>
        user.id === userToEdit.id
          ? { ...user, id: updatedItem.id, Name: updatedItem.Name, ...updatedItem }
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
      console.error("Error updating level:", error);
      alert(t("An error occurred while updating the information"));
    }
  };


  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.MA_LEVEL || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser)
      const permissionToObject = (str = '----') => ({
        R: str[0] === 'R',
        W: str[1] === 'W',
        E: str[2] === 'E',
        D: str[3] === 'D',
      });

      // แปลง permission string เป็น object สำหรับ checkbox
      const perms = {}
      permissionModules.forEach((mod) => {
        perms[mod] = permissionToObject(targetUser[mod] || '----');
      })

      setPermissions(perms);
      setName(targetUser.Name);
      setLevelId(targetUser.id);

      setEditModalOpen(true)
    } else {
      alert(t("You do not have permission to edit this information"));
    }

  }

  const closeEditModal = () => {
    setEditModalOpen(false)
    setUserToEdit(null)
    setPermissions({})
  }

  const openDeleteModal = (id) => {
    if (user?.LEVEL?.MA_LEVEL?.includes('D')) {
      setUserToDelete(id)
      setDeleteModalOpen(true)
    } else {
      alert(t("You do not have permission to delete information."));
    }
  }

  const closeDeleteModal = () => {
    setDeleteModalOpen(false)
    setUserToDelete(null)
  }

  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/Level/${userToDelete}`,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        };

        const response = await axiosInstance.request(config);

        setUsersData((prevUsers) => {
          const updatedUsers = prevUsers.filter(user => user.id !== userToDelete);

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
        console.error("Error deleting level:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          t("An unexpected error occurred"));
      }
    }
  };

  const handlePermissionChange = (module, key) => {
    setPermissions(prev => {
      const updated = { ...prev[module] }

      if (key === 'R') {
        updated.R = !updated.R
        if (!updated.R) {
          updated.W = false
          updated.E = false
          updated.D = false
        }
      } else {
        updated[key] = !updated[key]
      }

      return {
        ...prev,
        [module]: updated,
      }
    })
  }

  return (
    <CCardBody>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'id', label: 'id', _style: { width: '100px' } },
          { key: 'Name', label: t('Name') },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '120px' }, sorter: false },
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

      {/* Edit Modal */}
      <CModal visible={editModalOpen} onClose={closeEditModal} size="lg">
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT USER PERMISSION')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px', marginLeft: '20px' }}> id : </CFormLabel>
              <CFormInput style={{ width: '100px' }} value={levelId} onChange={(e) => setLevelId(e.target.value)} readOnly />
            </div>

            <div className="mb-4 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px', marginLeft: '20px' }}>{t('NAME : ')} </CFormLabel>
              <CFormInput style={{ width: '300px' }} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Enter Role Name')} />
            </div>

            <table className="table table-bordered text-center align-middle">
              <thead>
                <tr>
                  <th style={{ width: '150px' }}>{t('Module')}</th>
                  <th>{t('Read')}</th>
                  <th>{t('Write')}</th>
                  <th>{t('Edit')}</th>
                  <th>{t('Delete')}</th>
                </tr>
              </thead>
              <tbody>
                {permissionModules
                  .filter(mod => mod !== 'VIPT_JobFueling_Miles' && mod !== 'VIPT_JobFueling_Cancel')
                  .map((mod) => (
                    <tr key={mod}>
                      <td className="text-start">{moduleDisplayNames[mod] || mod}</td>
                      {permissionLetters.map((letter, i) => (
                        <td key={i}>
                          <CFormCheck
                            checked={permissions[mod]?.[letter] || false}
                            onChange={() => handlePermissionChange(mod, letter)}
                            disabled={
                              (letter !== 'R' && !permissions[mod]?.['R']) ||
                              disabledPermissions[letter]?.includes(mod)
                            }
                          />

                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>

            </table>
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

      {/* Delete Modal */}
      <CModal visible={deleteModalOpen} onClose={closeDeleteModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white', height: '42px' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE USER PERMISSION')}</CModalTitle>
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
  )
}

export default SmartTableSelectableExample