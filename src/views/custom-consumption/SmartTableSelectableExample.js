// import React, { useState } from 'react';
// import axiosInstance from '../../utils/axiosInstance'
// import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
// import CIcon from '@coreui/icons-react';
// import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
// import { useAuth } from '../../hooks/useAuth';

// const SmartTableSelectableExample = ({
//   usersData,
//   setUsersData,
//   currentPage,
//   setCurrentPage,
//   itemsPerPage, }) => {

//   const formatNumber = (value, noDecimal = false) => {
//     const number = parseFloat(value);
//     if (isNaN(number)) return value;
//     return number.toLocaleString('en-US', {
//       minimumFractionDigits: noDecimal ? 0 : 2,
//       maximumFractionDigits: noDecimal ? 0 : 2,
//     });
//   };


//   return (
//     <CCardBody>

//       <CSmartTable
//         items={usersData}
//         columns={[
//           { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
//           { key: 'id', label: 'id', _style: { width: '80px' } },
//           { key: 'StatusNew_Time', label: 'DATE', _style: { width: '180px' } },
//           //{ key: 'Branch_Name', label: 'STATION', _style: { width: 'auto' } },
//           { key: 'Emp_Name', label: 'EMPLOYEE', _style: { width: '200px' } },
//           //{ key: 'Dep_Name', label: 'DEPARTMENT', _style: { width: '150px' }},
//           { key: 'Truck_Name', label: 'TRUCK', _style: { width: '110px' } },
//           //{ key: 'TruckType_Name', label: 'TYPE', _style: { width: '130px' }},
//           { key: 'MilesBefore', label: 'MILES (KM)', _style: { width: '90px' } },
//           //{ key: 'Truck_KMPerLIT', label: 'RATE (KM/L)', _style: { width: '90px' } },
//           { key: 'Price', label: 'PRICE (BAHT/L)', _style: { width: '110px' } },
//           { key: 'OrderVolume', label: 'ORDER VOLUME(L)', _style: { width: '130px' } },
//           { key: 'OrderAmount', label: 'ORDER AMOUNT(฿)', _style: { width: '130px' } },
//           //{ key: 'Route_Name', label: 'ROUTE', _style: { width: '160px' }},
//           { key: 'Volume', label: 'VOLUME (L)', _style: { width: '130px' } },
//           { key: 'Amount', label: 'AMOUNT (BAHT)', _style: { width: '110px' } },
//           { key: 'OrderVolume', label: 'TANK BEFORE FUEL(L)', _style: { width: '130px' } },
//           { key: 'OrderAmount', label: 'TANK AFTER FUEL(L)', _style: { width: '130px' } },
//         ]}
//         itemsPerPage={itemsPerPage}
//         columnFilter
//         columnSorter
//         pagination={{
//           activePage: currentPage,
//           onActivePageChange: setCurrentPage,
//           pages: Math.ceil(usersData.length / itemsPerPage),
//         }}
//         scopedColumns={{
//           select: (item) => (
//             <td></td>
//           ),
//           MilesBefore: (item) => (<td>{formatNumber(item.MilesBefore, true)}</td>),
//           Truck_KMPerLIT: (item) => (<td>{formatNumber(item.Truck_KMPerLIT, true)}</td>),
//           Price: (item) => (<td>{formatNumber(item.Price)}</td>),
//           Volume: (item) => (<td>{formatNumber(item.Volume)}</td>),
//           Amount: (item) => {
//             const priceRaw = parseFloat(item.Price);
//             const volumeRaw = parseFloat(item.Volume);
//             const amount = priceRaw * volumeRaw;
//             if (isNaN(amount)) return <td>-</td>;
//             return <td>{formatNumber(amount)}</td>;
//           },
//           OrderVolume: (item) => {
//             const dose = parseFloat(item.Dose);
//             const price = parseFloat(item.Price);
//             let volume = '0.00';

//             if (!isNaN(dose) && !isNaN(price)) {
//               if (item.OperationMode === 'Amount') {
//                 volume = dose / price;
//               } else if (item.OperationMode === 'Volume') {
//                 volume = dose;
//               }
//             }

//             return <td>{isNaN(volume) ? 'FullTank' : formatNumber(volume)}</td>;
//           },

//           OrderAmount: (item) => {
//             const dose = parseFloat(item.Dose);
//             const price = parseFloat(item.Price);
//             let amount = '0.00';
//             console.log("OrderAmount:", item);

