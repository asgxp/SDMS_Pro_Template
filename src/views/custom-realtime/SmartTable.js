import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
  CContainer, CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import CIcon from '@coreui/icons-react';
import { useSelector } from 'react-redux'
import { cilX, cilIndustry, cilCheckAlt, cilPrint } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faToiletsPortable } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { Liquid } from '@ant-design/plots';
import '../../scss/style.scss';
import nozzleWorking from '../../assets/images/P1.gif';
import darkWorking from '../../assets/images/darkNozzle.gif';
import nozzleReady from '../../assets/images/nozzleReady.gif';
import darkReady from '../../assets/images/darkReady.gif';
import nozzleIdle from '../../assets/images/idle.png';
import nozzleUp from '../../assets/images/nozzleUp.png';
import nozzleOffline from '../../assets/images/offline.png';
import nozzleNoCTL from '../../assets/images/noController.png';
/*import { color } from 'html2canvas/dist/types/css/types/color.js';*/

// นำเข้า useBranch hook
import { useBranch } from '../../contexts/BranchContext'; // <--- เพิ่มบรรทัดนี้

// useEffect(() => {
//   let socket = new WebSocket(`ws://192.168.1.17:3000/WebSocket/SDMS`)
//   let heartbeatInterval = null

//   socket.onopen = () => {
//     console.log('Connected to server')
//     heartbeatInterval = setInterval(() => {
//       if (socket.readyState === WebSocket.OPEN) {
//         console.log('Send heartbeat')
//         // socket.send(JSON.stringify({ Type: 'Probe' }))
//       }
//     }, 1000)
//   }

//   socket.onmessage = (message) => {
//     console.log('Received:', message.data)
//   }

//   socket.onclose = () => {
//     console.log('Disconnected')
//     if (heartbeatInterval) clearInterval(heartbeatInterval)
//   }

//   socket.onerror = (err) => console.error(err)

//   return () => {
//     if (heartbeatInterval) clearInterval(heartbeatInterval)
//     socket.close()
//   }
// }, [])

// ฟังก์ชันสำหรับเชื่อมต่อ WebSocket

// ย้ายออกมาเป็น function ภายนอก SmartTable
const DemoLiquid = React.memo(
  ({ waterColor, OilL, Capacity, isDarkMode }) => {
    let percent = parseFloat((parseFloat(OilL) / parseFloat(Capacity)).toFixed(2));

    if (isNaN(percent) || percent < 0) {
      percent = 0;
    }
    if (percent > 1) {
      percent = 1;
    }

    const config = {
      percent,
      width: 150,
      height: 150,
      style: {
        outlineBorder: 4,
        outlineDistance: 2,
        waveLength: 100,
        textFill: isDarkMode ? '#ffffff' : '#003366',
        fill: waterColor,
        stroke: waterColor,
      },
    };

    return <Liquid {...config} />;
  },
  (prevProps, nextProps) => {
    return (
      prevProps.volume === nextProps.volume &&
      prevProps.capacity === nextProps.capacity &&
      prevProps.waterColor === nextProps.waterColor &&
      prevProps.isDarkMode === nextProps.isDarkMode
    );
  }
);

const getTankStatusColor = (status) => {
  switch (status) {
    case 'ONLINE':
      return '#28a745';
    case 'NO Probe':
      return '#28a745';
    case 'OFFLINE':
      return 'red';
    case 'NO CONTROLLER CONNECTION':
      return 'red';
    /*case 'idle':
      return '#6c757d'; // เทา*/
    default:
      return '#28a745';
  }
};

const getTankStatusText = (status) => {
  switch (status) {
    case 'ONLINE':
      return 'ONLINE';
    case 'NO Probe':
      return 'MANUAL';
    case 'OFFLINE':
      return 'OFFLINE';
    case 'NO CONTROLLER CONNECTION':
      return 'NO CONTROLLER';
    /*case 'idle':
      return 'IDLE';*/
    default:
      return 'ONLINE';
  }
};

// สำหรับ Oil
const getOilAlarmText = (status) => {
  switch (status) {
    case 1: return "Fuel Alarm: Normal";
    case 2: return "Fuel Alarm: High Alarm";
    case 3: return "Fuel Alarm: High Alert";
    case 4: return "Fuel Alarm: Low Alarm";
    default: return "Fuel Alarm: Unknown";
  }
};

const getOilAlarmColor = (status) => {
  switch (status) {
    case 1: return '#28a745'; // green
    case 2: return 'crimson'; // red
    case 3: return '#fc5404'; // orange
    case 4: return 'crimson'; // red
    default: return '#6c757d'; // gray
  }
};

// สำหรับ Water
const getWaterAlarmText = (status) => {
  switch (status) {
    case 1: return "Water Alarm: Normal";
    case 2: return "Water Alarm: High Alarm";
    default: return "Water Alarm: Unknown";
  }
};

const getWaterAlarmColor = (status) => {
  switch (status) {
    case 1: return '#28a745';
    case 2: return 'crimson';
    default: return '#6c757d';
  }
};


// const TankView = React.memo(
//   ({ Tank, selectedBranch, isDarkMode }) => {
//     return (
//       <CRow className="mb-4 g-5">
//         {Tank
//           .filter((tank) => selectedBranch === 'ทุกสาขา' || tank.Branch_Name.includes(selectedBranch))
//           .map((tank) => (

//             <CCol xs="12" md="6" key={tank.id}>
//               <CRow className="g-0">
//                 {/* Fuel Type Display */}
//                 <CCol xs="12" md="4">
//                   <CCard className="text-center h-100 tank-card" style={{ position: 'relative' }}>
//                     <div
//                       className="d-flex align-items-center"
//                       style={{
//                         position: 'absolute',
//                         top: '10px',
//                         left: '10px',
//                         zIndex: 1,
//                       }}
//                     >
//                       <div
//                         style={{
//                           width: '12px',
//                           height: '12px',
//                           borderRadius: '50%',
//                           backgroundColor: getTankStatusColor(tank.ProbeStatus
//                           ),
//                           marginRight: '6px',
//                         }}
//                       />
//                       <span
//                         style={{
//                           fontSize: '13px',
//                           fontWeight: 450,
//                           color: getTankStatusColor(tank.ProbeStatus
//                           ),
//                         }}
//                       >
//                         {getTankStatusText(tank.ProbeStatus
//                         )}
//                       </span>
//                     </div>
//                     <DemoLiquid
//                       waterColor={tank.fuelColor}
//                       OilL={tank.OilL}
//                       Capacity={tank.Capacity}
//                       isDarkMode={isDarkMode}
//                     />
//                     <div style={{ marginTop: '1rem', fontWeight: 600 }}>FUEL TYPE</div>
//                     <div>{tank.FuelGrade_Name}</div>
//                   </CCard>
//                 </CCol>

//                 {/* Tank Info */}
//                 <CCol xs="12" md="8">
//                   <CCard
//                     className="h-100"
//                     style={{
//                       borderRadius: '10px',
//                       padding: '1rem',
//                       backgroundColor: isDarkMode ? '#212631' : '#ffffff',
//                       boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
//                     }}
//                   >
//                     <div style={{ marginBottom: '1rem' }}>
//                       <div
//                         style={{
//                           display: 'flex',
//                           justifyContent: 'space-between',
//                           alignItems: 'center',
//                           marginBottom: '0.5rem',
//                         }}
//                       >
//                         <h5 style={{ fontWeight: '600', margin: 0, color: isDarkMode ? '#ffffff' : '#003366' }}>
//                           {tank.Tank_Name
//                           }
//                         </h5>
//                         {/* SYSTEM VALUE */}
//                         <h5 style={{ fontWeight: '600', margin: 0, color: isDarkMode ? '#ffffff' : '#555' }}>
//                           {(Number(tank.Capacity) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
//                         </h5>
//                       </div>
//                       <div
//                         style={{
//                           display: 'flex',
//                           flexWrap: 'wrap',
//                           justifyContent: 'space-between',
//                           rowGap: '0.25rem',
//                           fontSize: '14px',
//                           color: isDarkMode ? '#ffffff' : '#555',
//                         }}
//                       >
//                         <div><strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>Branch:</strong> {tank.Branch_Name}</div>
//                         {/* <div><strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>System Volume:</strong> {(Number(tank.system) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L</div> */}
//                       </div>
//                     </div>

