import React, { useState } from 'react';
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle , CForm , CFormInput, CFormSelect, CFormTextarea} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({ usersData, setUsersData }) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [stockCode, setStockCode] = useState('');
  const [branch, setBranch] = useState('');
  const [tank, setTank] = useState('');
  const [description, setDescription] = useState('');
  const [fuelBefore, setFuelBefore] = useState('');
  const [fuelCurrent, setFuelCurrent] = useState('');
  const [variant, setVariant] = useState('');
  const [editBy, setEditBy] = useState('');

  const formatNumber = (value) => {
  const number = parseFloat(value);
  if (isNaN(number)) return value;
  return number.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

  return (
    <CCardBody>
      <CSmartTable
        items={usersData}
        columns={[
          { key: 'select', label: '', filter: false, sorter: false , _style: { width: '30px' , flexShrink: 0}},
          { key: 'CODE', label: 'CODE', _style: { width: '80px' } },
          { key: 'DATE', label: 'DATE', _style: { width: '190px' } },
          { key: 'BRANCH', label: 'BRANCH', _style: { width: 'auto' }},
          { key: 'TANK', label: 'TANK', _style: { width: 'auto' }},
          { key: 'DESCRIPTION', label: 'DESCRIPTION', _style: { width: '180px' }},
          { key: 'FUEL_BEFORE', label: 'FUEL BEFORE(L)', _style: { width: '120px' } },
          { key: 'CURRENT_FUEL', label: 'CURRENT FUEL (L)', _style: { width: '100px' } },
          { key: 'VARIANT', label: 'VARIANT (L)', _style: { width: '130px' } },
          { key: 'EDIT_BY', label: 'EDIT_BY', _style: { width: '100px' } },
        ]}
        itemsPerPage={10}
        columnFilter
        columnSorter
        pagination
        scopedColumns={{
          VARIANT: (item) => {
          const fuelBefore = Number(item.FUEL_BEFORE) || 0;
          const fuelCurrent = Number(item.CURRENT_FUEL) || 0;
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
          FUEL_BEFORE: (item) => <td>{formatNumber(item.FUEL_BEFORE)}</td>,
          CURRENT_FUEL: (item) => <td>{formatNumber(item.CURRENT_FUEL)}</td>,
          EDIT: (item) => (
            <td>
              <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
                <CIcon icon={cilPencil} size="lg" />
              </CButton>
              <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.id)}>
                <CIcon icon={cilTrash} size="lg" />
              </CButton>
            </td>
          ),
        }}
        tableProps={{ hover: true }}
      />
    </CCardBody>
  );
};

export default SmartTableSelectableExample;
