import React, { useState, useEffect } from 'react'
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal,
  CModalHeader, CModalTitle, CModalBody, CModalFooter, CForm,
  CFormLabel, CFormInput, CFormCheck
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilX, cilCheckAlt, cilLowVision } from '@coreui/icons'
import SmartTableSelectableExample from './SmartTableSelectableExample'
//import usersData from './_data' // ใช้ data.js ใหม่ที่ใช้ permission string
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'




const moduleNames = [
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


const permissionToObject = (str = '----') => ({
  R: str[0] === 'R',
  W: str[1] === 'W',
  E: str[2] === 'E',
  D: str[3] === 'D',
})

const mapApiToFormData = (apiUser, permissionModules) => {
  return {
    id: apiUser.id || '',
    Name: apiUser.Name || '',
    permissions: permissionModules.reduce((acc, mod) => {
      // ถ้า API ไม่มี field ของ module นี้ ให้ default '----'
      const val = apiUser[mod] || '----'
      acc[mod] = permissionToObject(val)
      return acc
    }, {})
  }
}

const objectToPermission = (obj) =>
  `${obj.R ? 'R' : '-'}${obj.W ? 'W' : '-'}${obj.E ? 'E' : '-'}${obj.D ? 'D' : '-'}`

const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [visible, setVisible] = useState(false)
  const [users, setUsers] = useState([])
  const [editingUser, setEditingUser] = useState(null)
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [formData, setFormData] = useState({
    id: '',
    Name: '',
    permissions: moduleNames.reduce((acc, name) => {
      acc[name] = { R: false, W: false, E: false, D: false }
      return acc
    }, {})
  })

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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get('/api/Level/page', {
          headers: {
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, ''),
          },
          withCredentials: true,
        })

        const apiData = response.data?.data || []
        console.log("apiData", apiData)


        setUsers(apiData)
      } catch (err) {
        console.error(err)
        alert(t('Failed to fetch data from API'))
      }
    }

    fetchData()
  }, [])


  const handlePermissionChange = (module, key) => {
    setFormData(prev => {
      const updated = { ...prev.permissions[module] }

      if (key === 'R') {
        // toggle ค่า R
        updated.R = !updated.R
        // ถ้า R ถูกเอาออก → ล้าง W/E/D
        if (!updated.R) {
          updated.W = false
          updated.E = false
          updated.D = false
        }
      } else {
        // toggle ค่าอื่น (W/E/D)
        updated[key] = !updated[key]
      }

      return {
        ...prev,
        permissions: {
          ...prev.permissions,
          [module]: updated,
        },
      }
    })
  }


  const openAddModal = () => {
    setFormData({
      id: '',
      Name: '',
      permissions: moduleNames.reduce((acc, name) => {
        acc[name] = { R: false, W: false, E: false, D: false }
        return acc
      }, {})
    })
    setEditingUser(null)
    setIsEditing(false)
    setVisible(true)
  }

  const openEditModal = (user) => {
    const formData = mapApiToFormData(user, moduleNames)
    setFormData(formData)
    setEditingUser(user)
    setIsEditing(true)
    setVisible(true)
  }

  const closeModal = () => {
    setVisible(false)
    setEditingUser(null)
  }

  // const getNextCode = () => {
  //   const lastCode = users
  //     .map(u => parseInt(u.CODE))
  //     .filter(n => !isNaN(n))
  //     .sort((a, b) => b - a)[0] || 0
  //   return (lastCode + 1).toString().padStart(3, '0')
  // }

  const addOrUpdateData = async () => {
    if (!formData.Name.trim()) {
      alert(t("Please enter the level name"))
      return
    }

    // แปลง permissions เป็น string
    const basePayload = {
      Name: formData.Name,
      ...moduleNames.reduce((acc, mod) => {
        if (mod === 'VIPT_JobFueling_Miles' || mod === 'VIPT_JobFueling_Cancel') {
          acc[mod] = 1   // fix เป็นเลข 1
        } else {
          acc[mod] = objectToPermission(formData.permissions[mod])
        }
        return acc
      }, {})
    }

    // แยกกรณี add / edit
    const payload = isEditing
      ? { id: editingUser.id, ...basePayload }  // edit ส่ง id
      : basePayload

    try {
      const config = {
        method: 'post', // หรือ 'put' ขึ้นกับ API
        url: '/api/Level',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: payload,
        withCredentials: true
      }

      const response = await axiosInstance.request(config)
      const apiData = response.data?.data || {}

      // แปลงข้อมูลกลับเป็น object สำหรับ table
      const newUser = {
        id: apiData.id || payload.id,
        Name: apiData.Name || payload.Name,
        ...moduleNames.reduce((acc, mod) => {
          acc[mod] = apiData[mod] || payload[mod]   // เก็บ string 'RW--'
          return acc
        }, {}),
        permissions: moduleNames.reduce((acc, mod) => {
          acc[mod] = permissionToObject(apiData[mod] || payload[mod])
          return acc
        }, {})
      }


      setUsers(prev => editingUser
        ? prev.map(u => u.id === editingUser.id ? newUser : u)
        : [...prev, newUser]
      )

      closeModal()
      Swal.fire({
        icon: "success",
        title: t("Data added successfully"),
        showConfirmButton: false,
        timer: 1800
      });
    } catch (err) {
      console.error(err)
      // alert(err.response?.data?.Error?.message || 'Failed to save data')
      alert(err?.response?.data?.Error?.message ||
        err?.message ||
        t("An unexpected error occurred"));
    }
  }
  const deleteUser = (id) => {
    setUsers(users.filter(u => u.id !== id))
  }

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilLowVision} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('LEVEL')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.MA_LEVEL?.includes('W')) {
                  openAddModal();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('Role')}</span>
              </CButton>
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
              onEdit={openEditModal}     //  ส่ง callback จาก SmartTable
              onDelete={deleteUser}
            />
          </CCardBody>
        </CCard>
      </CCol>

      <CModal visible={visible} onClose={closeModal} size="lg">
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT LEVEL') : t('LEVEL SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm className="d-flex flex-column gap-3">
            {/* <div className="mb-3 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px', marginLeft: '20px' }}> id : </CFormLabel>
              <CFormInput style={{ width: '200px' }} value={formData.id} onChange={(e) => setFormData({ ...formData, id: e.target.value })} disabled placeholder='Leave blank to auto-generate' />
            </div> */}

            <div className="mb-4 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px', marginLeft: '20px' }}>{t('NAME : ')}</CFormLabel>
              <CFormInput style={{ width: '300px' }} value={formData.Name} onChange={(e) => setFormData({ ...formData, Name: e.target.value })} placeholder={t('Enter Role Name')} />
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
                {moduleNames
                  .filter(mod => mod !== 'VIPT_JobFueling_Miles' && mod !== 'VIPT_JobFueling_Cancel')
                  .map(mod => (
                    <tr key={mod}>
                      <td className="text-start">{moduleDisplayNames[mod] || mod}</td>
                      {['R', 'W', 'E', 'D'].map(key => (
                        <td key={key}>
                          <CFormCheck
                            checked={formData.permissions[mod][key]}
                            onChange={() => handlePermissionChange(mod, key)}
                            disabled={
                              (key !== 'R' && !formData.permissions[mod]['R']) ||
                              disabledPermissions[key]?.includes(mod)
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
          <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
    </CRow>
  )
}

export default SmartTable