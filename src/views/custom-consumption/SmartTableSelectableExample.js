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
import React, { useState, useMemo } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { CBadge, CCardBody, CFormCheck, CFormLabel, CSmartTable, CButton, CModal, CModalHeader, CModalBody, CModalFooter, CModalTitle, CForm, CFormInput, CFormSelect, CFormTextarea } from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { cilTrash, cilPencil, cilX, cilCheckAlt } from '@coreui/icons';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from 'react-i18next'

const SmartTableSelectableExample = ({
  usersData,
  setUsersData,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setFilteredItemsParent, }) => {
  const { t } = useTranslation()
  const [filteredItems, setFilteredItems] = useState([]);

  const formatNumber = (value, noDecimal = false) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: noDecimal ? 0 : 2,
      maximumFractionDigits: noDecimal ? 0 : 2,
    });
  };

  // === Summary calculation ===
  const summary = useMemo(() => {
    if (!usersData || usersData.length === 0) return null;

    // ตัวช่วยคำนวณผลรวม
    const sum = (key) =>
      usersData.reduce((acc, item) => acc + (parseFloat(item[key]) || 0), 0);

    // คำนวณ ORDER VOLUME (L)
    const totalOrderVolume = usersData.reduce((acc, item) => {
      const dose = parseFloat(item.Dose);
      const price = parseFloat(item.Price);
      let volume = 0;

      if (!isNaN(dose) && !isNaN(price)) {
        if (item.OperationMode === 'Amount') {
          volume = dose / price;
        } else if (item.OperationMode === 'Volume') {
          volume = dose;
        }
      }
      if (!volume || volume === 0) {
        volume = parseFloat(item.Volume) || 0;
      }

      return acc + volume;
    }, 0);

    // คำนวณ ORDER AMOUNT (฿)
    const totalOrderAmount = usersData.reduce((acc, item) => {
      const dose = parseFloat(item.Dose);
      const price = parseFloat(item.Price);
      let amount = 0;

      if (!isNaN(dose) && !isNaN(price)) {
        if (item.OperationMode === 'Amount') {
          amount = dose;
        } else if (item.OperationMode === 'Volume') {
          amount = dose * price;
        }
      }
      if (!amount || amount === 0) {
        amount = parseFloat(item.Amount) || 0;
      }

      return acc + amount;
    }, 0);

    // คำนวณ VOLUME และ AMOUNT
    const totalVolume = sum('Volume');
    const totalAmount = sum('Amount');

    // ค่าเฉลี่ย Fuel Consumption
    const validFuelCons = usersData
      .map((item) => {
        const before = parseFloat(item.MilesBefore);
        const behind = parseFloat(item.MilesBehind);
        const mileage = behind - before;
        const volume = parseFloat(item.Volume);
        if (isNaN(mileage) || mileage <= 0 || isNaN(volume) || volume <= 0) return null;
        return mileage / volume;
      })
      .filter((v) => v !== null);

    const avgFuelConsumption =
      validFuelCons.length > 0
        ? validFuelCons.reduce((a, b) => a + b, 0) / validFuelCons.length
        : 0;

    return {
      totalOrderVolume,
      totalOrderAmount,
      totalVolume,
      totalAmount,
      avgFuelConsumption,
    };
  }, [usersData]);
  // const summaryRow = useMemo(() => {
  //   if (!usersData.length) return null;

  //   let totalOrderVolume = 0;
  //   let totalOrderAmount = 0;
  //   let totalVolume = 0;
  //   let totalAmount = 0;
  //   let totalMileage = 0;
  //   let validFuelConsCount = 0;

  //   usersData.forEach(item => {
  //     const dose = parseFloat(item.OrderVolume);
  //     const price = parseFloat(item.Price);
  //     const volume = parseFloat(item.Volume);
  //     const amount = parseFloat(item.Amount);

  //     // ORDER VOLUME
  //     if (!isNaN(dose) && !isNaN(price)) {
  //       if (item.OperationMode === 'Amount') {
  //         totalOrderVolume += dose / price;
  //       } else if (item.OperationMode === 'Volume') {
  //         totalOrderVolume += dose;
  //       }
  //     }

  //     // ORDER AMOUNT
  //     if (!isNaN(dose) && !isNaN(price)) {
  //       if (item.OperationMode === 'Amount') {
  //         totalOrderAmount += dose;
  //       } else if (item.OperationMode === 'Volume') {
  //         totalOrderAmount += dose * price;
  //       }
  //     }

  //     // VOLUME
  //     if (!isNaN(volume)) totalVolume += volume;

  //     // AMOUNT
  //     if (!isNaN(amount)) totalAmount += amount;

  //     // FUEL CONS. → ค่าเฉลี่ย (mileage / volume)
  //     const before = parseFloat(item.MilesBefore);
  //     const behind = parseFloat(item.MilesBehind);
  //     if (!isNaN(before) && !isNaN(behind) && behind > before && !isNaN(volume) && volume > 0) {
  //       const mileage = behind - before;
  //       totalMileage += mileage / volume;
  //       validFuelConsCount++;
  //     }
  //   });

  //   const avgFuelCons = validFuelConsCount > 0 ? totalMileage / validFuelConsCount : 0;

  //   return {
  //     id: 'summary',
  //     Branch_Name: 'TOTAL',
  //     OrderVolume: formatNumber(totalOrderVolume),
  //     OrderAmount: formatNumber(totalOrderAmount),
  //     Volume: formatNumber(totalVolume),
  //     Amount: formatNumber(totalAmount),
  //     FuelConsumption: formatNumber(avgFuelCons),
  //   };
  // }, [usersData]);

  // //  รวม usersData + summaryRow
  // const tableData = summaryRow ? [...usersData, summaryRow] : usersData;

  return (
    <>
      <CCardBody>

        <CSmartTable
          items={usersData}
          columns={[
            { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
            // { key: 'id', label: 'id', _style: { width: '80px' } },
            { key: 'StatusNew_Time', label: t('DATE'), _style: { width: '180px' } },
            { key: 'Branch_Name', label: t('GAS STATION'), _style: { width: 'auto' } },
            { key: 'Emp_Name', label: t('EMPLOYEE'), _style: { width: '200px' } },
            { key: 'Emp_Branch', label: t('BRANCH'), _style: { width: '200px' } },
            { key: 'Dep_Name', label: t('DEPARTMENT'), _style: { width: '150px' } },
            { key: 'Truck_Name', label: t('TRUCK'), _style: { width: '110px' } },
            { key: 'Truck_Branch', label: t('TRUCK OWNER'), _style: { width: '150px' } },
            { key: 'TruckType_Name', label: t('TYPE'), _style: { width: '130px' } },
            { key: 'MilesBefore', label: t('MILEAGE START(KM)'), _style: { width: '130px' } },
            { key: 'MilesBehind', label: t('MILEAGE END(KM)'), _style: { width: '130px' } },
            { key: 'calcMileage', label: t('MILEAGE (KM)'), _style: { width: '90px' } },
            //{key: 'Truck_KMPerLIT', label: 'RATE (KM/L)', _style: {width: '90px' } },
            { key: 'Price', label: t('PRICE (BAHT/L)'), _style: { width: '110px' } },
            // {key: 'OperationMode', label: 'ORDER TYPE', _style: {width: '90px' } },
            { key: 'OrderVolume', label: t('ORDER VOLUME(L)'), _style: { width: '130px' } },
            { key: 'OrderAmount', label: t('ORDER AMOUNT(฿)'), _style: { width: '130px' } },
            //{key: 'Route_Name', label: 'ROUTE', _style: {width: '160px' }},
            { key: 'Volume', label: t('VOLUME (L)'), _style: { width: '130px' } },
            { key: 'Amount', label: t('AMOUNT (BAHT)'), _style: { width: '110px' } },
            { key: 'FuelConsumption', label: t('FUEL CONS.'), _style: { width: '100px' } },
            { key: 'Description', label: t('DESCRIPTION'), _style: { width: '200px' } },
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
            select: (item) => (
              <td></td>
            ),
            StatusNew_Time: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.StatusNew_Time}</td>),
            Branch_Name: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.Branch_Name}</td>),
            Emp_Name: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.Emp_Name}</td>),
            Emp_Branch: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.Emp_Branch}</td>),
            Dep_Name: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.Dep_Name}</td>),
            Truck_Name: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.Truck_Name}</td>),
            Truck_Branch: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.Truck_Branch}</td>),
            TruckType_Name: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.TruckType_Name}</td>),
            Description: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{item.Description}</td>),
            MilesBefore: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{formatNumber(item.MilesBefore, true)}</td>),
            MilesBehind: (item) => {
              const val = parseFloat(item.MilesBehind);
              return <td className="text-center" style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{isNaN(val) ? '-' : formatNumber(item.MilesBehind, true)}</td>
            },
            calcMileage: (item) => {
              const before = parseFloat(item.MilesBefore);
              const behind = parseFloat(item.MilesBehind);
              const mileage = behind - before;
              if (isNaN(behind)) return <td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }} className="text-center">-</td>;
              return <td className="text-center" style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{isNaN(mileage) ? '-' : formatNumber(mileage, true)}</td>;
            },
            Truck_KMPerLIT: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{formatNumber(item.Truck_KMPerLIT, true)}</td>),
            Price: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{formatNumber(item.Price)}</td>),
            Volume: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{formatNumber(item.Volume)}</td>),
            // Amount: (item) => {
            //   const priceRaw = parseFloat(item.Price);
            //   const volumeRaw = parseFloat(item.Volume);
            //   const amount = priceRaw * volumeRaw;
            //   if (isNaN(amount)) return <td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>-</td>;
            //   return <td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{formatNumber(amount)}</td>;
            // },
            Amount: (item) => (<td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{formatNumber(item.Amount)}</td>),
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

              return <td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{isNaN(volume) ? 'FullTank' : formatNumber(volume)}</td>;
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

              return <td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }}>{isNaN(amount) ? 'FullTank' : formatNumber(amount)}</td>;
            },
            'FuelConsumption': (item) => {
              const before = parseFloat(item.MilesBefore);
              const behind = parseFloat(item.MilesBehind);
              const mileage = behind - before;
              const volume = parseFloat(item.Volume);

              // เช็คกรณี MILEAGE เป็น NaN หรือค่าติดลบ หรือ Volume ไม่ valid
              if (isNaN(mileage) || mileage < 0 || isNaN(volume) || volume <= 0) {
                return <td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }} className="text-center">-</td>;
              }

              const fuelConsumption = mileage / volume;
              return <td style={{ color: item.JobStatus === 'M' ? 'red' : 'black' }} className="text-center">{formatNumber(fuelConsumption)}</td>;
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
      <CCardBody>

        <CSmartTable
          items={summary ? [summary] : []}
          columns={[
            { key: 'select', label: '', filter: false, sorter: false, _style: { width: '30px', flexShrink: 0 } },
            // { key: 'id', label: 'id', _style: { width: '80px' } },
            { key: 'StatusNew_Time', label: '', _style: { width: '180px' } },
            { key: 'Branch_Name', label: '', _style: { width: 'auto' } },
            { key: 'Emp_Name', label: '', _style: { width: '200px' } },
            { key: 'Emp_Branch', label: '', _style: { width: '200px' } },
            { key: 'Dep_Name', label: '', _style: { width: '150px' } },
            { key: 'Truck_Name', label: '', _style: { width: '110px' } },
            { key: 'Truck_Branch', label: '', _style: { width: '150px' } },
            { key: 'TruckType_Name', label: '', _style: { width: '130px' } },
            { key: 'MilesBefore', label: '', _style: { width: '130px' } },
            { key: 'MilesBehind', label: '', _style: { width: '130px' } },
            { key: 'calcMileage', label: t('OVERALL SUMMARY'), _style: { width: '180px' } },
            //{ key: 'Truck_KMPerLIT', label: 'RATE (KM/L)', _style: { width: '90px' } },
            { key: 'Price', label: '', _style: { width: '110px' } },
            // { key: 'OperationMode', label: 'ORDER TYPE', _style: { width: '90px' } },
            { key: 'OrderVolume', label: t('ORDER VOLUME(L)'), _style: { width: '130px' } },
            { key: 'OrderAmount', label: t('ORDER AMOUNT(฿)'), _style: { width: '130px' } },
            //{ key: 'Route_Name', label: 'ROUTE', _style: { width: '160px' }},
            { key: 'Volume', label: t('VOLUME (L)'), _style: { width: '130px' } },
            { key: 'Amount', label: t('AMOUNT (BAHT)'), _style: { width: '110px' } },
            { key: 'FuelConsumption', label: t('FUEL CONS.'), _style: { width: '100px' } },
            { key: 'Description', label: '', _style: { width: '200px' } },
          ]}
          itemsPerPage={1}
          columnFilter={false}
          columnSorter={false}
          pagination={false}
          scopedColumns={{
            select: (item) => (
              <td></td>
            ),
            StatusNew_Time: (item) => (<td></td>),
            Branch_Name: (item) => (<td></td>),
            Emp_Name: (item) => (<td></td>),
            Emp_Branch: (item) => (<td></td>),
            Dep_Name: (item) => (<td></td>),
            Truck_Name: (item) => (<td></td>),
            Truck_Branch: (item) => (<td></td>),
            TruckType_Name: (item) => (<td></td>),
            MilesBefore: (item) => (<td></td>),
            MilesBehind: (item) => (<td></td>),
            calcMileage: (item) => (<td></td>),
            Truck_KMPerLIT: (item) => (<td></td>),
            Price: (item) => (<td></td>),
            Volume: () => <td>{formatNumber(summary?.totalVolume ?? 0)}</td>,
            Amount: () => <td>{formatNumber(summary?.totalAmount ?? 0)}</td>,
            OrderVolume: () => <td>{formatNumber(summary?.totalOrderVolume ?? 0)}</td>,
            OrderAmount: () => <td>{formatNumber(summary?.totalOrderAmount ?? 0)}</td>,
            FuelConsumption: () => <td>{formatNumber(summary?.avgFuelConsumption ?? 0)}</td>,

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
    </>
  );
};

export default SmartTableSelectableExample;