//                     <CRow className="g-2">
//                       {/* VOLUME + FUEL HEIGHT */}
//                       <CCol xs="6" md="4">
//                         <CCard
//                           className="text-center"
//                           style={{
//                             borderRadius: '10px',
//                             padding: '0.5rem',
//                             backgroundColor: isDarkMode ? '#212631' : '#f9fbfc',
//                             opacity: tank.ProbeStatus !== 'ONLINE' ? 0.5 : 1,
//                             filter: tank.ProbeStatus !== 'ONLINE' ? 'grayscale(100%)' : 'none',
//                           }}
//                         >
//                           <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
//                             <strong>VOLUME</strong>
//                           </div>
//                           <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
//                             {(Number(tank.OilL) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
//                           </div>
//                           <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
//                             <strong>FUEL HEIGHT</strong>
//                           </div>
//                           <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
//                             {(Number(tank.OilMM) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} mm
//                           </div>
//                         </CCard>
//                       </CCol>

//                       {/* WATER + WATER HEIGHT */}
//                       <CCol xs="6" md="4">
//                         <CCard
//                           className="text-center"
//                           style={{
//                             borderRadius: '10px',
//                             padding: '0.5rem',
//                             backgroundColor: isDarkMode ? '#212631' : '#f9fbfc',
//                             opacity: tank.ProbeStatus !== 'ONLINE' ? 0.5 : 1,
//                             filter: tank.ProbeStatus !== 'ONLINE' ? 'grayscale(100%)' : 'none',
//                           }}
//                         >
//                           <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
//                             <strong>WATER</strong>
//                           </div>
//                           <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
//                             {(Number(tank.WaterL) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
//                           </div>
//                           <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
//                             <strong>WATER HEIGHT</strong>
//                           </div>
//                           <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
//                             {(Number(tank.WaterMM) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} mm
//                           </div>
//                         </CCard>
//                       </CCol>

//                       {/* ULLAGE + TEMPERATURE */}
//                       <CCol xs="6" md="4">
//                         <CCard
//                           className="text-center"
//                           style={{
//                             borderRadius: '10px',
//                             padding: '0.5rem',
//                             backgroundColor: isDarkMode ? '#212631' : '#f9fbfc',
//                             opacity: tank.ProbeStatus !== 'ONLINE' ? 0.5 : 1,
//                             filter: tank.ProbeStatus !== 'ONLINE' ? 'grayscale(100%)' : 'none',
//                           }}
//                         >
//                           <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
//                             <strong>ULLAGE</strong>
//                           </div>
//                           <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
//                             {(Number(tank.Capacity - tank.OilL) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
//                           </div>
//                           <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
//                             <strong>TEMPERATURE</strong>
//                           </div>
//                           <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
//                             {tank.Temp} °C
//                           </div>
//                         </CCard>
//                       </CCol>

//                       <CCol xs="12">
//                         <div className="d-flex justify-content-between mt-3">
//                           {/* Fuel Alarm */}
//                           <div
//                             style={{
//                               fontSize: '14px',
//                               color: getOilAlarmColor(tank.StatusOilwarn),
//                               fontWeight: 'bold',
//                             }}
//                           >
//                             {getOilAlarmText(tank.StatusOilwarn)}
//                           </div>

//                           {/* Water Alarm */}
//                           <div
//                             style={{
//                               fontSize: '14px',
//                               color: getWaterAlarmColor(tank.StatusWaterwarn),
//                               fontWeight: 'bold',
//                             }}
//                           >
//                             {getWaterAlarmText(tank.StatusWaterwarn)}
//                           </div>
//                         </div>
//                       </CCol>

//                     </CRow>
//                   </CCard>
//                 </CCol>
//               </CRow>
//             </CCol>
//           ))}
//       </CRow>
//     );
//   },
//   (prevProps, nextProps) => {
//     return (
//       prevProps.selectedBranch === nextProps.selectedBranch &&
//       prevProps.isDarkMode === nextProps.isDarkMode &&
//       JSON.stringify(prevProps.Tank) === JSON.stringify(nextProps.Tank)
//     );
//   }
// );

