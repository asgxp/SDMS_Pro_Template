import React, { useState } from 'react'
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

const permissionModules = [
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

const permissionLetters = ['R', 'W', 'E', 'D']

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { user } = useAuth()
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)
  const [userToEdit, setUserToEdit] = useState(null)
  const [levelCode, setLevelCode] = useState('')
  const [name, setName] = useState('')
  const [permissions, setPermissions] = useState({})

  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.MA_LEVEL || '----'; // จาก useAuth()

    if (permission.includes('E')) {
    setUserToEdit(targetUser)
    setLevelCode(targetUser.CODE)
    setName(targetUser.NAME)


    // แปลง permission string เป็น object สำหรับ checkbox
    const perms = {}
    permissionModules.forEach((mod) => {
      perms[mod] = targetUser[mod] || '----'
    })
    setPermissions(perms)

    setEditModalOpen(true)
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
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
    alert("คุณไม่มีสิทธิ์ในการลบข้อมูล");
    }
  }

  const closeDeleteModal = () => {
    setDeleteModalOpen(false)
    setUserToDelete(null)
  }

  const handleDelete = () => {
    if (userToDelete !== null) {
      setUsersData((prevUsers) => prevUsers.filter((user) => user.id !== userToDelete))
      closeDeleteModal()
    }
  }

  const handlePermissionChange = (module, index) => {
    setPermissions((prev) => {
      const chars = prev[module].split('')
      chars[index] = chars[index] === permissionLetters[index] ? '-' : permissionLetters[index]
      return { ...prev, [module]: chars.join('') }
    })
  }

  const handleEdit = () => {
    if (!userToEdit) return

    const updatedUser = {
      ...userToEdit,
      CODE: levelCode,
      NAME: name,
    }

    permissionModules.forEach((mod) => {
      updatedUser[mod] = permissions[mod]
    })

    const updatedUsers = usersData.map((u) => (u.id === userToEdit.id ? updatedUser : u))
    setUsersData(updatedUsers)
    closeEditModal()
  }

  return (
    <CCardBody>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'CODE', label: 'CODE', _style: { width: '100px' } },
          { key: 'NAME', label: 'NAME' },
          { key: 'EDIT', label: 'EDIT', _style: { width: '120px' }, sorter: false },
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
        scopedColumns={{
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg"/>
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.id)}>
                <CIcon icon={cilTrash} size="lg"/>
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />

      {/* Edit Modal */}
      <CModal visible={editModalOpen} onClose={closeEditModal} size="lg">
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT USER PERMISSION</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="mb-3 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px' , marginLeft: '20px'}}> CODE : </CFormLabel>
              <CFormInput style={{ width: '100px' }} value={levelCode} onChange={(e) => setLevelCode(e.target.value)} />
            </div>

            <div className="mb-4 d-flex align-items-center">
              <CFormLabel className="me-2" style={{ width: '60px' , marginLeft: '20px'}}> NAME : </CFormLabel>
              <CFormInput style={{ width: '300px' }} value={name} onChange={(e) => setName(e.target.value)} />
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
                {permissionModules.map((mod) => (
                  <tr key={mod}>
                    <td className="text-start">{mod}</td>
                    {permissionLetters.map((letter, i) => (
                      <td key={i}>
                        <CFormCheck
                          checked={permissions[mod]?.[i] === letter}
                          onChange={() => handlePermissionChange(mod, i)}
                          disabled={i !== 0 && permissions[mod]?.[0] !== 'R'}
                          style={i !== 0 && permissions[mod]?.[0] !== 'R' ? { backgroundColor: '#e9ecef', pointerEvents: 'none', opacity: 0.8 } : {}}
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
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white',height:'42px' }} className="position-relative">
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE USER PERMISSION</CModalTitle>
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
  )
}

export default SmartTableSelectableExample