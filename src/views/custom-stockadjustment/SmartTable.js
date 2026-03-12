import { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { useSelector } from 'react-redux'
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton,
  CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilBeaker } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTable = () => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [visible, setVisible] = useState(true);
  const [stockId, setStockId] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [tankOptions, setTankOptions] = useState([]);
  const [selectedTank, setSelectedTank] = useState(null);
  const [description, setDescription] = useState('');
  const [fuelOptions, setFuelOptions] = useState([]);
  const [selectedFuel, setSelectedFuel] = useState(null);
  const [fuelBefore, setFuelBefore] = useState('');
  const [fuelCurrent, setFuelCurrent] = useState('');
  const [variant, setVariant] = useState('');
  const [editBy, setEditBy] = useState('')
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions(ApiBranch)

  }, [ApiBranch])

  useEffect(() => {
    if (!branchOptions || branchOptions.length === 0) return

    if (branchOptions.length === 1) {
      const onlyBranch = branchOptions[0]
      setSelectedBranch(onlyBranch)
      handleBranchChange(onlyBranch)
    } else {
      setSelectedBranch(null)
      setSelectedTank(null)
      setSelectedFuel(null)
      setTankOptions([])
      setFuelBefore('')
    }
  }, [branchOptions])

  const handleBranchChange = async (branch) => {
    setSelectedBranch(branch);
    setSelectedTank(null);
    setSelectedFuel(null);
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

    try {
      const tankRes = await axiosInstance.get("/api/Tank/page", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      const filteredTank = tankRes.data.data.filter(tank => tank.Branch_Code === branch.value);

      // map dropdown
      const tankOptions = filteredTank.map(tank => ({
        label: tank.Name,
        value: tank.Code,
        FuelGrade_Code: tank.FuelGrade_Code,
        FuelGrade_Name: tank.FuelGrade_Name,
        FuelNow: tank.SystemVolume
      }));

      setTankOptions(tankOptions);

      if (tankOptions.length === 1) {
        const onlyTank = tankOptions[0];
        setSelectedTank(onlyTank.value);
        setSelectedFuel({
          label: onlyTank.FuelGrade_Name,
          value: onlyTank.FuelGrade_Code,
        });
        setFuelBefore(onlyTank.FuelNow ?? '');
      }

    } catch (error) {
      console.error("Error loading tanks:", error);
    }
  };

  const handleTankChange = (e) => {
    const selectedTankCode = e.target.value;
    setSelectedTank(selectedTankCode);

    const selected = tankOptions.find(t => t.value === selectedTankCode);
    if (selected) {
      setSelectedFuel({
        label: selected.FuelGrade_Name,
        value: selected.FuelGrade_Code,
      });
      setFuelBefore(selected.FuelNow ?? '');
    } else {
      setSelectedFuel(null);
      setFuelBefore('');
    }
  };

  // ดึงข้อมูลจาก API เมื่อ component ถูก mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const config = {
          method: 'get',
          maxBodyLength: Infinity,
          url: '/api/AdjustOil/page',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
          },
          withCredentials: true
        };

        const response = await axiosInstance.request(config);
        const apiData = response.data?.data || [];

        // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
        const formatted = apiData.map((item, index) => ({
          id: item.id || '',
          Branch_Code: item.Branch_Code || '',
          Branch_Name: item.Branch_Name || '',
          Tank_Code: item.Tank_Code || '',
          Tank_Name: item.Tank_Name || '',
          FuelGrade_Code: item.FuelGrade_Code || '',
          FuelGrade_Name: item.FuelGrade_Name || '',
          FuelNow: item.FuelNow ?? 0,
          FuelActual: item.FuelActual ?? 0,
          Fueldiff: item.Fueldiff ?? 0,
          Description: item.Description || '',
          EDIT: '',
        }));

        setUsers(formatted);
      } catch (error) {
        console.error('API fetch error:', error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const before = parseFloat(fuelBefore);
    const current = parseFloat(fuelCurrent);

    if (!isNaN(before) && !isNaN(current)) {
      const calculatedVariant = current - before;
      setVariant(calculatedVariant.toFixed(2));
    } else {
      setVariant('');
    }
  }, [fuelBefore, fuelCurrent]);

  // ฟังก์ชันเพิ่มข้อมูล
  const addOrUpdateData = async () => {
    if (!selectedBranch?.value?.trim()) {
      alert(t("Please select a branch"))
      return;
    }
    if (!selectedTank?.trim()) {
      alert(t("Please select a tank"))
      return;
    }

    if (!fuelCurrent.trim()) {
      alert(t("Please enter Current Fuel"))
      return;
    }
    if (isNaN(fuelCurrent)) {
      alert(t("Please enter Current Fuel as a number"))
      return;
    }

    const tankObj = tankOptions.find(t => t.value === selectedTank);

    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/AdjustOil',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Branch_Code: selectedBranch?.value,
          Tank_Code: selectedTank,
          FuelGrade_Code: tankObj?.FuelGrade_Code,
          FuelNow: parseFloat(fuelBefore) || 0,
          FuelActual: parseFloat(fuelCurrent) || 0,
          Fueldiff: parseFloat(variant) || 0,
          Description: description,
        },
        withCredentials: true
      };

      const response = await axiosInstance.request(config);
      const apiData = response.data?.data || {};

      const newUser = {
        id: apiData.id,
        Branch_Code: apiData.Branch_Code,
        Branch_Name: branchOptions.find(b => b.value === apiData.Branch_Code)?.label || '',
        Tank_Code: apiData.Tank_Code,
        Tank_Name: tankOptions.find(tank => tank.value === apiData.Tank_Code)?.label || '',
        FuelGrade_Code: apiData.FuelGrade_Code,
        FuelGrade_Name: fuelOptions.find(d => d.value === apiData.FuelGrade_Code)?.label || '',
        FuelNow: apiData.FuelNow ?? null,
        FuelActual: apiData.FuelActual ?? null,
        Description: apiData.Description ?? '',
        Fueldiff: apiData.Fueldiff ?? null,
        EDIT: '',
      };

      setUsers(prevUsers => {
        if (isEditing) {
          return prevUsers.map(user => (user.id === editingUser.id ? newUser : user));
        }
        return [...prevUsers, newUser];
      });
      closeModal();
      Swal.fire({
        icon: "success",
        title: t("Changes saved successfully"),
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("🔴 ERROR:", error.response?.data || error.message);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }
  };

  const handleCancel = () => {
    closeModal();
    Swal.fire({
      icon: "success",
      title: t("Data cleared successfully"),
      showConfirmButton: false,
      timer: 1800
    });
  }
  const closeModal = () => {
    setVisible(false);
    setStockId('');
    setSelectedBranch('');
    setSelectedTank('');
    setSelectedFuel('');
    setDescription('');
    setFuelBefore('');
    setFuelCurrent('');
    setVariant('');
    setEditBy('');
    setIsEditing(false);
    setEditingUser(null);
  };

  return (
    <CRow>
      <CCol>
        <CCard className="mb-4" style={{ width: '600px', margin: 'auto' }}>
          <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CIcon icon={cilBeaker} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
            <strong>{t('STOCK ADJUSTMENT')}</strong>
          </CCardHeader>

          <CCardBody>
            <CForm style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '115px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
                <CFormSelect
                  style={{ width: '200px' }}
                  value={selectedBranch?.value || ''}
                  onChange={(e) => {
                    const selectedBranch = branchOptions.find(opt => opt.value === e.target.value);
                    if (selectedBranch) {
                      handleBranchChange(selectedBranch); // ดึง dispenser ตาม CTL
                    }
                  }}
                >
                  <option value="" disabled>{t('Select Branch')}</option>
                  {branchOptions.map((branch) => (
                    <option key={branch.value} value={branch.value}>{branch.label}</option>
                  ))}
                </CFormSelect>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '155px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK :')}</CFormLabel>
                <CFormSelect value={selectedTank || ''} onChange={handleTankChange} style={{ width: '240px', marginLeft: '0px' }} disabled={!selectedBranch} placeholder={t('Select Tank')}>
                  <option value="" disabled={true}>{t('Select Tank')}</option>
                  {tankOptions.map((tank) => (
                    <option key={tank.value} value={tank.value}>
                      {tank.label}
                    </option>
                  ))}
                </CFormSelect>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL :')}</CFormLabel>
                <CFormInput
                  placeholder={t('Fuel from selected tank')}
                  disabled={true}
                  style={{ width: '200px', marginLeft: "0px" }}
                  value={selectedFuel?.label || ''}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('DESCRIPTION :')}</CFormLabel>
                <CFormTextarea type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={{ width: '200px' }} placeholder={t("Enter details")} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('FUEL_BEFORE :')}</CFormLabel>
                <CFormInput type="text" value={formatNumber(fuelBefore)} onChange={(e) => setFuelBefore(e.target.value)} style={{ width: '200px' }} placeholder={t("Fuel before refueling")} disabled={true} />
                <CFormLabel style={{ width: '20px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>L</CFormLabel>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('CURRENT FUEL :')}</CFormLabel>
                <CFormInput type="text" value={fuelCurrent} onChange={(e) => setFuelCurrent(e.target.value)} style={{ width: '200px' }} placeholder={t("Current fuel level")} />
                <CFormLabel style={{ width: '20px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t()}L</CFormLabel>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '150px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('VARIANT :')}</CFormLabel>
                <CFormInput type="text" value={formatNumber(variant)} onChange={(e) => setVariant(e.target.value)} style={{ width: '200px' }} placeholder={t("Difference")} disabled={true} />
                <CFormLabel style={{ width: '20px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t()}L</CFormLabel>
              </div>

            </CForm>
            <CModalFooter className="d-flex justify-content-end" style={{ marginTop: '20px' }}>
              <CButton style={{ backgroundColor: '#dc3545', color: 'white', marginRight: '10px' }} onClick={handleCancel}>
                {t('Cancel')}
              </CButton>
              <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={() => {
                if (user?.LEVEL?.VIPT_AdjustOil?.includes('W')) {
                  addOrUpdateData();
                } else {
                  alert(t('You do not have permission to add information.'));
                }
              }}>
                {t('Confirm')}
              </CButton>
            </CModalFooter>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
};

export default SmartTable;