const TankView = React.memo(
  ({ Tank, selectedBranch, isDarkMode }) => {
    const defaultColors = ['#45b6fe', '#ff991c', '#72cc50'] // ฟ้า, ส้ม, เขียว
    let colorIndex = 0
    const fuelColorMap = {}

    // ฟังก์ชันสุ่มสี
    const getRandomColor = () =>
      '#' + Math.floor(Math.random() * 16777215).toString(16)

    const tanksFiltered = (Tank || []).filter(
      (tank) =>
        selectedBranch === 'ALL' ||
        tank.Branch_Code.includes(selectedBranch)
    )

    // สร้าง mapping FuelGrade_Name → color
    tanksFiltered.forEach((tank) => {
      if (!tank.fuelColor) { // ถ้ายังไม่มีสี
        if (tank.FuelType === 4) {
          // ประเภท 4 = สุ่มสี
          tank.fuelColor = getRandomColor()
        } else {
          // ถ้ายังไม่เคย map สีนี้
          if (!fuelColorMap[tank.FuelGrade_Name]) {
            fuelColorMap[tank.FuelGrade_Name] =
              defaultColors[colorIndex % defaultColors.length]
            colorIndex++
          }
          tank.fuelColor = fuelColorMap[tank.FuelGrade_Name]
        }
      }
    })
    return (
      <CRow className="mb-4 g-5">
        {tanksFiltered.filter(
          (tank) =>
            selectedBranch === 'ALL' ||
            tank.Branch_Code.includes(selectedBranch)
        ).map((tank) => {
          const isNoProbe = tank.ProbeStatus === 'NO Probe'
          const isOnline = tank.ProbeStatus === 'ONLINE'

          // ใช้ค่า Volume
          const volume = isNoProbe ? tank.SystemVolume : tank.OilL
          const ullage = (tank.Capacity || 0) - (volume || 0)

          // style สำหรับกรอบ (ONLINE = ปกติ, อื่นๆ = grey)
          const cardStyle = {
            borderRadius: '10px',
            padding: '0.5rem',
            backgroundColor: isDarkMode ? '#212631' : '#f9fbfc',
            opacity: isOnline || isNoProbe ? 1 : 0.5,
            filter: isOnline || isNoProbe ? 'none' : 'grayscale(100%)',
          }

          return (
            <CCol xs="12" md="6" key={tank.id}>
              <CRow className="g-0">
                {/* Fuel Type + Liquid Gauge */}
                <CCol xs="12" md="4">
                  <CCard
                    className="text-center h-100 tank-card"
                    style={{ position: 'relative' }}
                  >
                    {/* สถานะ */}
                    <div
                      className="d-flex align-items-center"
                      style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        zIndex: 1,
                      }}
                    >
                      <div
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: getTankStatusColor(tank.ProbeStatus),
                          marginRight: '6px',
                        }}
                      />
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: 450,
                          color: getTankStatusColor(tank.ProbeStatus),
                        }}
                      >
                        {getTankStatusText(tank.ProbeStatus)}
                      </span>
                    </div>

                    {/* Liquid Gauge */}
                    <DemoLiquid
                      waterColor={tank.fuelColor}
                      OilL={volume} //  ใช้ SystemVolume ถ้า NO PROBE
                      Capacity={tank.Capacity}
                      isDarkMode={isDarkMode}
                    />
                    <div style={{ marginTop: '1rem', fontWeight: 600 }}>
                      FUEL TYPE
                    </div>
                    <div>{tank.FuelGrade_Name}</div>
                  </CCard>
                </CCol>

                {/* Tank Info */}
                <CCol xs="12" md="8">
                  <CCard
                    className="h-100"
                    style={{
                      borderRadius: '10px',
                      padding: '1rem',
                      backgroundColor: isDarkMode ? '#212631' : '#ffffff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    }}
                  >
                    {/* Header */}
                    <div style={{ marginBottom: '1rem' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '0.5rem',
                        }}
                      >
                        <h5
                          style={{
                            fontWeight: '600',
                            margin: 0,
                            color: isDarkMode ? '#ffffff' : '#003366',
                          }}
                        >
                          Tank: {tank.Tank_Name}
                        </h5>
                        <h5
                          style={{
                            fontWeight: '600',
                            margin: 0,
                            color: isDarkMode ? '#ffffff' : '#555',
                          }}
                        >
                          {(Number(tank.Capacity) || 0).toLocaleString(
                            'en-US',
                            {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }
                          )}{' '}
                          L
                        </h5>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          rowGap: '0.25rem',
                          fontSize: '14px',
                          color: isDarkMode ? '#ffffff' : '#555',
                        }}
                      >
                        <div>
                          <strong
                            style={{
                              color: isDarkMode ? '#ee8019' : '#0073b1',
                            }}
                          >
                            Branch:
                          </strong>{' '}
                          {tank.Branch_Name}
                        </div>
                      </div>
                    </div>

                    {/* Data Section */}
                    <CRow className="g-2">
                      {/* VOLUME + ULLAGE */}
                      <CCol xs="6" md={isNoProbe ? 12 : 4}>
                        <CCard className="text-center" style={cardStyle}>
                          <div
                            style={{
                              fontSize: '14px',
                              color: isDarkMode ? '#ee8019' : '#0073b1',
                            }}
                          >
                            <strong>VOLUME</strong>
                          </div>
                          <div
                            style={{
                              fontSize: '15px',
                              color: isDarkMode ? '#ffffff' : '#333333',
                            }}
                          >
                            {Number(volume || 0).toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{' '}
                            L
                          </div>

                          <div
                            style={{
                              marginTop: '1rem',
                              fontSize: '14px',
                              color: isDarkMode ? '#ee8019' : '#0073b1',
                            }}
                          >
                            <strong>ULLAGE</strong>
                          </div>
                          <div
                            style={{
                              fontSize: '15px',
                              color: isDarkMode ? '#ffffff' : '#333333',
                            }}
                          >
                            {Number(ullage || 0).toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}{' '}
                            L
                          </div>
                        </CCard>
                      </CCol>

                      {/* ถ้าไม่ใช่ NO PROBE → แสดงกรอบ Water + Fuel Height + Temp */}
                      {!isNoProbe && (
                        <>
                          {/* WATER */}
                          <CCol xs="6" md="4">
                            <CCard className="text-center" style={cardStyle}>
                              <div
                                style={{
                                  fontSize: '14px',
                                  color: isDarkMode
                                    ? '#ee8019'
                                    : '#0073b1',
                                }}
                              >
                                <strong>WATER</strong>
                              </div>
                              <div
                                style={{
                                  fontSize: '15px',
                                  color: isDarkMode
                                    ? '#ffffff'
                                    : '#333333',
                                }}
                              >
                                {(Number(tank.WaterL) || 0).toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  }
                                )}{' '}
                                L
                              </div>
                              <div
                                style={{
                                  marginTop: '1rem',
                                  fontSize: '14px',
                                  color: isDarkMode
                                    ? '#ee8019'
                                    : '#0073b1',
                                }}
                              >
                                <strong>WATER HEIGHT</strong>
                              </div>
                              <div
                                style={{
                                  fontSize: '15px',
                                  color: isDarkMode
                                    ? '#ffffff'
                                    : '#333333',
                                }}
                              >
                                {(Number(tank.WaterMM) || 0).toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                  }
                                )}{' '}
                                mm
                              </div>
                            </CCard>
                          </CCol>

                          {/* FUEL HEIGHT + TEMPERATURE */}
                          <CCol xs="6" md="4">
                            <CCard className="text-center" style={cardStyle}>
                              <div
                                style={{
                                  fontSize: '14px',
                                  color: isDarkMode
                                    ? '#ee8019'
                                    : '#0073b1',
                                }}
                              >
                                <strong>FUEL HEIGHT</strong>
                              </div>
                              <div
                                style={{
                                  fontSize: '15px',
                                  color: isDarkMode
                                    ? '#ffffff'
                                    : '#333333',
                                }}
                              >
                                {(Number(tank.OilMM) || 0).toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                  }
                                )}{' '}
                                mm
                              </div>

                              <div
                                style={{
                                  marginTop: '1rem',
                                  fontSize: '14px',
                                  color: isDarkMode
                                    ? '#ee8019'
                                    : '#0073b1',
                                }}
                              >
                                <strong>TEMPERATURE</strong>
                              </div>
                              <div
                                style={{
                                  fontSize: '15px',
                                  color: isDarkMode
                                    ? '#ffffff'
                                    : '#333333',
                                }}
                              >
                                {tank.Temp} °C
                              </div>
                            </CCard>
                          </CCol>
                        </>
                      )}
                    </CRow>

                    {/* Alarm */}
                    <CCol xs="12">
                      <div className="d-flex justify-content-between mt-3">
                        <div
                          style={{
                            fontSize: '14px',
                            color: getOilAlarmColor(tank.StatusOilwarn),
                            fontWeight: 'bold',
                          }}
                        >
                          {getOilAlarmText(tank.StatusOilwarn)}
                        </div>
                        <div
                          style={{
                            fontSize: '14px',
                            color: getWaterAlarmColor(tank.StatusWaterwarn),
                            fontWeight: 'bold',
                            visibility: isNoProbe ? 'hidden' : 'visible',
                          }}
                        >
                          {getWaterAlarmText(tank.StatusWaterwarn)}
                        </div>
                      </div>
                    </CCol>
                  </CCard>
                </CCol>
              </CRow>
            </CCol>
          )
        })}
      </CRow>
    )
  },
  (prevProps, nextProps) => {
    return (
      prevProps.selectedBranch === nextProps.selectedBranch &&
      prevProps.isDarkMode === nextProps.isDarkMode &&
      JSON.stringify(prevProps.Tank) === JSON.stringify(nextProps.Tank)
    )
  }
)



