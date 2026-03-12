import { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CCardBody, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CInputGroup, CInputGroupText, CCol, CMultiSelect } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt, cilQrCode } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useSelector } from 'react-redux'
// import CMultiSelect from './MultiSelect';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  openQrCodeModal,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setFilteredItemsParent, }) => {
  const { t } = useTranslation()
  const { user } = useAuth();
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
  const [fuelTypeOptions, setFuelTypeOptions] = useState([]);
  const [selectedFuelType, setSelectedFuelType] = useState('');
  const [miles, setMiles] = useState('');
  const [IDCard, setIDCard] = useState('');
  const [pin, setPin] = useState('');
  const [rate, setRate] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  // ฟังก์ชันสำหรับจัดการการลบข้อมูล
  const handleDelete = async () => {
    if (userToDelete !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const config = {
          method: 'delete',
          maxBodyLength: Infinity,
          url: `/api/Truck/${userToDelete}`,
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
          title: t("Data deleteed successfully"),
          showConfirmButton: false,
          timer: 1800
        });
      } catch (error) {
        console.error("Error deleting truck:", error);
        alert(error?.response?.data?.Error?.message ||
          error?.message ||
          t("An unexpected error occurred"));
      }
    }
  };

  const ApiBranch = useSelector((state) => state.ApiBranch)

  useEffect(() => {

    setBranchOptions(ApiBranch)
    setFuelBranchOptions(ApiBranch)

  }, [ApiBranch])

  // fetch Fuel Type มาแสดงใน dropdown ของ modal edit
  useEffect(() => {
    const fetchFuelTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/FuelGradeType/page", {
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
        console.error("Unable to retrieve Fuel Type data", err);
      }
    };

    fetchFuelTypeOptions();

  }, []);

  // fetch Truck Type มาแสดงใน dropdown ของ modal edit
  useEffect(() => {
    const fetchTruckTypeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/TruckType/page", {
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
        console.error("Unable to retrieve Truck Type data", err);
      }
    };

    fetchTruckTypeOptions();

  }, []);

  // ฟังก์ชันสำหรับจัดการการแก้ไขข้อมูล
  const handleEdit = async () => {
    if (!truckName.trim()) {
      alert(t("Please enter the truck number."));
      return;
    }
    if (!selectedTruckType.trim()) {
      alert(t("Please select the truck type."));
      return;
    }
    if (!selectedFuelType.trim()) {
      alert(t("Please select the fuel type."));
      return;
    }
    if (miles != null && String(miles).trim() !== "" && isNaN(Number(miles))) {
      alert(t("Please enter a valid mileage (numbers only)."));
      return;
    }
    if (rate != null && String(rate).trim() !== "" && isNaN(Number(rate))) {
      alert(t("Please enter a valid rate (numbers only)."));
      return;
    }
    if (!selectedBranch.trim()) {
      alert(t("Please select a truck owner."))
      return;
    }
    const finalFuelBranch =
      selectedFuelBranch.length === 0
        ? ['ALL']
        : selectedFuelBranch.map(b => b.value);

    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.patch(
        `/api/Truck/${userToEdit.Code}`,
        {
          Name: truckName,
          Branch_Code: selectedBranch,
          TruckType_Code: selectedTruckType,
          FuelingBranch: finalFuelBranch,
          IDCard: IDCard,
          PIN: pin.trim() === '' ? null : pin,
          Miles: miles,
          Username: username,
          Password: password.trim() === '' ? null : password,
          LimitFillingMod: 'day',
          LimitFillingDose: 0,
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
      Swal.fire({
        icon: "success",
        title: t("Data updated successfully"),
        showConfirmButton: false,
        timer: 1800
      });
    } catch (error) {
      console.error("Error updating truck:", error);
      alert(t("An error occurred while updating the information"));
    }
  };

  // ฟังก์ชันสำหรับจัดการการเปิด modal Edit 
  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPM_Truck || '----'; // จาก useAuth()

    if (permission.includes('E')) {
      setUserToEdit(targetUser);
      setTruckCode(targetUser.Code);
      setTruckName(targetUser.Name || '');
      setSelectedTruckType(targetUser.TruckType_Code || '');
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
      alert(t("You do not have permission to edit this information"));
    }
  };

  // เปิด modal delete
  const openDeleteModal = (Code) => {
    if (user?.LEVEL?.VIPM_Truck?.includes('D')) {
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
      {/* ตารางแสดงข้อมูลทั้งหมด */}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'Code', label: t('CODE'), _style: { width: '100px' } },
          { key: 'Name', label: t('TRUCK_NUM'), _style: { width: '140px' } },
          { key: 'TruckType_Name', label: t('TYPE'), _style: { width: '180px' } },
          { key: 'Miles', label: t('MILEAGE (KM)'), _style: { width: '100px' } },
          { key: 'KMPerLIT', label: t('FUEL CONS.(KM/L)'), _style: { width: '110px' } },
          { key: 'FuelGradeType_Name', label: t('FUEL'), _style: { width: '130px' } },
          { key: 'Branch_Name', label: t('TRUCK OWNER') },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '150px', flexShrink: 0 }, sorter: false, }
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
            <td style={{ textAlign: 'right' }}>
            </td>
          ),
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openQrCodeModal(item)}>
                <CIcon icon={cilQrCode} size="lg" />
              </CButton>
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

      <CModal visible={editModalOpen} onClose={closeEditModal} size='lg'>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT TRUCK')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm>
            <div className="row row-cols-1 row-cols-lg-2 g-3">
              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('CODE :')}</CFormLabel>
                  <CFormInput type="text" value={truckCode} className="w-100" onChange={(e) => setTruckCode(e.target.value)} placeholder={t("Leave blank to auto-generate")} readOnly />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('TRUCK_NUM :')}</CFormLabel>
                  <CFormInput type="text" value={truckName} className="w-100" onChange={(e) => setTruckName(e.target.value)} placeholder={t("Enter truck number")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('TYPE :')}</CFormLabel>
                  <CFormSelect value={selectedTruckType} className="w-100" onChange={(e) => setSelectedTruckType(e.target.value)}>
                    <option value="" disabled={true}>{t('Select Truck Type')}</option>
                    {truckTypeOptions.map((truck) => (
                      <option key={truck.value} value={truck.value}>
                        {truck.label}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('FUEL :')}</CFormLabel>
                  <CFormSelect value={selectedFuelType} className="w-100" onChange={(e) => setSelectedFuelType(e.target.value)}>
                    <option value="" disabled={true}>{t('Select Fuel')}</option>
                    {fuelTypeOptions.map((fuelType) => (
                      <option key={fuelType.value} value={fuelType.value}>
                        {fuelType.label}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>
                    {t('MILEAGE :')}
                  </CFormLabel>

                  <CInputGroup className="w-100">
                    <CFormInput
                      type="text"
                      value={miles}
                      onChange={(e) => setMiles(e.target.value)}
                      placeholder={t("Enter mileage")}
                    />
                    <CInputGroupText>{t('KM')}</CInputGroupText>
                  </CInputGroup>
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>
                    {t('FUEL CONS. :')}
                  </CFormLabel>

                  <CInputGroup className="w-100">
                    <CFormInput
                      type="text"
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      placeholder={t("Fuel consumption rate")}
                    />
                    <CInputGroupText>{t('KM/L')}</CInputGroupText>
                  </CInputGroup>
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('TRUCK OWNER :')}</CFormLabel>
                  <CFormSelect value={selectedBranch} className="w-100" onChange={(e) => setSelectedBranch(e.target.value)}>
                    <option value="" disabled={true}>{t('Select Owner')}</option>
                    {branchOptions.map((branch) => (
                      <option key={branch.value} value={branch.value}>
                        {branch.label}
                      </option>
                    ))}
                  </CFormSelect>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                <CFormLabel style={{ width: '110px', marginBottom: '0', textAlign: 'right', marginRight: '20px', fontWeight: '500' }}>
                  {t('GAS STATION :')}
                </CFormLabel>
                <CCol style={{ width: '200px' }}>
                  <CMultiSelect
                    options={
                      fuelBranchOptions.map(option => ({
                        ...option,
                        selected: Array.isArray(selectedFuelBranch) &&
                          selectedFuelBranch.some(sel => sel.value === option.value),
                      }))
                    }
                    selectedValues={selectedFuelBranch}
                    onChange={(selectedOptions) => setSelectedFuelBranch(selectedOptions)}
                    className="fuel-branch-select"
                    optionsMaxHeight={250}
                  />
                </CCol>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('ID_CARD :')}</CFormLabel>
                  <CFormInput type="text" value={IDCard} className="w-100" onChange={(e) => setIDCard(e.target.value)} placeholder={t("Enter ID card number")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('PIN :')}</CFormLabel>
                  <CFormInput type="text" value={pin} className="w-100" onChange={(e) => setPin(e.target.value)} placeholder={t("Enter PIN code")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('USERNAME :')}</CFormLabel>
                  <CFormInput type="text" value={username} className="w-100" onChange={(e) => setUsername(e.target.value)} placeholder={t("Enter username")} />
                </div>
              </div>

              <div className="col">
                <div className="d-flex align-items-center mb-2">
                  <CFormLabel style={{ width: '200px', fontWeight: 500, marginBottom: 0 }}>{t('PASSWORD :')}</CFormLabel>
                  <CFormInput type="text" value={password} className="w-100" onChange={(e) => setPassword(e.target.value)} placeholder={t("Enter password")} />
                </div>
              </div>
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
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('DELETE TRUCK')}</CModalTitle>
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
