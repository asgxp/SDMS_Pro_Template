import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { format, parse } from 'date-fns';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({ usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setFilteredItemsParent, }) => {
  const { t } = useTranslation()
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [stockId, setStockId] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [description, setDescription] = useState('');
  const [fuelBefore, setFuelBefore] = useState('');
  const [fuelCurrent, setFuelCurrent] = useState('');
  const [variant, setVariant] = useState('');
  const [editBy, setEditBy] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (isNaN(date.getTime())) return value;

    const pad = (n) => n.toString().padStart(2, '0');

    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const minute = pad(date.getMinutes());
    const ss = pad(date.getSeconds());

    return `${yyyy}/${mm}/${dd} ${hh}:${minute}:${ss}`
  }

  return (
    <CCardBody>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'id', label: 'id', _style: { width: '80px' } },
          { key: 'Create_Time', label: t('DATE'), _style: { width: '190px' } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: '250px' } },
          { key: 'Tank_Name', label: t('TANK'), _style: { width: 'auto' } },
          { key: 'Description', label: t('DESCRIPTION'), _style: { width: '180px' } },
          { key: 'FuelNow', label: t('FUEL BEFORE(L)'), _style: { width: '130px' } },
          { key: 'FuelActual', label: t('CURRENT FUEL(L)'), _style: { width: '140px' } },
          { key: 'Fueldiff', label: t('VARIANT(L)'), _style: { width: '130px' } },
          { key: 'Create_User', label: t('EDIT_BY'), _style: { width: '100px' } },
        ]}
        itemsPerPage={itemsPerPage}
        onFilteredItemsChange={(items) => {
          setFilteredItems(items);                // ของตัวเอง (ถ้ายังอยากเก็บ)
          setFilteredItemsParent(items);          //  ส่งกลับขึ้นไปให้ SmartTable
        }}
        columnFilter
        columnSorter
        pagination={{
          activePage: currentPage,
          onActivePageChange: setCurrentPage,
          pages: Math.ceil(usersData.length / itemsPerPage),
        }}
        scopedColumns={{
          Fueldiff: (item) => {
            const fuelBefore = Number(item.FuelNow) || 0;
            const fuelCurrent = Number(item.FuelActual) || 0;
            const rawVariant = fuelBefore - fuelCurrent;
            const displayVariant = Math.abs(rawVariant); // แสดงเฉพาะค่าบวก
            return (
              <td style={{ color: rawVariant >= 0 ? 'red' : 'green' }}>
                {formatNumber(displayVariant)}
              </td>
            );
          },
          select: (item) => (
            <td>
            </td>
          ),
          FuelNow: (item) => <td>{formatNumber(item.FuelNow)}</td>,
          FuelActual: (item) => <td>{formatNumber(item.FuelActual)}</td>,
          Create_Time: (item) => <td>{formatDate(item.Create_Time)}</td>,
          EDIT: (item) => (
            <td>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
