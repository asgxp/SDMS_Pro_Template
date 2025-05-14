import React, { useState, useEffect } from 'react';
import {
  CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
  CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
  CFormTextarea
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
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
/*import { color } from 'html2canvas/dist/types/css/types/color.js';*/


const SmartTable = () => {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [tankCode, setTankCode] = useState('');
  const [tankName, setTankName] = useState('');
  const [ctlCode, setCtlCode] = useState('');
  const [probe, setProbe] = useState('');
  const [probeOil, setProbeOil] = useState('');
  const [actualOil, setActualOil] = useState('');
  const [capacity, setCapacity] = useState('');
  const [tankType, setTankType] = useState('');
  const [vertical, setVertical] = useState('')
  const [horizontal, setHorizontal] = useState('')
  const [length, setLength] = useState('')
  const [volume, setVolume] = useState('');
  const [compOil, setCompOil] = useState('');
  const [compWater, setCompWater] = useState('');
  const [highAlarm, setHighAlarm] = useState('');
  const [highAlert, setHighAlert] = useState('');
  const [lowAlarm, setLowAlarm] = useState('');
  const [waterHighAlarm, setWaterHighAlarm] = useState('');
  const [currentView, setCurrentView] = useState('TANK');
  const [selectedBranch, setSelectedBranch] = useState('ทุกสาขา');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.getAttribute('data-coreui-theme') === 'dark');

  const branchList = [
    "ทุกสาขา",
    "สาขาปตท.สุขุมวิท",
    "สาขาบางจาก เพลินจิต",
    "สาขาเชลล์ สีลม",
    "สาขาเอสโซ่ พระราม9",
    "สาขาคาลเท็กซ์ เจริญกรุง",
  ]

  branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร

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

  const DemoLiquid = ({ waterColor , volume , capacity }) => {
    const percent = parseFloat((parseFloat(volume) / parseFloat(capacity)).toFixed(2));
    const config = {
      percent: percent,
      width: 150,
      height: 150,
      style: {
        outlineBorder: 4,
        outlineDistance: 2,
        waveLength: 100,
        textFill: isDarkMode ? '#ffffff' : '#003366',
        fill: waterColor, // สีของน้ำ
        stroke: waterColor, // สีของน้ำ
      },
    };
  
    return <Liquid {...config} />;
  };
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
    status: 'no-probe',
    capacity: '12000.00',
    volume: '6000.00',
    system: '5980.00',
    fuelHeight: '22',
    water: '80.00',
    waterHeight: '1',
    ullage: '3200.00',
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
    status: 'idle',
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
];
  return (
<>
<CRow className="mb-4 align-items-center">
  <CCol xs="12" className="d-flex justify-content-between align-items-center mb-3">
    {/* Toggle Buttons + Branch Dropdown */}
    <div className="d-flex align-items-center gap-2">
      <CButton
        color={currentView === 'TANK' ? 'warning' : 'secondary'}
        onClick={() => setCurrentView('TANK')}
        style={{ color: 'white', fontWeight: '550' ,fontSize: '18px'}}
        fontWeight="800px"
      >
        TANK
      </CButton>
      <CButton
        color={currentView === 'DISPENSER' ? 'warning' : 'secondary'}
        onClick={() => setCurrentView('DISPENSER')}
        style={{ color: 'white', fontWeight: '550' ,fontSize: '18px'}}
      >
        DISPENSER
      </CButton>

      <CFormSelect
        value={selectedBranch}
        onChange={(e) => setSelectedBranch(e.target.value)}
        className="ms-3"
      >
        {branchList.map((branchName) => (
          <option key={branchName} value={branchName}>{branchName}</option>
        ))}
      </CFormSelect>
    </div>
  </CCol>
</CRow>

{
  currentView === 'TANK' && (
    <CRow className="mb-4 g-5">
      {tanks.filter((tank) =>
        selectedBranch === 'ทุกสาขา' || tank.branch.includes(selectedBranch))
        .map((tank) => (
        <CCol xs="12" md="6" key={tank.id}>
          <CRow className="g-0">
            {/* Fuel Type Display */}
            <CCol xs="12" md="4">
              <CCard className="text-center h-100 tank-card" style={{ position: 'relative' }}>
                {(tank.status === 'offline' || tank.status === 'no-probe' || tank.status === 'online') && (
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
                        backgroundColor: tank.status === 'online' ? 'green' : 'red',
                        marginRight: tank.status === 'online' ? '0' : '6px',
                      }}
                    />
                    {tank.status !== 'online' && (
                      <span style={{ fontSize: '13px', fontWeight: 450, color: 'red' }}>
                        {tank.status === 'offline' ? 'OFFLINE' : 'NO PROBE'}
                      </span>
                    )}
                  </div>
                )}
                <DemoLiquid waterColor={tank.fuelColor} volume={tank.volume} capacity={tank.capacity} />
                <div style={{ marginTop: '1rem', fontWeight: 600 }}>FUEL TYPE</div>
                <div>{tank.fuelType}</div>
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
                <div style={{ marginBottom: '1rem' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <h5 style={{ fontWeight: '600', margin: 0, color: isDarkMode ? '#ffffff' : '#003366' }}>
                      {tank.name}
                    </h5>
                    {/* SYSTEM VALUE */}
                    <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#555' }}>
                      {tank.capacity} L
                    </h5>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    rowGap: '0.25rem',
                    fontSize: '14px',
                    color: isDarkMode ? '#ffffff' : '#555',
                  }}>
                    <div><strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>Branch:</strong> {tank.branch}</div>
                    <div><strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>System Volume:</strong> {tank.system} L</div>
                  </div>
                </div>

                <CRow className="g-2">
                  {/* VOLUME + FUEL HEIGHT */}
                  <CCol xs="6" md="4">
                    <CCard
                      className="text-center"
                      style={{
                        borderRadius: '10px',
                        padding: '0.5rem',
                        backgroundColor: isDarkMode ? '#212631' : '#f9fbfc',
                        opacity: tank.status !== 'online' ? 0.5 : 1,
                        filter: tank.status !== 'online' ? 'grayscale(100%)' : 'none',
                      }}
                    >
                      <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>VOLUME</strong>
                      </div>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                        {tank.volume} L
                      </div>
                      <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>FUEL HEIGHT</strong>
                      </div>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                        {tank.fuelHeight} mm
                      </div>
                    </CCard>
                  </CCol>

                  {/* WATER + WATER HEIGHT */}
                  <CCol xs="6" md="4">
                    <CCard
                      className="text-center"
                      style={{
                        borderRadius: '10px',
                        padding: '0.5rem',
                        backgroundColor: isDarkMode ? '#212631' : '#f9fbfc',
                        opacity: tank.status !== 'online' ? 0.5 : 1,
                        filter: tank.status !== 'online' ? 'grayscale(100%)' : 'none',
                      }}
                    >
                      <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>WATER</strong>
                      </div>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                        {tank.water} L
                      </div>
                      <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>WATER HEIGHT</strong>
                      </div>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                        {tank.waterHeight} mm
                      </div>
                    </CCard>
                  </CCol>

                  {/* ULLAGE + TEMPERATURE */}
                  <CCol xs="6" md="4">
                    <CCard
                      className="text-center"
                      style={{
                        borderRadius: '10px',
                        padding: '0.5rem',
                        backgroundColor: isDarkMode ? '#212631' : '#f9fbfc',
                        opacity: tank.status !== 'online' ? 0.5 : 1,
                        filter: tank.status !== 'online' ? 'grayscale(100%)' : 'none',
                      }}
                    >
                      <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>ULLAGE</strong>
                      </div>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                        {tank.ullage} L
                      </div>
                      <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                        <strong>TEMPERATURE</strong>
                      </div>
                      <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                        {tank.temperature} C
                      </div>
                    </CCard>
                  </CCol>

                  {/* ALARMS */}
                  <CCol xs="12">
                    <div className="d-flex justify-content-between mt-3">
                      <div
                        style={{
                          fontSize: '14px',
                          color:
                            tank.fuelAlarm === 'High' || tank.fuelAlarm === 'Low'
                              ? 'crimson'
                              : tank.fuelAlarm === 'AlertHigh'
                              ? '#fc5404'
                              : '#28a745',
                          fontWeight: 'bold',
                        }}
                      >
                        {tank.fuelAlarm === 'High' && 'Fuel Alarm: High'}
                        {tank.fuelAlarm === 'Low' && 'Fuel Alarm: Low'}
                        {tank.fuelAlarm === 'AlertHigh' && 'Fuel Alert: High'}
                        {!['High', 'Low', 'AlertHigh'].includes(tank.fuelAlarm) && 'Fuel Alarm: Normal'}
                      </div>
                      <div
                        style={{
                          fontSize: '14px',
                          color: tank.waterAlarm === 'High' ? 'crimson' : '#28a745',
                          fontWeight: 'bold',
                        }}
                      >
                        {tank.waterAlarm === 'High'
                          ? 'Water Alarm: High'
                          : 'Water Alarm: Normal'}
                      </div>
                    </div>
                  </CCol>
                </CRow>
              </CCard>
            </CCol>
          </CRow>
        </CCol>
      ))}
    </CRow>
  )
}
{
  currentView === 'DISPENSER' && (
    <CRow className="mb-4" style={{ gap: '1rem' }}>
      {/* บล็อคซ้ายบน: วงกลม */}
      <CCol xs="12" md="4">
        <CCard className="text-center" style={{ borderRadius: '10px', padding: '1rem' }}>
          <DemoLiquid />
          <div style={{ marginTop: '1rem', fontWeight: 600 }}>FUEL TYPE</div>
          <div>ดีเซล</div>
        </CCard>
      </CCol>

      {/* บล็อคขวาบน: หัวข้อ + branch + bar */}
      <CCol xs="12" md="7">
        <CCard style={{ borderRadius: '10px', padding: '1rem' }}>
          <h5 style={{ fontWeight: '600' }}>TANK 1: Regular</h5>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>Branch:</strong> สาขาบางจาก เพลินจิต
          </div>
          <div>
            <div style={{ color: 'red', fontWeight: 'bold' }}>% FILL UP</div>
            <div style={{ fontSize: '28px', color: 'crimson', fontWeight: 'bold' }}>58.68%</div>
            <div
              style={{
                background: '#b3ecb3',
                borderRadius: '30px',
                height: '25px',
                width: '100%',
                marginBottom: '0.5rem',
                boxShadow: 'inset 0 0 3px #555',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: '58.68%',
                  backgroundColor: 'green',
                  borderRadius: '30px',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>PRICE: 10.00 ฿/L</span>
              <span>ORDER: 100.00 L</span>
            </div>
          </div>
        </CCard>
      </CCol>

      {/* กล่องซ้ายล่าง 1: Volume/Capacity */}
      <CCol xs="6" md="4">
        <CCard className="text-center" style={{ borderRadius: '10px', padding: '1rem' }}>
          <div>
            <strong>VOLUME</strong>
          </div>
          <div>8000.00 L</div>
          <div style={{ marginTop: '1rem' }}>
            <strong>CAPACITY</strong>
          </div>
          <div>10000.00 L</div>
        </CCard>
      </CCol>

      {/* กล่องล่าง 2: Fuel Height / Water Height */}
      <CCol xs="6" md="3">
        <CCard className="text-center" style={{ borderRadius: '10px', padding: '1rem' }}>
          <div>
            <strong>FUEL HEIGHT</strong>
          </div>
          <div>39 mm</div>
          <div style={{ marginTop: '1rem' }}>
            <strong>WATER HEIGHT</strong>
          </div>
          <div>2 mm</div>
        </CCard>
      </CCol>

      {/* กล่องล่าง 3: Ullage / Temp */}
      <CCol xs="6" md="3">
        <CCard className="text-center" style={{ borderRadius: '10px', padding: '1rem' }}>
          <div>
            <strong>ULLAGE</strong>
          </div>
          <div>1800.00 L</div>
          <div style={{ marginTop: '1rem' }}>
            <strong>TEMPERATURE</strong>
          </div>
          <div>34 C</div>
        </CCard>
      </CCol>
    </CRow>
  )
}
    </>
  );
};

export default SmartTable;
