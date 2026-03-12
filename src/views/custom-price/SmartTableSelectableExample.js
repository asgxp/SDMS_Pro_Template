import { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CCardBody, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilPencil, cilX } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import Swal from 'sweetalert2';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  branchOptions,
  fuelOptions,
  fuelTypeOptions, }) => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState(null);
  const [priceId, setPriceId] = useState('');
  const [price, setPrice] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('')
  const [selectedFuel, setSelectedFuel] = useState('')
  const [selectedFuelType, setSelectedFuelType] = useState('')

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // ฟังก์ชันสำหรับจัดการการแก้ไขข้อมูล
  const handleEdit = async () => {
    if (price === '' || price === null) {
      alert(t("Enter the price you want to change"));
      return;
    }
    if (isNaN(price)) {
      alert(t("Please enter the price in numbers only"));
      return;
    }
    try {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      const response = await axiosInstance.post(
        `/api/UnitPrice/`,
        {
          Price: price,
          FuelGrade_Code: selectedFuel,
          Branch_Code: selectedBranch,
          PriceAt: 1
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

      const updatedUsers = usersData.map(user => {
        return user.Branch_Code === updatedItem[0].Branch_Code && user.FuelGrade_Code === updatedItem[0].FuelGrade_Code && user.FuelGradeType_Code === updatedItem[0].FuelGradeType_Code
          ? {
            ...user,
            Price: updatedItem[0].Price,
            Branch_Code: updatedItem[0].Branch_Code,
            Branch_Name: branchOptions.find(b => b.value === updatedItem[0].Branch_Code)?.label || '',
            FuelGradeType_Code: updatedItem[0].FuelGradeType_Code,
            FuelGradeType_Name: fuelTypeOptions.find(b => b.value === updatedItem[0].FuelGradeType_Code)?.label || '',
            FuelGrade_Code: updatedItem[0].FuelGrade_Code,
            FuelGrade_Name: fuelOptions.find(b => b.value === updatedItem[0].FuelGrade_Code)?.label || '',
            Create_Time: updatedItem[0].Create_Time ? updatedItem[0].Create_Time.split('.')[0] : '',
          }
          : user
      }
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
      console.error("Error updating price:", error);
      console.error("Error Branch:", selectedBranch);
      alert(error?.response?.data?.Error?.message ||
        error?.message ||
        t("An unexpected error occurred"));
    }//เกิดข้อผิดพลาดขณะอัปเดตข้อมูล
  };

  // เปิด modal แก้ไขข้อมูล และตั้งค่าข้อมูลที่จะแก้ไข
  const openEditModal = (targetUser) => {
    const permission = user?.LEVEL?.VIPT_UnitPrice || '----'; // จาก useAuth()

    if (permission.includes('W')) {
      setUserToEdit(targetUser);
      setPriceId(targetUser.id);
      setPrice(targetUser.Price);
      setSelectedFuel(targetUser.FuelGrade_Code || '');
      setSelectedBranch(targetUser.Branch_Code || '');
      setSelectedFuelType(targetUser.FuelGradeType_Code || '');
      setEditModalOpen(true);
    } else {
      alert(t("You do not have permission to edit this information"));
      //คุณไม่มีสิทธิ์ในการแก้ไขข้อมูล
    }
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
    setUserToEdit(null);
  };

  return (
    <CCardBody>
      {/* แสดงราคาน้ำมันตามสาขาและประเภทน้ำมันที่กำหนดแบบตาราง */}
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'FuelGrade_Name', label: t('FUEL'), _style: { width: 'auto' } },
          { key: 'FuelGradeType_Name', label: t('TYPE'), _style: { width: 'auto' } },
          { key: 'Price', label: t('PRICE (BAHT/L)'), _style: { width: '130px' } },
          { key: 'Create_Time', label: t('TIME'), _style: { width: '200px' } },
          { key: 'EDIT', label: t('EDIT'), _style: { width: '80px', flexShrink: 0 }, sorter: false, }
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
            <td>
            </td>
          ),
          Price: (item) => <td>{formatNumber(item.Price)}</td>,
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />

      <CModal visible={editModalOpen} onClose={closeEditModal}>
        <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>{t('EDIT PRICE')}</CModalTitle>
          <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={closeEditModal}>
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
              <CFormLabel style={{ width: '100px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('PRICE :')}</CFormLabel>
              <CFormInput type="text" value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: '100px' }} placeholder={t("Enter the amount")} /> {/*กรอกจำนวนที่เปลี่ยน*/}
              <CFormLabel style={{ width: '65px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BAHT/L')}</CFormLabel>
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
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
