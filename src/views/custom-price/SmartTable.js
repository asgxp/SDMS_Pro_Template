import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea,
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilLocomotive, cilCheckAlt, cilDollar, cilPrint } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [priceID, setPriceId] = useState('');
  const [branch, setBranch] = useState('');
  const [branchOptions, setBranchOptions] = useState([])
  const [selectedBranch, setSelectedBranch] = useState('')
  const [fuel, setFuel] = useState('');
  const [fuelOptions, setFuelOptions] = useState([])
  const [selectedFuel, setSelectedFuel] = useState('')
  const [type, setType] = useState('');
  const [fuelTypeOptions, setFuelTypeOptions] = useState([])
  const [selectedFuelType, setSelectedFuelType] = useState('')
  const [price, setPrice] = useState('');
  //const [priceAt, setPriceAt] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/UnitPrice/pageFuelGrade',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
          },
          withCredentials: true
        };

        const response = await axiosInstance.request(config);
        const apiData = response.data?.data || [];
        console.log("API Data:", apiData);

        //สร้าง options สำหรับ dropdown
        const branches = [];
        const fuels = [];
        const fuelTypes = [];

        apiData.forEach(item => {
          if (!branches.find(b => b.value === item.Branch_Code)) {
            branches.push({ value: item.Branch_Code, label: item.Branch_Name })
          }
          if (!fuels.find(f => f.value === item.FuelGrade_Code)) {
            fuels.push({ value: item.FuelGrade_Code, label: item.FuelGrade_Name });
          }
          if (!fuelTypes.find(t => t.value === item.FuelGradeType_Code)) {
            fuelTypes.push({ value: item.FuelGradeType_Code, label: item.FuelGradeType_Name });
          }
        })

        setBranchOptions(branches);
        setFuelOptions(fuels);
        setFuelTypeOptions(fuelTypes);

        // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
        const formatted = apiData.map((item, index) => ({
          id: item.id || '',
          Branch_Code: item.Branch_Code || '',
          Branch_Name: item.Branch_Name || '',
          FuelGrade_Code: item.FuelGrade_Code || '',
          FuelGrade_Name: item.FuelGrade_Name || '',
          FuelGradeType_Code: item.FuelGradeType_Code || '',
          FuelGradeType_Name: item.FuelGradeType_Name || '',
          Price: item.Price || '',
          Create_Time: item.Create_Time ? item.Create_Time.split('.')[0] : '',
          // Create_Time: item.Create_Time ? new Date(item.Create_Time).toLocaleDateString('en-GB', {
          //   timeZone: 'UTC',
          //   day: '2-digit',
          //   month: '2-digit',
          //   year: 'numeric',
          //   hour: '2-digit',
          //   minute: '2-digit',
          //   second: '2-digit',
          //   hour12: false
          // }) : '',
          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);

  /*
    const handleExport = () => {
      const fileName = document.querySelector('strong').innerText.trim() + ' REPORT.xlsx';
      const sheetName = document.querySelector('strong').innerText.trim();
  
      // map users → แปลง Branch code เป็น name
      const exportData = exportUsers.map(users => {
        const { EDIT,  ...user } = users;
        return user;
      });
      exportStyledExcel(exportData, columns, fileName, sheetName);
    }
    
  
    const deleteUser = (userId) => {
      setUsers(prevUsers => {
        const filteredUsers = prevUsers.filter(user => user.id !== userId);
  
        // คำนวณจำนวนหน้าหลังลบ
        const totalPagesAfterDelete = Math.ceil(filteredUsers.length / itemsPerPage);
  
        // ถ้าหน้าปัจจุบันเกินหน้าสูงสุด ให้ลด currentPage ลง 1
        setCurrentPage((prevPage) => {
          if (prevPage > totalPagesAfterDelete && prevPage > 1) {
            return prevPage - 1;
          }
          return prevPage;
        });
  
        return filteredUsers;
      });
    };
  */
  /*
const getNextCode = () => {
  // หาค่า CODE ล่าสุดที่เป็นตัวเลข
  const lastCode = users
    .map(user => parseInt(user.CODE, 10))
    .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
    .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

  return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก

};
*/

  const addOrUpdateData = () => {
    if (price === '' || price === null) {
      alert(t("Enter the price you want to change"));
      return;
    }
    //กรุณาใส่เลขที่ต้องการเปลี่ยน
    if (isNaN(price)) {
      alert(t("Please enter the price in numbers only"));
      return;
    }
    //กรุณาใส่เลขที่ต้องการเปลี่ยนเป็นตัวเลขเท่านั้น
  }
  //const newCode = priceCode.trim() ? priceCode : getNextCode();
  //const newDate = new Date().toLocaleDateString('en-GB').split('/').reverse().join('/');

  //const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;
  /*
    const newUser = {
      id: newId,
      CODE: newCode,
      PRICE: price,
      //PRICE_AT: currentDate,
      DATE: newDate,
      BRANCH: branch,
      TYPE: type,
      FUEL: fuel,
      EDIT: '',
    };
  
    setUsers(prevUsers => {
      if (isEditing) {
        return prevUsers.map(user => (user.id === editingUser.id ? newUser : user));
      }
      return [...prevUsers, newUser];
    });
  
    closeModal();
  };
  */
  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setPriceId(user.id);
    setPrice(user.Price);
    setSelectedFuel(user.FuelGrade_Code || '');
    setSelectedBranch(user.Branch_Code || '');
    setSelectedFuelType(user.FuelGradeType_Code || '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setPriceId('');
    setPrice('');
    setSelectedFuel('');
    setSelectedBranch('');
    setSelectedFuelType('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilDollar} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('PRICE INFO')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {/*<div>
                 <CButton style={{ width: "110px" , backgroundColor: '#6e6e6e' , color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint}  style={{ marginRight: '8px' ,fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
               </div>*/}
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              //onDelete={deleteUser}
              currentPage={currentPage}
              branchOptions={branchOptions}    // <-- ส่ง options มาให้ลูก
              fuelOptions={fuelOptions}
              fuelTypeOptions={fuelTypeOptions}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
              key={users.length}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT PRICE') : t('PRICE SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
              <CFormInput
                value={branchOptions.find(b => b.value === selectedBranch)?.label || selectedBranch || ''}
                readOnly
                style={{ width: '200px', backgroundColor: '#e9ecef', cursor: 'not-allowed' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL :')}</CFormLabel>
              <CFormInput
                value={fuelOptions.find(f => f.value === selectedFuel)?.label || selectedFuel || ''}
                readOnly
                style={{ width: '200px', backgroundColor: '#e9ecef', cursor: 'not-allowed' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PRICE :')}</CFormLabel>
              <CFormInput type="text" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '100px' }} placeholder={t("Enter the amount")} />
              <CFormLabel style={{ width: '65px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BAHT/L')}</CFormLabel>
            </div>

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
  );
};

export default SmartTable;