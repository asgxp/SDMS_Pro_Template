import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea, CDateRangePicker, CTimePicker } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({ usersData, setUsersData, setFilteredItemsParent, }) => {
  const { t } = useTranslation()
  const [filteredItems, setFilteredItems] = useState([]);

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
          { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
          { key: 'id', label: 'id', _style: { width: '80px' } },
          { key: 'Branch_Name', label: t('BRANCH'), _style: { width: 'auto' } },
          { key: 'Tank_Name', label: t('TANK'), _style: { width: '200px' } },
          { key: 'Time', label: t('TIME'), _style: { width: '180px' } },
          { key: 'OilL', label: t('OIL (L)'), _style: { width: '90px' } },
          { key: 'OilP', label: t('OIL (%)'), _style: { width: '90px' } },
          { key: 'WaterL', label: t('WATER (L)'), _style: { width: '90px' } },
          { key: 'WaterP', label: t('WATER (%)'), _style: { width: '90px' } },
          { key: 'Temp1', label: t('TEMP (C)'), _style: { width: '80px' } },
          { key: 'HeightAlarm', label: t('HIGH ALARM(L)'), _style: { width: '120px' } },
          { key: 'HeightAlert', label: t('HIGH ALERT(L)'), _style: { width: '120px' } },
          { key: 'LowAlarm', label: t('LOW ALARM(L)'), _style: { width: '120px' } },
          { key: 'WaterAlarm', label: t('WATER HIGH ALARM(L)'), _style: { width: '120px' } },
        ]}
        itemsPerPage={20}
        columnFilter
        // onColumnFilterChange={(filter) => {
        //   console.log({ filter });
        // }}
        onFilteredItemsChange={(items) => {
          setFilteredItems(items);                // ของตัวเอง (ถ้ายังอยากเก็บ)
          setFilteredItemsParent(items);          //  ส่งกลับขึ้นไปให้ SmartTable
        }}
        columnSorter
        sorterValue={{ column: 'Time', state: 'desc' }}
        pagination
        scopedColumns={{
          OilL: (item) => <td>{formatNumber(item.OilL)}</td>,
          WaterL: (item) => <td>{formatNumber(item.WaterL)}</td>,
          HeightAlarm: (item) => (
            <td style={{ color: parseFloat(item.OilL) >= parseFloat(item.HeightAlarm) ? 'red' : 'var(--cui-body-color)' }}>
              {formatNumber(item.HeightAlarm)}
            </td>
          ),
          HeightAlert: (item) => (
            <td style={{ color: parseFloat(item.OilL) >= parseFloat(item.HeightAlert) ? 'orange' : 'var(--cui-body-color)' }}>
              {formatNumber(item.HeightAlert)}
            </td>
          ),
          LowAlarm: (item) => (
            <td style={{ color: parseFloat(item.OilL) <= parseFloat(item.LowAlarm) ? 'red' : 'var(--cui-body-color)' }}>
              {formatNumber(item.LowAlarm)}
            </td>
          ),
          WaterAlarm: (item) => (
            <td style={{ color: parseFloat(item.WaterL) >= parseFloat(item.WaterAlarm) ? 'red' : 'var(--cui-body-color)' }}>
              {formatNumber(item.WaterAlarm)}
            </td>
          ),

          Time: (item) => <td>{item.Time}</td>
          ,
          select: (item) => (
            <td>
            </td>
          ),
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
