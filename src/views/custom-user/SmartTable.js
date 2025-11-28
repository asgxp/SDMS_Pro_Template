import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilUser } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import { useSelector, useDispatch } from 'react-redux'
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'


const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [levelOptions, setLevelOptions] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions([{ label: 'ALL', value: 'ALL' }, ...ApiBranch])

  }, [ApiBranch])


  useEffect(() => {
    const fetchDepartmentOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Department/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = [
          { label: 'ALL', value: 'ALL' },
          ...response.data.data.map(dep => ({
            label: dep.Name,
            value: dep.Code,
          }))
        ];


        setDepartmentOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Department data", err);
      }
    };

    fetchDepartmentOptions();

  }, []);

  useEffect(() => {
    const fetchLevelOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Level/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(level => ({
          label: level.Name,
          value: level.id,
        }));

        setLevelOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Level data", err);
      }
    };

    fetchLevelOptions();

  }, []);


  const handleGenerate = async (page = 1) => {
    try {
      const config = {
        method: 'get',
        maxBodyLength: Infinity,
        url: `/api/USER/page?page=${page}&limit=1000`,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || [];
      console.log("API Data:", apiData);

      const formatted = apiData.map((item) => ({
        Username: item.Username || '',
        Password: item.Password || '',
        Name: item.Name || '',
        Email: item.Email || '',
        PhoneNo: item.PhoneNo || '',
        Branch_Code: item.Branch_Code || '',
        Branch_Name: item.Branch_Name || '',
        Dep_Code: item.Dep_Code || '',
        Dep_Name: item.Dep_Name || '',
        Level_Id: item.Level_Id ?? 1,
        Level_Name: item.Level_Name || '',
        EDIT: '',
      }));

      setUsers(prev => [...prev, ...formatted]);

      if (page < response.data.total_pages) {
        await handleGenerate(page + 1);
      }
    } catch (error) {
      console.error('Error loading paged data:', error);
    }
  };

  useEffect(() => {
    handleGenerate();  // เรียกใช้เมื่อตอน component mount
  }, []);

  // const branchList = [
  //   "ALL",
  //   "สาขาปตท.สุขุมวิท",
  //   "สาขาบางจาก เพลินจิต",
  //   "สาขาเชลล์ สีลม",
  //   "สาขาเอสโซ่ พระราม9",
  //   "สาขาคาลเท็กซ์ เจริญกรุง",
  // ]

  // branchList.sort((a, b) => {
  //   if (a === "ALL") return -1;
  //   if (b === "ALL") return 1;
  //   return a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })
  // }); // เรียงลำดับตามตัวอักษร

  // ฟังก์ชันลบข้อมูล
  const deleteUser = (userName) => {
    setUsers(prevUsers => {
      const filteredUsers = prevUsers.filter(user => user.Username !== userName);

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
  // const getNextCode = () => {
  //   // หาค่า CODE ล่าสุดที่เป็นตัวเลข
  //   const lastCode = users
  //     .map(user => parseInt(user.CODE, 10))
  //     .filter(num => !isNaN(num)) // กรองเฉพาะค่าที่เป็นตัวเลข
  //     .sort((a, b) => b - a)[0] || 0; // หาค่า CODE ที่มากที่สุด

  //   return (lastCode + 1).toString().padStart(3, '0'); // แปลงเป็นเลข 3 หลัก
  // };

  const addOrUpdateData = async () => {
    //if (!deptName.trim()) return;
    // if (!userName.trim()) {
    //   alert("Please enter username");
    //   return;
    // }
    // if (!password.trim()) {
    //   alert("Please enter password");
    //   return;
    // }
    // if (!name.trim()) {
    //   alert("Please enter name");
    //   return;
    // }
    // if (!branch.trim()) {
    //   alert("Please select a branch");
    //   return;
    // }
    // if (!dept.trim()) {
    //   alert("Please select a department");
    //   return;
    // }
    // if (!level.trim()) {
    //   alert("Please select an access level");
    //   return;
    // }

    if (!userName) {
      alert(t('Please enter Username.'));
      return;
    }
    if (!password) {
      alert(t('Please enter Password.'));
      return;
    }
    if (!name) {
      alert(t('Please enter Name.'));
      return;
    }
    if (!phone) {
      alert(t('Please enter PhoneNo.'));
      return;
    }
    if (!selectedBranch) {
      alert(t('Please select a Branch.'));
      return;
    }
    if (!selectedDepartment) {
      alert(t('Please select a Department.'));
      return;
    }
    if (!selectedLevel) {
      alert(t('Please select a Level.'));
      return;
    }

    console.log(" ส่งข้อมูล:", {
      Username: userName,
      Name: name,
      Password: password,
      PhoneNo: phone,
      Email: email,
      Branch_Code: selectedBranch,
      Dep_Code: selectedDepartment,
      Level_Id: selectedLevel
      //Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
    });
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/USER',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Username: userName,
          Name: name,
          Password: password,
          PhoneNo: phone,
          Email: email,
          Branch_Code: selectedBranch,
          Dep_Code: selectedDepartment,
          Level_Id: selectedLevel
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      console.log(" Response Data:", apiData);
      console.log(levelOptions, selectedLevel)

      const newUser = {
        Username: apiData.Username,
        Password: apiData.Password,
        Name: apiData.Name,
        Branch_Code: selectedBranch,
        Branch_Name: branchOptions.find(b => b.value === selectedBranch)?.label || '',
        Dep_Code: selectedDepartment,
        Dep_Name: departmentOptions.find(b => b.value === selectedDepartment)?.label || '',
        Email: apiData.Email,
        PhoneNo: apiData.PhoneNo,
        Level_Id: selectedLevel,
        Level_Name: levelOptions.find(b => b.value === selectedLevel)?.label || '',
        EDIT: '',
      };

      setUsers(prevUsers => {
        if (isEditing) {
          return prevUsers.map(user => (user.Username === editingUser.Username ? newUser : user));
        }
        return [...prevUsers, newUser];
      });

      closeModal();
      Swal.fire({
        icon: "success",
        title: t("Data added successfully"),
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("🔴 ERROR:", error.response?.data || error.message);
      // alert(error.response?.data?.Error?.message || "An error occurred while adding the information");
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  // เปิด modal แก้ไข
  const openEditModal = (user) => {
    setUserName(user.Username);
    setPassword(user.Password);
    setName(user.Name)
    setSelectedBranch(user.Branch_Code || '');
    setEmail(user.Email);
    setPhone(user.PhoneNo);
    setSelectedDepartment(user.Dep_Code || '');
    setSelectedLevel(user.Level_Id ?? '');
    setIsEditing(true);
    setEditingUser(user);
    setVisible(true);
  };

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    setUserName('');
    setPassword('');
    setName('')
    setSelectedBranch('');
    setEmail('');
    setPhone('');
    setSelectedDepartment('');
    setSelectedLevel('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4" style={{ width: '1300px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilUser} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('USER')}</strong>
          </CCardHeader>

          <CCardBody>
            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
              <CButton onClick={() => {
                if (user?.LEVEL?.MA_USER?.includes('W')) {
                  setVisible(true);
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }} style={{ backgroundColor: '#5856D6' }}><span style={{ fontSize: '17px', color: '#FF7F00' }}>✚</span> <span className="always-white-text">{t('User')}</span>
              </CButton>
            </div>
            <SmartTableSelectableExample
              usersData={users}
              setUsersData={setUsers}
              openEditModal={openEditModal}
              onDelete={deleteUser}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              itemsPerPage={itemsPerPage}
            />
          </CCardBody>
        </CCard>
      </CCol>

      {/* MODAL - DEPARTMENT SETTING */}
      <CModal visible={visible} onClose={closeModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{isEditing ? t('EDIT USER') : t('USER SETTING')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>

        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('USERNAME :')}</CFormLabel>
              <CFormInput type="text" value={userName} onChange={(e) => setUserName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Username")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PASSWORD :')}</CFormLabel>
              <CFormInput type="text" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Password")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('NAME :')}</CFormLabel>
              <CFormInput type="text" value={name} onChange={(e) => setName(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Name")} />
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
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('EMAIL :')}</CFormLabel>
              <CFormInput type="text" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Email")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PHONE :')}</CFormLabel>
              <CFormInput type="text" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter Phone Number")} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DEPARTMENT :')}</CFormLabel>
              <CFormSelect value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Department')}</option>
                {departmentOptions.map((department) => (
                  <option key={department.value} value={department.value}>
                    {department.label}
                  </option>
                ))}
              </CFormSelect>
            </div>

            <div style={{ display: 'flex', alignItems: 'center' }}>
              <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('LEVEL :')}</CFormLabel>
              <CFormSelect value={selectedLevel} onChange={(e) => setSelectedLevel(parseInt(e.target.value, 10))} style={{ width: '200px' }}>
                <option value="" disabled={true}>{t('Select Level')}</option>
                {levelOptions.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </CFormSelect>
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