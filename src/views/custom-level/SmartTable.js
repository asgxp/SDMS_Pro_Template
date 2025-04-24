import React, { useState } from 'react'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal,
  CModalHeader, CModalTitle, CModalBody, CModalFooter, CForm,
  CFormLabel, CFormInput, CFormCheck
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilX, cilCheckAlt, cilLowVision } from '@coreui/icons'
import SmartTableSelectableExample from './SmartTableSelectableExample'
import usersData from './_data' // ใช้ data.js ใหม่ที่ใช้ permission string
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook

const moduleNames = [
  'PRICE',
  'FUELLOAD',  
  'STOCKADJUST', 
  'JOBASSIGN', 
  'MANUAL', 
  'DEPARTMENT', 
  'EMPLOYEE', 
  'ROUTE', 
  'SUPPLIER',
  'TRUCKTYPE', 
  'TRUCK', 
  'TRUCKTAIL',
  'STOCKREPORT', 
  'CONSUMPTION', 
  'FUELLEVEL',
  'FUELLOAD_REPORT',
  'USER', 
  'LEVEL', 
  'ASGCTL',
  'FUELTYPE', 
  'FUEL', 
  'TANK', 
  'DISPENSER', 
  'NOZZLE',
  'BRANCH',
  'SYSTEM', 
]

const permissionToObject = (str) => ({
  R: str[0] === 'R',
  W: str[1] === 'W',
  E: str[2] === 'E',
  D: str[3] === 'D',
})

const objectToPermission = (obj) => 
  `${obj.R ? 'R' : '-'}${obj.W ? 'W' : '-'}${obj.E ? 'E' : '-'}${obj.D ? 'D' : '-'}`

const SmartTable = () => {
  const { user } = useAuth()
  const [visible, setVisible] = useState(false)
  const [users, setUsers] = useState(usersData)
  const [editingUser, setEditingUser] = useState(null)
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    CODE: '',
    NAME: '',
    permissions: moduleNames.reduce((acc, name) => {
      acc[name] = { R: false, W: false, E: false, D: false }
      return acc
    }, {})
  })

  const handlePermissionChange = (module, key) => {
    setFormData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [module]: {
          ...prev.permissions[module],
          [key]: !prev.permissions[module][key],
        }
      }
    }))
  }

  const openAddModal = () => {
    setFormData({
      CODE: getNextCode(),
      NAME: '',
      permissions: moduleNames.reduce((acc, name) => {
        acc[name] = { R: false, W: false, E: false, D: false }
        return acc
      }, {})
    })
    setEditingUser(null)
    setVisible(true)
  }

  const openEditModal = (user) => {
    const permissions = {}
    moduleNames.forEach(name => {
      permissions[name] = permissionToObject(user[name] || '----')
    })
    setFormData({
      CODE: user.CODE,
      NAME: user.NAME,
      permissions,
    })
    setEditingUser(user)
    setVisible(true)
  }

  const closeModal = () => {
    setVisible(false)
    setEditingUser(null)
  }

  const getNextCode = () => {
    const lastCode = users
      .map(u => parseInt(u.CODE))
      .filter(n => !isNaN(n))
      .sort((a, b) => b - a)[0] || 0
    return (lastCode + 1).toString().padStart(3, '0')
  }

  

  const addOrUpdateData = () => {
    const newUser = {
      id: editingUser ? editingUser.id : (Math.max(...users.map(u => u.id)) + 1),
      CODE: formData.CODE,
      NAME: formData.NAME,
    }
    moduleNames.forEach(name => {
      newUser[name] = objectToPermission(formData.permissions[name])
    })

    const updatedUsers = editingUser
      ? users.map(u => (u.id === editingUser.id ? newUser : u))
      : [...users, newUser]

    setUsers(updatedUsers)
    closeModal()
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
            <strong>LEVEL</strong>
          </CCardHeader>

          <CCardBody>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h5 style={{ margin: 0 }}>📋 รายการข้อมูล</h5>
              <CButton onClick={() => {
                if (user?.LEVEL?.MA_LEVEL?.includes('W')) {
                  openAddModal();
                } else {
                  alert('คุณไม่มีสิทธิ์ในการเพิ่มข้อมูล');
                  }   
              }}  style={{ backgroundColor: '#5856D6' }}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span>
              </CButton>
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
            />
          </CCardBody>
        </CCard>
      </CCol>

      <CModal visible={visible} onClose={closeModal} size="lg">
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? 'EDIT LEVEL' : 'LEVEL SETTING'}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm className="d-flex flex-column gap-3">
            <div className="mb-3 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px' , marginLeft: '20px'}}> CODE : </CFormLabel>
              <CFormInput style={{ width: '100px' }} value={formData.CODE} onChange={(e) => setFormData({ ...formData, CODE: e.target.value })}/>
            </div>

            <div className="mb-4 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px' , marginLeft: '20px'}}> NAME : </CFormLabel>
              <CFormInput style={{ width: '300px' }} value={formData.NAME} onChange={(e) => setFormData({ ...formData, NAME: e.target.value })}/>
            </div>

            <table className="table table-bordered text-center align-middle">
              <thead>
                <tr>
                  <th style={{ width: '150px' }}>Module</th>
                  <th>Read</th>
                  <th>Write</th>
                  <th>Edit</th>
                  <th>Delete</th>
                </tr>
              </thead>
            <tbody>
              {moduleNames.map((mod) => (
                <tr key={mod}>
                  <td className="text-start">{mod}</td>
                    {['R', 'W', 'E', 'D'].map((perm) => (
                  <td key={perm}>
                    <CFormCheck
                      checked={formData.permissions[mod][perm]}
                      onChange={() => handlePermissionChange(mod, perm)}
                      disabled={perm !== 'R' && !formData.permissions[mod]['R']}
                      style={perm !== 'R' && !formData.permissions[mod]['R'] ? { backgroundColor: '#e9ecef', pointerEvents: 'none', opacity: 0.8, borderRadius: '5px', padding: '5px' } : {}}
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