//             if (!isNaN(dose) && !isNaN(price)) {
//               if (item.OperationMode === 'Amount') {
//                 amount = dose;
//               } else if (item.OperationMode === 'Volume') {
//                 amount = dose * price;
//               }
//             }

//             return <td>{isNaN(amount) ? 'FullTank' : formatNumber(amount)}</td>;
//           },
//           EDIT: (item) => (
//             <td>
//               <CButton color="gradient" size="sm" onClick={() => openEditModal(item)}>
//                 <CIcon icon={cilPencil} size="lg" />
//               </CButton>
//               <CButton color="gradient" size="sm" className="ml-2" onClick={() => openDeleteModal(item.id)}>
//                 <CIcon icon={cilTrash} size="lg" />
//               </CButton>
//             </td>
//           ),
//         }}
//         tableProps={{ hover: true }}
//       />

//     </CCardBody>
//   );
// };

// export default SmartTableSelectableExample;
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
          // { key: 'id', label: 'id', _style: { width: '80px' } },
          { key: 'StatusNew_Time', label: 'DATE', _style: { width: '180px' } },
          { key: 'Branch_Name', label: 'STATION', _style: { width: 'auto' } },
          { key: 'Emp_Name', label: 'EMPLOYEE', _style: { width: '200px' } },

          { key: 'Dep_Name', label: 'EMPLOYEE DEPARTMENT', _style: { width: '150px' } },
          { key: 'Truck_Name', label: 'TRUCK', _style: { width: '110px' } },
          { key: 'Truck_Branch', label: 'TRUCK OWNER', _style: { width: '150px' } },
          //{ key: 'TruckType_Name', label: 'TYPE', _style: { width: '130px' }},

          { key: 'MilesBefore', label: 'MILEAGE START(KM)', _style: { width: '130px' } },
          { key: 'MilesBehind', label: 'MILEAGE END(KM)', _style: { width: '130px' } },
          { key: 'calcMileage', label: 'MILEAGE (KM)', _style: { width: '90px' } },
          //{ key: 'Truck_KMPerLIT', label: 'RATE (KM/L)', _style: { width: '90px' } },
          { key: 'Price', label: 'PRICE (BAHT/L)', _style: { width: '110px' } },
          // { key: 'OperationMode', label: 'ORDER TYPE', _style: { width: '90px' } },
          { key: 'OrderVolume', label: 'ORDER VOLUME(L)', _style: { width: '130px' } },
          { key: 'OrderAmount', label: 'ORDER AMOUNT(฿)', _style: { width: '130px' } },
          //{ key: 'Route_Name', label: 'ROUTE', _style: { width: '160px' }},

          { key: 'Volume', label: 'VOLUME (L)', _style: { width: '130px' } },
          { key: 'Amount', label: 'AMOUNT (BAHT)', _style: { width: '110px' } },
          { key: 'FuelConsumption', label: 'FUEL CONS.', _style: { width: '100px' } },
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
          MilesBehind: (item) => {
            const val = parseFloat(item.MilesBehind);
            return <td className="text-center">{isNaN(val) ? '-' : formatNumber(item.MilesBehind, true)}</td>
          },
          calcMileage: (item) => {
            const before = parseFloat(item.MilesBefore);
            const behind = parseFloat(item.MilesBehind);
            const mileage = behind - before;
            if (isNaN(behind)) return <td className="text-center">-</td>;
            return <td className="text-center">{isNaN(mileage) ? '-' : formatNumber(mileage, true)}</td>;
          },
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
            // console.log("OrderAmount:", item);

            if (!isNaN(dose) && !isNaN(price)) {
              if (item.OperationMode === 'Amount') {
                amount = dose;
              } else if (item.OperationMode === 'Volume') {
                amount = dose * price;
              }
            }

            return <td>{isNaN(amount) ? 'FullTank' : formatNumber(amount)}</td>;
          },
          'FuelConsumption': (item) => {
            const before = parseFloat(item.MilesBefore);
            const behind = parseFloat(item.MilesBehind);
            const mileage = behind - before;
            const volume = parseFloat(item.Volume);

            // เช็คกรณี MILEAGE เป็น NaN หรือค่าติดลบ หรือ Volume ไม่ valid
            if (isNaN(mileage) || mileage < 0 || isNaN(volume) || volume <= 0) {
              return <td className="text-center">-</td>;
            }

            const fuelConsumption = mileage / volume;
            return <td className="text-center">{formatNumber(fuelConsumption)}</td>;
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

    </CCardBody >
  );
};

export default SmartTableSelectableExample;