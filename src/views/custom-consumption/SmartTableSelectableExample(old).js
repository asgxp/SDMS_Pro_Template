import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';

const SmartTableSelectableExample = ({
    usersData,
    setUsersData,
    currentPage,
    setCurrentPage,
    itemsPerPage, }) => {

    const formatNumber = (value, noDecimal = false) => {
        const number = parseFloat(value);
        if (isNaN(number)) return value;
        return number.toLocaleString('en-US', {
            minimumFractionDigits: noDecimal ? 0 : 2,
            maximumFractionDigits: noDecimal ? 0 : 2,
        });
    };


    return (
        <CCardBody>

            <CSmartTable
                items={usersData}
                columns={[
                    { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
                    { key: 'id', label: 'id', _style: { width: '80px' } },
                    { key: 'StatusNew_Time', label: 'DATE', _style: { width: '180px' } },
                    { key: 'Branch_Name', label: 'STATION', _style: { width: 'auto' } },
                    { key: 'Emp_Name', label: 'EMPLOYEE', _style: { width: '200px' } },

                    //{ key: 'Dep_Name', label: 'DEPARTMENT', _style: { width: '150px' }},
                    { key: 'Truck_Name', label: 'TRUCK', _style: { width: '110px' } },
                    //{ key: 'TruckType_Name', label: 'TYPE', _style: { width: '130px' }},

                    { key: 'MilesBefore', label: 'MILES (KM)', _style: { width: '90px' } },
                    { key: 'Truck_KMPerLIT', label: 'RATE (KM/L)', _style: { width: '90px' } },
                    { key: 'Price', label: 'PRICE (BAHT/L)', _style: { width: '110px' } },
                    { key: 'OrderVolume', label: 'ORDER VOLUME(L)', _style: { width: '130px' } },
                    { key: 'OrderAmount', label: 'ORDER AMOUNT(฿)', _style: { width: '130px' } },
                    //{ key: 'Route_Name', label: 'ROUTE', _style: { width: '160px' }},

                    { key: 'Volume', label: 'VOLUME (L)', _style: { width: '130px' } },
                    { key: 'Amount', label: 'AMOUNT (BAHT)', _style: { width: '110px' } },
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
                    MilesBefore: (item) => (<td>{formatNumber(item.MilesBefore, true)}</td>),
                    Truck_KMPerLIT: (item) => (<td>{formatNumber(item.Truck_KMPerLIT, true)}</td>),
                    Price: (item) => (<td>{formatNumber(item.Price)}</td>),
                    Volume: (item) => (<td>{formatNumber(item.Volume)}</td>),
                    Amount: (item) => {
                        const priceRaw = parseFloat(item.Price);
                        const volumeRaw = parseFloat(item.Volume);
                        const amount = priceRaw * volumeRaw;
                        if (isNaN(amount)) return <td>-</td>;
                        return <td>{formatNumber(amount)}</td>;
                    },
                    OrderVolume: (item) => {
                        const dose = parseFloat(item.Dose);
                        const price = parseFloat(item.Price);
                        let volume = '0.00';

                        if (!isNaN(dose) && !isNaN(price)) {
                            if (item.OperationMode === 'Amount') {
                                volume = dose / price;
                            } else if (item.OperationMode === 'Volume') {
                                volume = dose;
                            }
                        }

                        return <td>{isNaN(volume) ? 'FullTank' : formatNumber(volume)}</td>;
                    },

                    OrderAmount: (item) => {
                        const dose = parseFloat(item.Dose);
                        const price = parseFloat(item.Price);
                        let amount = '0.00';
                        console.log("OrderAmount:", item);

                        if (!isNaN(dose) && !isNaN(price)) {
                            if (item.OperationMode === 'Amount') {
                                amount = dose;
                            } else if (item.OperationMode === 'Volume') {
                                amount = dose * price;
                            }
                        }

                        return <td>{isNaN(amount) ? 'FullTank' : formatNumber(amount)}</td>;
                    },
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