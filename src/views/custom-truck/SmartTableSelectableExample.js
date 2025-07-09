import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CCol, CFormTextarea} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import MultiSelect from './MultiSelect';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector, useDispatch } from 'react-redux'
import CMultiSelect from './MultiSelect';
import { it } from 'date-fns/locale';

const SmartTableSelectableExample = ({   
  usersData, 
  setUsersData, 
  currentPage,
  setCurrentPage,
  itemsPerPage, }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [truckCode, setTruckCode] = useState('');
  const [truckName, setTruckName] = useState('');
  const [truckTypeOptions, setTruckTypeOptions] = useState([]);
  const [selectedTruckType, setSelectedTruckType] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [fuelBranchOptions, setFuelBranchOptions] = useState([]);
  const [selectedFuelBranch, setSelectedFuelBranch] = useState([]);
  const [limit, setLimit] = useState('');
  const [unit, setUnit] = useState('');
  const [fuelTypeOptions, setFuelTypeOptions] = useState([]);
  const [selectedFuelType, setSelectedFuelType] = useState('');
  const [miles, setMiles] = useState('');
  const [IDCard, setIDCard] = useState('');
  const [pin, setPin] = useState('');
  const [rate, setRate] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const formatNumber = (value) => {
  const number = parseFloat(value);
  if (isNaN(number)) return value;
  return number.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  };
/*
  const branchList = [
    "สาขาปตท.สุขุมวิท",
    "สาขาบางจาก เพลินจิต",
    "สาขาเชลล์ สีลม",
    "สาขาเอสโซ่ พระราม9",
    "สาขาคาลเท็กซ์ เจริญกรุง",
  ]
    branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร
*/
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
        url: `http://192.168.1.14:3000/api/Truck/${userToDelete}`,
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
      console.error("Error deleting truck:", error);
      alert(error?.response?.data?.Error?.message || "เกิดข้อผิดพลาดขณะลบข้อมูล");
    }
  }
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)
  
  useEffect(() => {
  
      setBranchOptions(ApiBranch)
      setFuelBranchOptions(ApiBranch)
  
  }, [ApiBranch])

  useEffect(() => {
    const fetchFuelTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/FuelGradeType/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(fueltype => ({
          label: fueltype.Name,
          value: fueltype.Code,
        }));

        setFuelTypeOptions(options);

      } catch (err) {
        console.error("ไม่สามารถดึงข้อมูลประเภทเชื้อเพลิงได้", err);
      }
    };

    fetchFuelTypeOptions();

  }, []);

    useEffect(() => {
    const fetchTruckTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axios.get("http://192.168.1.14:3000/api/TruckType/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(trucktype => ({
          label: trucktype.Name,
          value: trucktype.Code,
        }));

        setTruckTypeOptions(options);

      } catch (err) {
        console.error("ไม่สามารถดึงข้อมูลประเภทรถได้", err);
      }
    };

    fetchTruckTypeOptions();

  }, []);
  

const handleEdit = async () => {
  if (!truckName.trim()) {
    alert("กรุณากรอกเลขรถ");
    return;
  }
  if (!selectedTruckType.trim()) {
    alert("กรุณาเลือกประเภทรถ");
    return;
  }
if (limit != null && String(limit).trim() !== "" && isNaN(Number(limit))) {
  alert("กรุณากรอกปริมาณน้ำมันให้ถูกต้อง (ต้องเป็นตัวเลข)");
  return;
}
  if (!selectedFuelType.trim()) {
    alert("กรุณาเลือกประเภทน้ำมัน");
    return;
  }
if (miles != null && String(miles).trim() !== "" && isNaN(Number(miles))) {
  alert("กรุณากรอกเลขไมล์ให้ถูกต้อง (ต้องเป็นตัวเลข)");
  return;
}
if (rate != null && String(rate).trim() !== "" && isNaN(Number(rate))) {
  alert("กรุณากรอกปริมาณน้ำมันให้ถูกต้อง (ต้องเป็นตัวเลข)");
  return;
}
  if (!selectedBranch.trim()) {
    alert("กรุณาเลือกสาขา");
    return;
  }
  const finalFuelBranch =
  selectedFuelBranch.length === 0
    ? ['ALL']
    : selectedFuelBranch.map(b => b.value); 
  
    try {
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
    const response = await axios.patch(
      `http://192.168.1.14:3000/api/Truck/${userToEdit.Code}`,
      {
      // Code: truckCode,
      Name: truckName,
      Branch_Code: selectedBranch,
      TruckType_Code: selectedTruckType,
      FuelingBranch: finalFuelBranch,
      IDCard: IDCard,
      PIN: pin.trim() === '' ? null : pin,
      Miles: miles,
      Username: username,
      Password: password.trim() === '' ? null : password,
      LimitFillingMod: unit,
      LimitFillingDose: limit,
      FuelGradeType_Code: selectedFuelType,
      KMPerLIT: rate,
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
            Branch_Code: selectedBranch,
            Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
            TruckType_Code: selectedTruckType,
            TruckType_Name: truckTypeOptions.find(b => b.value === selectedTruckType)?.label || '',
            FuelingBranch: finalFuelBranch,
            IDCard: updatedItem.IDCard,
            PIN: updatedItem.PIN,
            Miles: updatedItem.Miles,
            LimitFillingMod: updatedItem.LimitFillingMod,
            LimitFillingDose: updatedItem.LimitFillingDose,
            FuelGradeType_Code: selectedFuelType,
            FuelGradeType_Name: fuelTypeOptions.find(b => b.value === selectedFuelType)?.label || '',
            KMPerLIT: updatedItem.KMPerLIT,
            Username: updatedItem.Username,
            Password: updatedItem.Password,
          }
        : user
    );
  
    setUsersData(updatedUsers);
    closeEditModal();
  } catch (error) {
    console.error("Error updating truck:", error);
    alert("เกิดข้อผิดพลาดขณะอัปเดตข้อมูล");
  }
};