const SmartTable = () => {
  const { user } = useAuth();
  const [route, setRoute] = useState('');
  const [distance, setDistance] = useState('');
  //const [branch, setBranch] = useState('');
  const [tank, setTank] = useState([]);
  const [fuel, setFuel] = useState('');
  const [dose, setDose] = useState('');
  const [description, setDescription] = useState('')
  const [truckType, setTruckType] = useState('')
  const [truckNum, setTruckNum] = useState('');
  const [employee, setEmployee] = useState('');
  const [department, setDepartment] = useState('');
  const [miles, setMiles] = useState('');
  const [mode, setMode] = useState('');
  const [currentView, setCurrentView] = useState('TANK');
  const [routeOptions, setRouteOptions] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedNozzle, setSelectedNozzle] = useState(null);
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const [employeeOptions, setEmployeeOptions] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  //const [selectedBranch, setSelectedBranch] = useState('ทุกสาขา');
  const [users, setUsers] = useState(usersData || []); // แก้ไขตรงนี้
  const [visible, setVisible] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.getAttribute('data-coreui-theme') === 'dark');

  // ใช้ useBranch hook
  const { selectedBranch } = useBranch();


  useEffect(() => {
    const fetchEmployeeOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Employee/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(emp => ({
          label: emp.Name,
          value: emp.Code,
          department_code: emp.Dep_Code,
          department_name: emp.Dep_Name,
          truck_code: emp.Truck_Code || null
        }));

        setEmployeeOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Employee data", err);

      }
    };

    fetchEmployeeOptions();

  }, []);

  useEffect(() => {
    const fetchTruckOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Truck/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(truck => ({
          label: truck.Name,
          value: truck.Code,
          type_name: truck.TruckType_Name,
          last_miles: truck.Miles
        }));

        setTruckOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Truck data", err);
      }
    };

    fetchTruckOptions();

  }, []);

  useEffect(() => {
    const fetchRouteOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

      try {
        const response = await axiosInstance.get("/api/Route/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        // แปลงข้อมูลให้อยู่ในรูปแบบ { label: name, value: code }
        const options = response.data.data.map(route => ({
          label: route.Name,
          value: route.Code,
          distance: route.Distance
        }));

        setRouteOptions(options);

      } catch (err) {
        console.error("Unable to retrieve Route data", err);
      }
    };

    fetchRouteOptions();

  }, []);

  const Tank = useSelector((state) => state.Tank) || []
  const Nozzles = useSelector((state) => state.Nozzles) || []

  const formattedNozzles = (Nozzles || []).map(n => {
    const mode = n.JobFueling?.OperationMode || ''
    const dose = Number(n.JobFueling?.Dose) || 0
    const volume = Number(n.Volume) || 0
    const amount = Number(n.Amount) || 0

    let dosePercent = 0
    if (mode.toLowerCase() === 'volume') {
      dosePercent = dose > 0 ? Math.min(100, (volume / dose) * 100) : 0
    } else if (mode.toLowerCase() === 'amount') {
      dosePercent = dose > 0 ? Math.min(100, (amount / dose) * 100) : 0
    }

    return {
      id: n.Ids,
      ID: n.ID,
      controllerCode: n.Controller_Code,
      tankCode: n.Tank_Code,
      tankName: n.Tank_Name,
      nozzleCode: n.Nozzles_Code,
      nozzleName: n.Nozzles_Name,
      dispenserCode: n.Dispenser_Code,
      dispenserName: n.Dispenser_Name,
      branch: n.Branch_Code,
      branchName: n.Branch_Name,
      price: n.Price,
      volume,
      amount,
      status: n.Nozzle_Status || n.Controller_Status,
      orderVolume: dose, // เก็บค่า dose จริง
      driver: n.JobFueling?.Emp_Name || '',
      truckNum: n.JobFueling?.Truck_Name || '',
      mode,
      confirm: n.JobFueling?.StatusConfirm || 0,
      dosePercent,   //  เอาไปใช้แทน fillPercent
      fuelType: n.FuelGrade_Name,
      totalVolume: n.TotalVolume,
      totalAmount: n.TotalAmount,
    }
  })

  const formatNumber = (value) => {
    const number = parseFloat(value);
    if (isNaN(number)) return value;
    return number.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  /*
    const branchList = [
      "ทุกสาขา",
      "สาขาปตท.สุขุมวิท",
      "สาขาบางจาก เพลินจิต",
      "สาขาเชลล์ สีลม",
      "สาขาเอสโซ่ พระราม9",
      "สาขาคาลเท็กซ์ เจริญกรุง",
    ]
  
    branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร
  */
  // const employeeList = [
  //   "สมชาย ใจดี",
  //   "สุภาพร มั่นคง",
  //   "วิชัย ศรีสุข",
  //   "จันทิมา พรหมมา",
  //   "เดชา กล้าหาญ",
  //   "นารีรัตน์ รุ่งเรือง",
  //   "เอกชัย ชัยชนะ",
  //   "บุษบา มาลี",
  //   "อรัญญา จันทร์เพ็ญ",
  //   "สุรชัย พลอยงาม",
  //   "วาสนา รัตนโกสินทร์",
  // ]

  // employeeList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร

  const addOrUpdateData = async () => {
    console.log(' Save button clicked'); // ตรวจว่า function ถูกเรียกหรือไม่*/
    if (!selectedEmployee) {
      alert('Please select an employee.');
      return;
    }
    if (!selectedTruck) {
      alert('Please select a Truck.');
      return;
    }
    if (!miles) {
      alert('Please enter mileage.');
      return;
    }
    if (isNaN(miles) && miles != '') {
      alert('Please enter Mileage as a number.');
      return;
    }


    // if (!tank || !truckNum || !employee || !mode) {
    //   alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    //   return;
    // }
    // console.log(selectedNozzle.branch)
    // console.log(selectedNozzle.tankCode)
    // console.log(selectedNozzle.dispenserCode)
    // console.log(selectedNozzle.nozzleCode)
    try {
      const config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: '/api/JobFueling/OrderFueling',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
        },
        data: {
          Branch_Code: selectedNozzle?.branch,
          Emp_Code: selectedEmployee?.value,
          Dep_Code: selectedEmployee?.department_code,
          MilesBefore: parseInt(miles),
          Truck_Code: selectedTruck?.value,
          Route_Code: selectedRoute?.value,
          Description: description,
          Tank_Code: selectedNozzle?.tankCode || '',
          Dispenser_Code: selectedNozzle?.dispenserCode || '',
          Nozzle_Code: selectedNozzle?.nozzleCode || '',
          CTL_Code: selectedNozzle?.controllerCode,
          OperationMode: mode,
          Dose: Number(dose),
          //CTL_Code: selectedNozzle?.CTL_Code,
          //  เพิ่ม fieldselectedNozzle?.Nozzle_Code ที่อยากส่งเพิ่ม เช่น StatusConfirm
          // StatusConfirm: confirm,
        },
        withCredentials: true,
      };

      const response = await axiosInstance.request(config);

      console.log("API response:", response.data);

      // เสร็จแล้วก็ปิด modal ได้เลย
      closeModal();
    } catch (error) {
      console.error("Error saving job:", error);
    }
  };

  useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-coreui-theme');
      setIsDarkMode(theme === 'dark');
    };

    // ตรวจค่าธีมตอน mount ทันที
    checkTheme();

    // เริ่ม observer รอเปลี่ยนธีมในภายหลัง
    const observer = new MutationObserver(checkTheme);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-coreui-theme'],
    });

    return () => observer.disconnect();
  }, []);

  // useEffect 2: จำลองการอัปเดต dispenser แบบ realtime
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     setNozzlesValue(prev =>
  //       prev.map(d => ({
  //         ...d,
  //         //volume: Math.max(0, d.volume - Math.floor(Math.random() * 10)),
  //         //amount: (d.volume * d.price).toFixed(2),
  //         fillPercent: Math.min(100, ((d.volume / d.orderVolume) * 100).toFixed(0)),
  //         //status: Math.random() > 0.7 ? 'working' : 'idle',
  //       }))
  //     );
  //   }, 1000); // ทุก 1 วินาที

  //   return () => clearInterval(interval); // cleanup ตอน unmount
  // }, []);

  const tanks = [
    {
      id: 1,
      name: 'TANK 1: ดีเซล',
      fuelType: 'ดีเซล',
      fuelColor: '#45b6fe',
      status: 'online', // 'online', 'offline', 'no-probe'
      capacity: '10000.00',
      volume: '8000.00',
      system: '8010.00',
      fuelHeight: '39',
      water: '200.00',
      waterHeight: '2',
      ullage: '1800.00',
      temperature: '34',
      branch: 'สาขาเอสโซ่ พระราม9',
      fuelAlarm: 'High',
      waterAlarm: undefined,
    },
    {
      id: 2,
      name: 'TANK 2: 91',
      fuelType: 'แก๊สโซฮอล์ 91',
      fuelColor: '#72cc50',
      status: 'offline',
      capacity: '8000.00',
      volume: '5000.00',
      system: '5100.00',
      fuelHeight: '28',
      water: '100.00',
      waterHeight: '1',
      ullage: '2900.00',
      temperature: '32',
      branch: 'สาขาเอสโซ่ พระราม9',
      fuelAlarm: 'AlertHigh',
      waterAlarm: undefined,
    },
    {
      id: 3,
      name: 'TANK 3: เบนซิน',
      fuelType: 'เบนซิน',
      fuelColor: '#ff991c',
      status: 'no-controller',
      capacity: '12000.00',
      volume: '6000.00',
      system: '5980.00',
      fuelHeight: '22',
      water: '80.00',
      waterHeight: '1',
      ullage: '5920.00',
      temperature: '30',
      branch: 'สาขาเชลล์ สีลม',
      fuelAlarm: undefined,
      waterAlarm: undefined,
    },
    {
      id: 4,
      name: 'TANK 4: 91 (tank 2)',
      fuelType: 'แก๊สโซฮอล์ 91',
      fuelColor: '#72cc50',
      status: 'manual',
      capacity: '7500.00',
      volume: '2550.00',
      system: '2600.00',
      fuelHeight: '19',
      water: '50.00',
      waterHeight: '1',
      ullage: '4900.00',
      temperature: '34',
      branch: 'สาขาเชลล์ สีลม',
      fuelAlarm: 'Low',
      waterAlarm: 'High',
    },
    // {
    //   id: 1,
    //   name: 'TANK 1: ดีเซล',
    //   fuelType: 'ดีเซล',
    //   fuelColor: '#45b6fe',
    //   status: 'online', // 'online', 'offline', 'no-probe'
    //   capacity: '10000.00',
    //   volume: '8000.00',
    //   system: '8010.00',
    //   fuelHeight: '39',
    //   water: '200.00',
    //   waterHeight: '2',
    //   ullage: '1800.00',
    //   temperature: '34',
    //   branch: 'บริษัท Vuteq 1',
    //   fuelAlarm: 'High',
    //   waterAlarm: undefined,
    // },
    // {
    //   id: 2,
    //   name: 'TANK 2: เบนซิน 1',
    //   fuelType: 'แก๊สโซฮอล์ 91',
    //   fuelColor: '#ff991c',
    //   status: 'online',
    //   capacity: '8000.00',
    //   volume: '5000.00',
    //   system: '5100.00',
    //   fuelHeight: '28',
    //   water: '100.00',
    //   waterHeight: '1',
    //   ullage: '2900.00',
    //   temperature: '32',
    //   branch: 'บริษัท Vuteq 2',
    //   fuelAlarm: 'AlertHigh',
    //   waterAlarm: undefined,
    // },
    // {
    //   id: 3,
    //   name: 'TANK 3: เบนซิน 2',
    //   fuelType: 'เบนซิน',
    //   fuelColor: '#ff991c',
    //   status: 'online',
    //   capacity: '12000.00',
    //   volume: '6000.00',
    //   system: '5980.00',
    //   fuelHeight: '22',
    //   water: '80.00',
    //   waterHeight: '1',
    //   ullage: '5920.00',
    //   temperature: '30',
    //   branch: 'บริษัท Vuteq 3',
    //   fuelAlarm: undefined,
    //   waterAlarm: undefined,
    // },
  ];

  const dispensers = [
    {
      id: 1,
      nozzleName: 'NOZZLE 1',
      tank: 'TANK 1',
      dispenserName: 'DISPENSER 1',
      fuelType: 'ดีเซล',
      status: 'working',
      totalAmount: '859848.00',
      totalVolume: '65461.00',
      amount: '4800',
      volume: '160',
      driver: 'สมคง จงใจ',
      truckNum: 'ปก5689',
      branch: 'สาขาเอสโซ่ พระราม9',
      price: 30,
      orderVolume: 200,
    },
    {
      id: 2,
      nozzleName: 'NOZZLE 2',
      dispenserName: 'DISPENSER 1',
      fuelType: 'แก๊สโซฮอล์ 95',
      tank: 'TANK 2',
      status: 'ready',
      totalAmount: '779723.00',
      totalVolume: '45135.00',
      amount: '0',
      volume: '0',
      driver: 'วาศนา ส่งถึง',
      truckNum: '9กง4879',
      branch: 'สาขาเชลล์ สีลม',
      price: 32,
      orderVolume: 150,
    },
    {
      id: 3,
      nozzleName: 'NOZZLE 1',
      dispenserName: 'DISPENSER 2',
      fuelType: 'เบนซิน',
      tank: 'TANK 3',
      status: 'idle',
      totalAmount: '531732.00',
      totalVolume: '78945.00',
      amount: '0',
      volume: '0',
      driver: '-',
      truckNum: '-',
      branch: 'สาขาเอสโซ่ พระราม9',
      price: 35,
      orderVolume: 0,
    },
    {
      id: 4,
      nozzleName: 'NOZZLE 2',
      dispenserName: 'DISPENSER 2',
      fuelType: 'แก๊สโซฮอล์ 91',
      tank: 'TANK 4',
      status: 'offline',
      totalAmount: '235432.00',
      totalVolume: '34945.00',
      amount: '0',
      volume: '0',
      driver: '-',
      truckNum: '-',
      branch: 'สาขาเอสโซ่ พระราม9',
      price: 31,
      orderVolume: 0,
    },
    {
      id: 5,
      nozzleName: 'NOZZLE 1',
      dispenserName: 'DISPENSER 3',
      fuelType: 'ดีเซล',
      tank: 'TANK 1',
      status: 'nozzleUp',
      totalAmount: '135456.00',
      totalVolume: '15451.00',
      amount: '0',
      volume: '0',
      driver: '-',
      truckNum: '-',
      branch: 'สาขาปตท.สุขุมวิท',
      price: 30,
      orderVolume: 0,
    },
    {
      id: 6,
      nozzleName: 'NOZZLE 2',
      dispenserName: 'DISPENSER 3',
      fuelType: 'เบนซิน',
      tank: 'TANK 3',
      status: 'noController',
      totalAmount: '751452.00',
      totalVolume: '65421.00',
      amount: '0',
      volume: '0',
      driver: '-',
      truckNum: '-',
      branch: 'สาขาบางจาก เพลินจิต',
      price: 27,
      orderVolume: 0,
    },
    {
      id: 7,
      nozzleName: 'NOZZLE 1',
      dispenserName: 'DISPENSER 4',
      fuelType: 'แก๊สโซฮอล์ 91',
      tank: 'TANK 4',
      status: 'working',
      totalAmount: '751452.00',
      totalVolume: '65421.00',
      amount: '1768',
      volume: '52',
      driver: 'จรัญญา สว่าง',
      truckNum: '54รน6542',
      branch: 'สาขาบางจาก เพลินจิต',
      price: 34,
      orderVolume: 'fullTank',
    },
  ]

  const [dispensersValue, setDispensersValue] = useState(dispensers);

  const getStatusImage = (status) => {
    switch (status) {
      case 'IDLE':
        return nozzleIdle;
      case 'ACCEPT':
        return isDarkMode ? darkReady : nozzleReady;
      case 'FILLING':
        return isDarkMode ? darkWorking : nozzleWorking;
      case 'NOZZLE':
        return nozzleUp;
      case 'OFFLINE':
        return nozzleOffline;
      case 'NO CONTROLLER CONNECTION':
        return nozzleNoCTL;
      default:
        return nozzleIdle;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'FILLING':
        return '#007bff'; // blue
      case 'ACCEPT':
        return '#28a745'; // green
      case 'IDLE':
        return '#6c757d'; // gray
      case 'NOZZLE':
        return '#eead20'; // yellow
      case 'OFFLINE':
      case 'NO CONTROLLER CONNECTION':
        return 'red'; // red
      default:
        return '#6c757d'; // fallback (black)
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'FILLING':
        return 'WORKING';
      case 'ACCEPT':
        return 'READY';
      case 'IDLE':
        return 'IDLE';
      case 'NOZZLE':
        return 'NOZZLE UP';
      case 'OFFLINE':
        return 'OFFLINE';
      case 'NO CONTROLLER CONNECTION':
        return 'NO CONTROLLER';
      default:
        return status;
    }
  };

  const getFinalStatusText = (status, confirm) => {
    if (!confirm) return getStatusText(status)   // ถ้าไม่มี StatusConfirm → ใช้ Nozzle_Status

    switch (confirm) {
      case 'WC': return 'WAITING CONFIRM'
      case 'N': return 'NEW'
      case 'A': return getStatusText('ACCEPT')   // realtime logic เดิม
      case 'F': return getStatusText('FILLING')   // working logic เดิม
      case 'OF':
      case 'NH': return 'STOP'
      default: return getStatusText(status)
    }
  }

  const getFinalStatusColor = (status, confirm) => {
    if (!confirm) return getStatusColor(status)  // ถ้าไม่มี StatusConfirm → ใช้ Nozzle_Status

    switch (confirm) {
      case 'WC': return '#eead20' // เหลือง
      case 'N': return '#eead20' // เหลือง
      case 'A': return getStatusColor('ACCEPT')   // realtime
      case 'F': return getStatusColor('FILLING')   // working
      case 'OF':
      case 'NH': return '#ff6666' // แดงอ่อน
      default: return getStatusColor(status)
    }
  }

  const getFinalStatusImage = (status, confirm) => {
    if (!confirm) return getStatusImage(status)  // ถ้าไม่มี StatusConfirm → ใช้ Nozzle_Status

    switch (confirm) {
      case 'WC': return getStatusImage(status)
      case 'N': return getStatusImage(status)
      case 'A': return getStatusImage('ACCEPT')   // realtime
      case 'F': return getStatusImage('FILLING')   // working
      case 'OF':
      case 'NH': return getStatusImage(status)
      default: return getStatusColor(status)
    }
  }

  // const normalizeStatus = (status, confirm) => {
  //   if (confirm === 'A') return 'ACCEPT'
  //   if (confirm === 'F') return 'FILLING'
  //   return status
  // }


  // const handleStop = (Nozzles) => {
  //   console.log('STOP clicked for dispenser:', Nozzles);
  // };

  const cancelData = async (Nozzles) => {
    if (Nozzles !== null) {
      try {
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        const response = await axiosInstance.delete(
          `/api/JobFueling/CancelFueling/${Nozzles?.ID}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          }
        );

        console.log("Cancel response:", response.data);

      } catch (error) {
        console.error("Error cancel job:", error);
        alert(error?.response?.data?.Error?.message || "An error occurred while cancelling the job");
      }
    }
  };

  const openNewOrderModal = (Nozzles) => {
    //const permission = user?.LEVEL?.VIPT_JobAssignment || '----'; // จาก useAuth()
    //if (permission.includes('E')) 
    setSelectedNozzle(Nozzles); // <-- เพิ่มตรงนี้
    // setSelectedRoute(Nozzles.route || 'Route not specified');
    setTank(Nozzles.Tank_Name || '');
    setFuel(Nozzles.FuelGrade_Name || '');
    setDose(Nozzles.JobFueling?.Detail?.[0]?.DetailDose || 0);
    setDescription(Nozzles.JobFueling?.Detail?.[0]?.DetailDescription || '');
    setMode(Nozzles.mode || 'Volume');
    setTruckType(Nozzles.JobFueling?.TruckType_Name || '');
    setTruckNum(Nozzles.JobFueling?.Truck_Name || '');
    setSelectedEmployee(Nozzles.JobFueling?.Emp_Name || '');
    setDepartment(Nozzles.JobFueling?.Dep_Name || '');
    setMiles(Nozzles.JobFueling?.Miles || '');
    setVisible(true);
  }

  // ปิด modal
  const closeModal = () => {
    setVisible(false);
    //setBranch('')
    setSelectedEmployee('')
    setSelectedTruck('')
    setSelectedRoute('')
    setSelectedNozzle(''); // <-- เพิ่มตรงนี้
    setRoute('');
    setTank('');
    setFuel('');
    setDose('');
    setDescription('');
    setMode('');
    setTruckType('');
    setTruckNum('');
    setEmployee('');
    setDepartment('');
    setMiles('');
  };


  const DispenserView = React.memo(({ Nozzles, selectedBranch, isDarkMode }) => {
    console.log("Rendering DispenserView with selectedBranch:", selectedBranch);
    console.log("Nozzles data:", Nozzles);

    return (
      <CRow className="mb-4 g-5">
        {Nozzles
          .filter(
            (Nozzles) =>
              selectedBranch === 'ALL' || Nozzles.branch.includes(selectedBranch)
          )
          .map((Nozzles) => (
            <CCol xs="12" md="6" key={Nozzles.id}>
              <CRow className="g-0">
                {/* Fuel Type + Nozzle Icon */}
                <CCol xs="12" md="4">
                  <CCard
                    className="text-center h-100"
                    style={{ position: 'relative', borderRadius: '10px', backgroundColor: isDarkMode ? undefined : '#f0f4f8' }}
                  >
                    <div
                      className="d-flex align-items-center"
                      style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        zIndex: 1,
                      }}
                    >
                      <div
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: getFinalStatusColor(Nozzles.status, Nozzles.confirm),
                          marginRight: '6px',
                        }}
                      />
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: 450,
                          color: getFinalStatusColor(Nozzles.status, Nozzles.confirm),
                        }}
                      >
                        {getFinalStatusText(Nozzles.status, Nozzles.confirm)}
                      </span>
                    </div>
                    <div style={{ height: '150px', marginBottom: '0.5rem' }}>
                      <img
                        src={getFinalStatusImage(Nozzles.status, Nozzles.confirm)}
                        alt="nozzle"
                        style={{ height: '100px', objectFit: 'contain', marginTop: '2.5rem' }}
                      />
                    </div>
                    <div style={{ fontWeight: 600 }}>FUEL TYPE</div>
                    <div>{Nozzles.fuelType}</div>
                  </CCard>
                </CCol>

                {/* Dispenser Info + Progress */}
                <CCol xs="12" md="8">
                  <CCard
                    style={{
                      borderRadius: '10px',
                      padding: '1rem',
                      backgroundColor: isDarkMode ? '#212631' : '#ffffff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                      height: '220px',
                    }}
                  >
                    <div style={{ marginBottom: '1rem' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '0.5rem',
                        }}
                      >
                        <h5 style={{ fontWeight: '600', margin: 0 }}>Nozzle: {Nozzles.nozzleName}</h5>
                        <h5 style={{ fontWeight: '600', margin: 0 }}>Dispenser: {Nozzles.dispenserName}</h5>
                      </div>
                      <div style={{ fontSize: '15px', marginBottom: '2rem' }}>
                        <strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>Branch:</strong>{' '}
                        {Nozzles.branchName}
                      </div>
                      <div>
                        <div className="d-flex justify-content-between mt-2">
                          <span style={{ fontWeight: '410', fontSize: '15px' }}>AMOUNT: {(Number(Nozzles.amount) || 0).toLocaleString()} ฿</span>
                          <span style={{ fontWeight: '410', fontSize: '15px' }}>VOLUME: {(Number(Nozzles.volume) || 0).toLocaleString()} L</span>
                        </div>
                        {/*
                      <div style={{ color: 'red', fontWeight: 'bold' }}>% FILL UP</div>
                      <div style={{ fontSize: '28px', color: 'crimson', fontWeight: 'bold' }}>
                        {dispenser.fillPercent}%
                      </div>
                      */}
                        <div
                          style={{
                            background: ['IDLE', 'OFFLINE', 'NO CONTROLLER CONNECTION', 'NOZZLE'].includes(Nozzles.status) ? '#a9a9a9' : '#b3ecb3',
                            borderRadius: '30px',
                            height: '50px',
                            width: '100%',
                            boxShadow: ['IDLE', 'OFFLINE', 'NO CONTROLLER CONNECTION', 'NOZZLE'].includes(Nozzles.status) ? 'inset 0 0 3px #a9a9a9' : 'inset 0 0 3px #555',
                            position: 'relative',
                            overflow: 'hidden',
                          }}
                        >
                          {/* filled bar */}
                          {Nozzles.status === 'FILLING' && Nozzles.mode === 'FullTank' ? (
                            // Indeterminate animation
                            <div
                              style={{
                                position: 'absolute',
                                height: '100%',
                                width: '60%',
                                backgroundColor: 'green',
                                borderRadius: '30px',
                                animation: 'indeterminate-bar 1.5s linear infinite',
                              }}
                            />
                          ) : (
                            // Determinate (fillPercent) bar
                            <div
                              style={{
                                height: '100%',
                                width: ['IDLE', 'OFFLINE', 'NO CONTROLLER CONNECTION', 'NOZZLE'].includes(Nozzles.status)
                                  ? '0'
                                  : `${Nozzles.dosePercent}%`,
                                backgroundColor: 'green',
                                borderRadius: '30px',
                                transition: 'width 0.3s ease-in-out',
                              }}
                            />)}
                          <div
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              height: '100%',
                              width: '100%',
                              display: 'flex',
                              justifyContent: 'center',
                              alignItems: 'center',
                              fontWeight: 'bold',
                              fontSize: '18px',
                              pointerEvents: 'none', // ป้องกันไม่ให้ข้อความบัง hover/click
                              color: parseInt(Nozzles.dosePercent) >= 55 || ['IDLE', 'OFFLINE', 'NO CONTROLLER CONNECTION', 'NOZZLE'].includes(Nozzles.status) || Nozzles.mode === 'FullTank' ? 'white' : 'black',
                            }}
                          >
                            {['IDLE', 'OFFLINE', 'NO CONTROLLER CONNECTION', 'NOZZLE'].includes(Nozzles.status)
                              ? 'INACTIVE'
                              : Nozzles.status === 'FILLING' && Nozzles.orderVolume === 'FullTank'
                                ? 'FILLING...'
                                : `${Nozzles.dosePercent}%`}
                          </div>
                        </div>
                        <div className="d-flex justify-content-between mt-2">
                          <span style={{ fontWeight: '410', fontSize: '15px' }}>PRICE: {(Number(Nozzles.price) || 0).toLocaleString()} ฿/L</span>
                          <span style={{ fontWeight: '410', fontSize: '15px' }}>ORDER: {Nozzles.mode === 'FullTank' ? 'FullTank' : Nozzles.mode === 'Amount' ? `${(Number(Nozzles.orderVolume) || 0).toLocaleString()} ฿ ` : `${(Number(Nozzles.orderVolume) || 0).toLocaleString()} L`}</span>
                        </div>
                      </div>
                    </div>
                  </CCard>
                </CCol>
              </CRow>

              <CCard
                className="pt-2 p-3"
                style={{ borderRadius: '12px', backgroundColor: isDarkMode ? '#2a2e39' : '#f8f9fa', marginTop: 0 }}
              >
                <CRow className="g-2">
                  {/* Total Amount & Total Volume */}
                  <CCol xs="6" md="4">
                    <CCard className="text-center"
                      style={{
                        borderRadius: '10px',
                        padding: '1rem',
                        opacity: Nozzles.status === 'NO CONTROLLER CONNECTION' || Nozzles.status === 'OFFLINE' ? 0.5 : 1,
                        filter: Nozzles.status === 'NO CONTROLLER CONNECTION' || Nozzles.status === 'OFFLINE' ? 'grayscale(100%)' : 'none'
                      }}>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>TOTAL AMOUNT</strong>
                      </div>
                      <div style={{ fontSize: '16px' }}>{(Number(Nozzles.totalAmount) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ฿</div>
                      <div style={{ fontSize: '15px', marginTop: '1rem', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>TOTAL VOLUME</strong>
                      </div>
                      <div style={{ fontSize: '16px' }}>{(Number(Nozzles.totalVolume) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L</div>
                    </CCard>
                  </CCol>

                  {/* Driver & License No. */}
                  <CCol xs="6" md="4">
                    <CCard className="text-center"
                      style={{
                        borderRadius: '10px',
                        padding: '1rem',
                        opacity: Nozzles.status === 'NO CONTROLLER CONNECTION' || Nozzles.status === 'OFFLINE' ? 0.5 : 1,
                        filter: Nozzles.status === 'NO CONTROLLER CONNECTION' || Nozzles.status === 'OFFLINE' ? 'grayscale(100%)' : 'none'
                      }}>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>DRIVER</strong>
                      </div>
                      <div style={{ fontSize: '16px' }}>{Nozzles.driver || '-'}</div>
                      <div style={{ fontSize: '15px', marginTop: '1rem', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>LICENSE NO.</strong>
                      </div>
                      <div style={{ fontSize: '16px' }}>{Nozzles.truckNum || '-'}</div>
                    </CCard>
                  </CCol>

                  {/* New Order / Stop Button Card */}
                  <CCol xs="6" md="4">
                    <CCard
                      className="p-0"
                      style={{
                        borderRadius: '10px',
                        overflow: 'hidden',
                        height: '100%',
                      }}
                    >
                      {/* ใช้ flex-column แบ่งครึ่งเท่ากัน */}
                      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                        <div
                          onClick={() => {
                            if (Nozzles.status === 'FILLING' || Nozzles.status === 'ACCEPT' || Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC') {
                              cancelData(Nozzles)
                            }
                          }}
                          style={{
                            flex: 1,
                            backgroundColor: Nozzles.status === 'FILLING' || Nozzles.status === 'ACCEPT' || Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC' ? '#c23b3b' : '#999',
                            color: '#fff',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            cursor: Nozzles.status === 'FILLING' || Nozzles.status === 'ACCEPT' || Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC' ? 'pointer' : 'not-allowed',
                            fontWeight: 'bold',
                            transition: 'background-color 0.3s',
                          }}
                          onMouseEnter={(e) => {
                            if (Nozzles.status === 'FILLING' || Nozzles.status === 'ACCEPT' || Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC') {
                              e.currentTarget.style.backgroundColor = '#a83232'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (Nozzles.status === 'FILLING' || Nozzles.status === 'ACCEPT' || Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC') {
                              e.currentTarget.style.backgroundColor = '#c23b3b'
                            }
                          }}
                        >
                          STOP
                        </div>

                        <div
                          onClick={() => {
                            if ((Nozzles.status === 'IDLE' || Nozzles.status === 'NOZZLE') && !(Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC')) {
                              openNewOrderModal(Nozzles)
                            }
                          }}
                          style={{
                            flex: '1',
                            backgroundColor: (Nozzles.status === 'IDLE' || Nozzles.status === 'NOZZLE') && !(Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC') ? '#0056b3' : '#999',
                            color: '#fff',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            cursor: (Nozzles.status === 'IDLE' || Nozzles.status === 'NOZZLE') && !(Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC') ? 'pointer' : 'not-allowed',
                            fontWeight: 'bold',
                            transition: 'background-color 0.3s',
                            borderTop: '2px solid #fff',
                          }}
                          onMouseEnter={(e) => {
                            if ((Nozzles.status === 'IDLE' || Nozzles.status === 'NOZZLE') && !(Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC')) {
                              e.currentTarget.style.backgroundColor = '#004899'
                            }
                          }}
                          onMouseLeave={(e) => {
                            if ((Nozzles.status === 'IDLE' || Nozzles.status === 'NOZZLE') && !(Nozzles.confirm === 'A' || Nozzles.confirm === 'F' || Nozzles.confirm === 'N' || Nozzles.confirm === 'WC')) {
                              e.currentTarget.style.backgroundColor = '#0056b3'
                            }
                          }}
                        >
                          + NEW ORDER
                        </div>
                      </div>
                    </CCard>
                  </CCol>
                </CRow>
              </CCard>
            </CCol>
          ))}
      </CRow>
    );
  });

  return (
    <CContainer lg>
      <CModal visible={visible} onClose={closeModal} size="lg">
        <CModalHeader
          closeButton={false}
          style={{
            backgroundColor: '#225ec4',
            color: 'white',
            padding: '10px 10px',
            display: 'flex',
            alignItems: 'center',
          }}
          className="position-relative"
        >
          <CModalTitle style={{ fontSize: '17px', flex: 1 }}>EDIT JOB</CModalTitle>
          <CButton
            style={{
              backgroundColor: '#dc3545',
              color: 'white',
              borderRadius: '5px',
              padding: '2px 8px',
              border: 'none',
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
            }}
            onClick={closeModal}
          >
            <CIcon icon={cilX} style={{ fontSize: '17px' }} />
          </CButton>
        </CModalHeader>
        <CModalBody>
          <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {/*
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <CFormLabel
              style={{
                width: '120px',
                marginBottom: '0',
                textAlign: 'right',
                marginRight: '10px',
                marginLeft: '40px',
                fontWeight: '500',
              }}
            >
              BRANCH :
            </CFormLabel>
            <CFormSelect
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              style={{ width: '200px' }}
              disabled={true}
            >
              <option value="" disabled>
                Select Branch
              </option>
              {branchList.map((branchName) => (
                <option key={branchName} value={branchName}>
                  {branchName}
                </option>
              ))}
            </CFormSelect>
          </div>
          */}


            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel
                style={{
                  width: '150px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  marginLeft: '10px',
                  fontWeight: '500',
                }}
              >
                EMPLOYEE :
              </CFormLabel>
              <CFormSelect
                value={selectedEmployee?.value || ''}
                onChange={(e) => {
                  const selected = employeeOptions.find(emp => emp.value === e.target.value);
                  setSelectedEmployee(selected);

                  if (selected?.truck_code) {
                    const matchedTruck = truckOptions.find(truck => truck.value === selected.truck_code);
                    setSelectedTruck(matchedTruck || null);
                  }
                }}
                style={{ width: '200px' }}
              >
                <option value="" disabled={true}>Select Employee</option>
                {employeeOptions.map((emp) => (
                  <option key={emp.value} value={emp.value}>
                    {emp.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel
                style={{
                  width: '137px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  fontWeight: '500',
                }}
              >
                DEPARTMENT :
              </CFormLabel>
              <CFormInput
                value={selectedEmployee?.department_name || ''}
                style={{ width: '230px', marginRight: '-20px' }}
                disabled={true}
                placeholder="Department name"
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel
                style={{
                  width: '120px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  marginLeft: '40px',
                  fontWeight: '500',
                }}
              >
                TRUCK_NUM :
              </CFormLabel>
              <CFormSelect
                value={selectedTruck?.value || ''}
                onChange={(e) => { const selected = truckOptions.find(truck => truck.value === e.target.value); setSelectedTruck(selected) }}
                style={{ width: '200px', marginRight: '-20px' }}
              >
                <option value="" disabled={true}>Select Truck</option>
                {truckOptions.map((truck) => (
                  <option key={truck.value} value={truck.value}>
                    {truck.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel
                style={{
                  width: '110px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  marginLeft: '40px',
                  fontWeight: '500',
                }}
              >
                TRUCK_TYPE :
              </CFormLabel>
              <CFormInput
                value={selectedTruck?.type_name || ''}
                style={{ width: '238px', marginRight: '-20px' }}
                disabled={true}
                placeholder="Truck type"
              >
              </CFormInput>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel
                style={{
                  width: '120px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  marginLeft: '40px',
                  fontWeight: '500',
                }}
              >
                ROUTE :
              </CFormLabel>
              <CFormSelect
                value={selectedRoute?.value || 'Route not specified'}
                onChange={(e) => { const selected = routeOptions.find(r => r.value === e.target.value); setSelectedRoute(selected) }}
                style={{ width: '200px', marginRight: '-20px' }}
              >
                <option value="" disabled={true}>Select Route</option>
                {routeOptions.map((route) => (
                  <option key={route.value} value={route.value}>
                    {route.label}
                  </option>
                ))}
              </CFormSelect>
              <CFormLabel
                style={{
                  width: '90px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  marginLeft: '40px',
                  fontWeight: '500',
                }}
              >
                DISTANCE :
              </CFormLabel>
              <CFormInput
                value={formatNumber(selectedRoute?.distance) || '0'}
                style={{ width: '200px', marginRight: '-20px' }}
                disabled={true}
                placeholder="Distance"
              >
              </CFormInput>
              <CFormLabel
                style={{
                  width: '0px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  marginLeft: '40px',
                  fontWeight: '500',
                }}
              >
                KM
              </CFormLabel>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel
                style={{
                  width: '160px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  fontWeight: '500',
                }}
              >
                Nozzle :
              </CFormLabel>
              <CFormInput
                value={`${selectedNozzle?.tankName || ''} - ${selectedNozzle?.dispenserName || ''} - ${selectedNozzle?.nozzleName || ''}`}
                style={{ width: '452px', marginRight: '-20px' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
              <CFormLabel
                style={{
                  width: '160px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  fontWeight: '500',
                }}
              >
                MODE :
              </CFormLabel>
              <CFormSelect
                value={mode || ''}
                onChange={(e) => setMode(e.target.value)}
                style={{ width: '200px', marginRight: '-20px' }}
              >
                <option value="" disabled>Select Mode</option>
                <option value="Volume">Volume</option>
                <option value="Amount">Amount</option>
                <option value="FullTank">FullTank</option>
              </CFormSelect>
              <CFormLabel
                style={{
                  width: '55px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  marginLeft: '40px',
                  fontWeight: '500',
                }}
              >
                DOSE :
              </CFormLabel>
              <CFormInput
                type="text"
                value={dose}
                onChange={(e) => setDose(e.target.value)}
                style={{ width: '230px', marginRight: '-40px' }}
                placeholder="Enter amount"
                disabled={mode === 'FullTank'}
              />
              {mode === 'Volume' && (
                <CFormLabel
                  style={{
                    width: '20px',
                    marginBottom: '0',
                    textAlign: 'right',
                    marginRight: '10px',
                    marginLeft: '40px',
                    fontWeight: '500',
                  }}
                >
                  L
                </CFormLabel>
              )}
              {mode === 'Amount' && (
                <CFormLabel
                  style={{
                    width: '50px',
                    marginBottom: '0',
                    textAlign: 'right',
                    marginRight: '10px',
                    marginLeft: '40px',
                    fontWeight: '500',
                  }}
                >
                  BAHT
                </CFormLabel>
              )}
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              marginBottom: '10px'
            }}>
              <CFormLabel
                style={{
                  width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '40px', fontWeight: '500',
                }}
              >
                MILES (KM) :
              </CFormLabel>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <CFormInput
                  type="text"
                  value={miles ?? 0}
                  onChange={(e) => setMiles(e.target.value)}
                  style={{ width: '200px', marginRight: '-40px' }}
                  placeholder="Enter mileage"
                />
                {/* last mileage แสดงด้านล่างช่องกรอก */}
                <span style={{ fontSize: '12px', color: 'gray', marginTop: '4px' }}>
                  Last mileage: {selectedTruck?.last_miles ?? 0} km
                </span>
              </div>
              <CFormLabel
                style={{
                  width: '173px',
                  marginBottom: '0',
                  textAlign: 'right',
                  marginRight: '10px',
                  fontWeight: '500',
                }}
              >
                DESCRIPTION :
              </CFormLabel>
              <CFormTextarea
                value={description || ''}
                onChange={(e) => setDescription(e.target.value)}
                style={{ width: '233px' }}
                placeholder="Enter remarks"
              />
            </div>
          </CForm>
        </CModalBody>
        <CModalFooter>
          <CButton type="button" style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={closeModal}>
            <CIcon icon={cilX} style={{ fontSize: '17px', width: '17px', height: '17px' }} />
          </CButton>
          <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>
            <CIcon icon={cilCheckAlt} style={{ fontSize: '20px', width: '20px', height: '20px' }} />
          </CButton>
        </CModalFooter>
      </CModal>
      <CRow className="mb-4 align-items-center">
        <CCol xs="12" className="d-flex justify-content-between align-items-center mb-3">
          {/* Toggle Buttons + Branch Dropdown */}
          <div className="d-flex align-items-center gap-2">
            <CButton
              color={currentView === 'TANK' ? 'warning' : 'secondary'}
              onClick={() => setCurrentView('TANK')}
              style={{ color: 'white', fontWeight: '550', fontSize: '18px' }}
              fontWeight="800px"
            >
              TANK
            </CButton>
            <CButton
              color={currentView === 'DISPENSER' ? 'warning' : 'secondary'}
              onClick={() => setCurrentView('DISPENSER')}
              style={{ color: 'white', fontWeight: '550', fontSize: '18px' }}
            >
              DISPENSER
            </CButton>
            {/*
          <CFormSelect
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="ms-3"
          >
            {branchList.map((branchName) => (
              <option key={branchName} value={branchName}>
                {branchName}
              </option>
            ))}
          </CFormSelect>
          */}
          </div>
        </CCol>
      </CRow>
      {currentView === 'TANK' && (
        <TankView Tank={Tank} selectedBranch={selectedBranch} isDarkMode={isDarkMode} />
      )}

      {currentView === 'DISPENSER' && (
        <DispenserView Nozzles={formattedNozzles} selectedBranch={selectedBranch} isDarkMode={isDarkMode} />
      )}
    </CContainer>
  );
};

export default SmartTable;


