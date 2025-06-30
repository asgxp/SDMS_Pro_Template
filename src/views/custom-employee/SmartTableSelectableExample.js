import React, { useState, useEffect } from 'react';
import axios from 'axios'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt, cilQrCode } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ 
  usersData, 
  setUsersData, 
  openQrCodeModal,
  currentPage,
  setCurrentPage,
  itemsPerPage, }) => {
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
  const [ID_Card, setID_Card] = useState('');
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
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
        url: `http://192.168.1.14:3000/api/Employee/${userToDelete}`,
        headers: { 
          'Content-Type': 'application/json', 
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      };

      const response = await axios.request(config);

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
      console.error("Error deleting employee:", error);
      alert(error?.response?.data?.Error?.message || "เกิดข้อผิดพลาดขณะลบข้อมูล");
    }
  }
  };

  useEffect(() => {
    const fetchDeptOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Department/page", {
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
        console.error("ไม่สามารถดึงข้อมูลDepartmentได้", err);
      }
    };

    fetchDeptOptions();

  }, []);

    useEffect(() => {
    const fetchTruckOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Truck/page", {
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
        console.error("ไม่สามารถดึงข้อมูลTruckได้", err);
      }
    };

    fetchTruckOptions();

  }, []);

const handleEdit = async () => {
  if (!empName.trim()) {
    alert("กรุณากรอกชื่อ");
    return;
  }
  if (!selectedDept.trim()) {
    alert("กรุณาเลือกแผนก");
    return;
  }
  if (!selectedTruck.trim()) {
    alert("กรุณาเลือกรถ");
    return;
  }
  if (!ID_Card.trim()) {
    alert("กรุณากรอกID-CARD");
    return;
  }
  if (!pin.trim()) {
    alert("กรุณากรอก Pin");
    return;
  }
  if (isNaN(pin)) {
    alert("กรุณากรอก Pin เป็นตัวเลขเท่านั้น");
    return;
  }
  if (!username.trim()) {
    alert("กรุณากรอก Username");
    return;
  }
  if (!password.trim()) {
    alert("กรุณากรอก Password");
    return;
  }
  try {
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
    const response = await axios.patch(
      `http://192.168.1.14:3000/api/Employee/${userToEdit.Code}`,
      {
        Code: empCode,
        Name: empName,
        Dept_Code: selectedDept,
        Truck_Code: selectedTruck,
        IDCard: ID_Card,
        PIN: pin,
        Username: username,
        Password: password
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

    const updatedUsers = usersData.map(user =>
      user.Code === userToEdit.Code
        ? {
            ...user,
            Code: updatedItem.Code,
            Name: updatedItem.Name,
            Dept_Code: updatedItem.Dept_Code,
            Dept_Name: deptOptions.find(b => b.value === updatedItem.Dept_Code)?.label || '',
            Truck_Code: updatedItem.Truck_Code,
            Truck_Name: truckOptions.find(b => b.value === updatedItem.Truck_Code)?.label || '',
            IDCard: updatedItem.IDCard,
            PIN: updatedItem.PIN,
            Username: updatedItem.Username,
            Password: updatedItem.Password,
          }
        : user
    );

    setUsersData(updatedUsers);
    closeEditModal();
  } catch (error) {
    console.error("Error updating employee:", error);
    alert("เกิดข้อผิดพลาดขณะอัปเดตข้อมูล");
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPM_Employee || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setEmpCode(targetUser.Code);
    setEmpName(targetUser.Name);
    setSelectedDept(targetUser.Dept_Code || '');
    setSelectedTruck(targetUser.Truck_Code || '');
    setID_Card(targetUser.IDCard);
    setPin(targetUser.PIN);
    setUsername(targetUser.Username);
    setPassword(targetUser.Password);
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPM_Employee?.includes('D')) {
    setUserToDelete(Code);
    setDeleteModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการลบข้อมูล");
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
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'Code', label: 'CODE', _style: { width: '85px' } },
          { key: 'Name', label: 'Name' },
          { key: 'Dept_Name', label: 'DEPARTMENT' },
          { key: 'Truck_Name', label: 'TRUCK_NUM', _style: { width: '150px' } },
          { key: 'IDCard', label: 'ID_CARD', _style: { width: '150px' } },
          { key: 'EDIT', label: 'EDIT', _style: { width: '150px' , flexShrink: 0},sorter: false, }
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT EMPLOYEE</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE : </CFormLabel>
            <CFormInput type="text" value={empCode} onChange={(e) => setEmpCode(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>NAME : </CFormLabel>
            <CFormInput type="text" value={empName} onChange={(e) => setEmpName(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>DEPARTMENT :</CFormLabel>
              <CFormSelect value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกแผนก</option>
                {deptOptions.map((dept) => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
                ))}
              </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TRUCK_NUM :</CFormLabel>
              <CFormSelect value={selectedTruck} onChange={(e) => setSelectedTruck(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกรถ</option>
                {truckOptions.map((truck) => (
                <option key={truck.value} value={truck.value}>
                  {truck.label}
                </option>
                ))}
              </CFormSelect>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ID CARD :</CFormLabel>
            <CFormInput type="text" value={ID_Card} onChange={(e) => setID_Card(e.target.value)} style={{ width: '200px' }}/>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PIN :</CFormLabel>
            <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>USERNAME :</CFormLabel>
            <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PASSWORD :</CFormLabel>
            <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} />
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
        <CModalHeader closeButton={false} style={{ backgroundColor: '#dc3545', color: 'white',height:'42px' }} className="position-relative">
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE NAME</CModalTitle>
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
  );
};

export default SmartTableSelectableExample;