const openEditModal = (targetUser) => {
  const permission = user?.LEVEL?.VIPM_Truck || '----'; // จาก useAuth()

  if (permission.includes('E')) {
    setUserToEdit(targetUser);
    setTruckCode(targetUser.Code);
    setTruckName(targetUser.Name || '');
    setSelectedTruckType(targetUser.TruckType_Code || '');
    setLimit(targetUser.LimitFillingDose ?? 0);
    setUnit(targetUser.LimitFillingMod || 'L/DAY');
    setSelectedFuelType(targetUser.FuelGradeType_Code || '');
    setMiles(targetUser.Miles ?? 0);
    setRate(targetUser.KMPerLIT ?? 0);
    setIDCard(targetUser.IDCard || '');
    setPin('');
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
    setUsername(targetUser.Username);
    setPassword('');
    setEditModalOpen(true);
  } else {
    alert("คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล");
  }
  };

  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPM_Truck?.includes('D')) {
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
          { key: 'Code', label: 'CODE', _style: { width: '100px' } },
          { key: 'Name', label: 'NAME', _style: { width: '130px' }},
          { key: 'TruckType_Name', label: 'TYPE', _style: { width: '180px' }},
          { key: 'LimitFillingDose', label: 'LIMIT', _style: { width: '80px' }},
          { key: 'LimitFillingMod', label: 'UNIT', _style: { width: '130px' }},
          { key: 'FuelGradeType_Name', label: 'FUEL', _style: { width: '130px' } },
          { key: 'Branch_Name', label: 'BRANCH' },
          { key: 'EDIT', label: 'EDIT', _style: { width: '100px' , flexShrink: 0},sorter: false, }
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
            <td style={{ textAlign: 'right' }}>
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
          LimitFillingDose: (item) => (
            <td>{formatNumber(item.LimitFillingDose)}</td>
          ),
          LimitFillingMod: (item) => (
            <td style={{ textAlign: 'left' }}>
              {{
                day: 'L/DAY',
                month: 'L/MONTH',
                year: 'L/YEAR',
              }[item.LimitFillingMod] || item.LimitFillingMod}
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />


      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT TRUCK</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CODE : </CFormLabel>
            <CFormInput type="text" value={truckCode} onChange={(e) => setTruckCode(e.target.value)} style={{ width: '200px' }} readOnly/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>NAME : </CFormLabel>
            <CFormInput type="text" value={truckName} onChange={(e) => setTruckName(e.target.value)} style={{ width: '200px' }}/>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>TYPE :</CFormLabel>
              <CFormSelect value={selectedTruckType} onChange={(e) => setSelectedTruckType(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกประเภทรถ</option>
                {truckTypeOptions.map((truck) => (
                <option key={truck.value} value={truck.value}>
                  {truck.label}
                </option>
                ))}
              </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>LIMIT :</CFormLabel>
            <CFormInput type="text" value={limit} onChange={(e) => setLimit(e.target.value)} style={{ width: '80px' }} placeholder="ปริมาณ" />
            <CFormLabel style={{ width: '60px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>UNIT :</CFormLabel>
            <CFormSelect value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: '140px' }}>
              <option value="">เลือกหน่วย</option>
                <option value="day">L/DAY</option>
                <option value="month">L/MONTH</option>
                <option value="year">L/YEAR</option>
                {/* เพิ่มหมวดหมู่อื่นๆ ตามต้องการ */}
            </CFormSelect>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL :</CFormLabel>
              <CFormSelect value={selectedFuelType} onChange={(e) => setSelectedFuelType(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกชนิดน้ำมัน</option>
                {fuelTypeOptions.map((fuelType) => (
                <option key={fuelType.value} value={fuelType.value}>
                  {fuelType.label}
                </option>
                ))}
              </CFormSelect>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>MILES : </CFormLabel>
            <CFormInput type="text" value={miles} onChange={(e) => setMiles(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>CONS. RATE :</CFormLabel>
              <CFormInput type="text" value={rate} onChange={(e) => setRate(e.target.value)} style={{ width: '140px' }} />
              <CFormLabel style={{ width: '50px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>KM/L</CFormLabel>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>ID_CARD : </CFormLabel>
            <CFormInput type="text" value={IDCard} onChange={(e) => setIDCard(e.target.value)} style={{ width: '200px' }}/>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PIN : </CFormLabel>
            <CFormInput type="text" value={pin} onChange={(e) => setPin(e.target.value)} style={{ width: '200px' }} placeholder="กรอก PIN ใหม่" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center'  , marginBottom: '10px'}}>
            <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>BRANCH :</CFormLabel>
              <CFormSelect value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>เลือกสาขา</option>
                {branchOptions.map((branch) => (
                <option key={branch.value} value={branch.value}>
                  {branch.label}
                </option>
                ))}
              </CFormSelect>
          </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px'  }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>FUEL STATION :</CFormLabel>
              <CCol style={{ width: '200px' }}>
                <CMultiSelect
                  options={fuelBranchOptions}
                  selectedValues={Object.values(selectedFuelBranch).map(item => item.value)}
                  onChange={setSelectedFuelBranch}
                />
              </CCol>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' , marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>USERNAME :</CFormLabel>
              <CFormInput type="text" value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Username" />
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0' , textAlign: 'right', marginRight: '10px' , fontWeight: '500' }}>PASSWORD :</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder="กรอก Password ใหม้" />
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
          <CModalTitle style={{fontSize:'17px', flex: 1}}>DELETE TRUCK</CModalTitle>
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
