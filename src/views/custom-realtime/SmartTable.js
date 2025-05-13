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
  const [selectedBranch, setSelectedBranch] = useState('ลาดพร้าว 95');
  const [users, setUsers] = useState(usersData);
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.getAttribute('data-coreui-theme') === 'dark');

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

  const DemoLiquid = ({ waterColor , percent }) => {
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
        <option value="ทุกสถานี">ทุกสถานี</option>
        <option value="ลาดพร้าว 95">สถานีลาดพร้าว 95</option>
        <option value="บางนา">สถานีบางนา</option>
        <option value="รามอินทรา">สถานีรามอินทรา</option>
        {/* เพิ่มสถานีอื่นๆ ตามต้องการ */}
      </CFormSelect>
    </div>
  </CCol>
</CRow>

{ currentView === 'TANK' && (
<CRow className="mb-4 g-5">
  {/* Tank 1 */}
  <CCol xs="12" md="6">
  <CRow className="g-0">
    {/* Fuel Type */}
    <CCol xs="12" md="4">
      <CCard className="text-center h-100 tank-card">
        <div className="status-dot"
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: 'green', // ใช้สถานะจริงตรงนี้
            zIndex: 1,
          }}
        />
        <DemoLiquid waterColor="#45b6fe" percent={0.80}/>
        <div style={{ marginTop: '1rem', fontWeight: 600 }}>FUEL TYPE</div>
        <div>ดีเซล</div>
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#003366' }}>TANK 1: ดีเซล</h5>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#555' }}>10000.00 L</h5>
          </div>
          <div style={{ color: isDarkMode ? '#ffffff' : '#555' }}>
            <strong>Branch:</strong> สถานีลาดพร้าว 95
          </div>
        </div>
        <CRow className="g-2">
          {/* VOLUME + CAPACITY */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>VOLUME</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>8000.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>FUEL HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>39 mm</div>
            </CCard>
          </CCol>

          {/* HEIGHTS */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>200.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>2 mm</div>
            </CCard>
          </CCol>

          {/* ULLAGE + TEMP */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>ULLAGE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>1800.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>TEMPERATURE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>34 C</div>
            </CCard>
          </CCol>
        </CRow>
      </CCard>
    </CCol>
  </CRow>
</CCol>

  {/* Tank 2 */}
  <CCol xs="12" md="6">
  <CRow className="g-0">
    {/* Fuel Type */}
    <CCol xs="12" md="4">
      <CCard className="text-center h-100 tank-card"  style={{ position: 'relative' }}>
      <div className="d-flex align-items-center"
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
          backgroundColor: 'red',
          marginRight: '6px',
        }}
      ></div>
    <span style={{ fontSize: '13px', fontWeight: 450, color: 'red' }}>OFFLINE</span>
  </div>

        <DemoLiquid waterColor="#72cc50" percent={0.62}/>
        <div style={{ marginTop: '1rem', fontWeight: 600 }}>FUEL TYPE</div>
        <div>แก๊สโซฮอล์ 91</div>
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#003366' }}>TANK 2: 91</h5>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#555' }}>8000.00 L</h5>
          </div>
          <div style={{ color: isDarkMode ? '#ffffff' : '#555' }}>
            <strong>Branch:</strong> สถานีลาดพร้าว 95
          </div>
        </div>
        <CRow className="g-2">
          {/* VOLUME + CAPACITY */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>VOLUME</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>5000.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>FUEL HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>28 mm</div>
            </CCard>
          </CCol>

          {/* HEIGHTS */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>100.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>1 mm</div>
            </CCard>
          </CCol>

          {/* ULLAGE + TEMP */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>ULLAGE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>2900.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>TEMPERATURE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>32 C</div>
            </CCard>
          </CCol>
        </CRow>
      </CCard>
    </CCol>
  </CRow>
</CCol>

  {/* Tank 3 */}
  <CCol xs="12" md="6">
  <CRow className="g-0">
    {/* Fuel Type */}
    <CCol xs="12" md="4">
    <CCard className="text-center h-100 tank-card"  style={{ position: 'relative' }}>
      <div className="d-flex align-items-center"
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
          backgroundColor: 'red',
          marginRight: '6px',
        }}
      ></div>
    <span style={{ fontSize: '13px', fontWeight: 450, color: 'red' }}>NO PROBE</span>
  </div>
        <DemoLiquid waterColor="#ff991c" percent={0.50}/>
        <div style={{ marginTop: '1rem', fontWeight: 600 }}>FUEL TYPE</div>
        <div>เบนซิน</div>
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#003366' }}>TANK 3: เบนซิน</h5>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#555' }}>12000.00 L</h5>
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            rowGap: '0.25rem',
            fontSize: '14px',
            color: isDarkMode ? '#ffffff' : '#555',
          }}>
            <div><strong>Branch:</strong> สถานีลาดพร้าว 95</div>
            <div style={{ color: isDarkMode ? '#ffffff' : '#555' }}><strong>System Volume:</strong> 5980.00 L</div>
          </div>
        </div>
        <CRow className="g-2">
          {/* VOLUME + CAPACITY */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>VOLUME</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>6000.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>FUEL HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>31 mm</div>
            </CCard>
          </CCol>

          {/* HEIGHTS */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>200.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>1 mm</div>
            </CCard>
          </CCol>

          {/* ULLAGE + TEMP */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>ULLAGE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>5800.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>TEMPERATURE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>34 C</div>
            </CCard>
          </CCol>
        </CRow>
        <div
          style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          rowGap: '0.25rem',
          fontSize: '14px',
          fontWeight: 500,
          marginTop: '1rem',
          }}
        >
        <div style={{ display: 'flex', alignItems: 'center', color: '#ff0000' }}>
        <div
          style={{
          width: '10px',  
          height: '10px',
          borderRadius: '50%',
          backgroundColor: '#ff0000',
          marginRight: '6px',
          }}
        ></div>
        Fuel high alarm
        </div>
        <div style={{ display: 'flex', alignItems: 'center', color: '#225eca' }}>
        <div
          style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          backgroundColor: '#225eca',
          marginRight: '6px',
          }}
        ></div>
        Water high alarm
        </div>
        </div>
      </CCard>
    </CCol>
  </CRow>
</CCol>

  {/* Tank 4 */}
  <CCol xs="12" md="6">
  <CRow className="g-0">
    {/* Fuel Type */}
    <CCol xs="12" md="4">
      <CCard className="text-center h-100 tank-card">
        <DemoLiquid waterColor="#72cc50" percent={0.34}/>
        <div style={{ marginTop: '1rem', fontWeight: 600 }}>FUEL TYPE</div>
        <div>แก๊สโซฮอล์ 91</div>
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#003366' }}>TANK 4: 91 (tank 2)</h5>
            <h5 style={{ fontWeight: '600', margin: 0 , color: isDarkMode ? '#ffffff' : '#555' }}>7500.00 L</h5>
          </div>
          <div style={{ color: isDarkMode ? '#ffffff' : '#555' }}>
            <strong>Branch:</strong> สถานีลาดพร้าว 95
          </div>
        </div>
        <CRow className="g-2">
          {/* VOLUME + CAPACITY */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>VOLUME</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>2550.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>FUEL HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>19 mm</div>
            </CCard>
          </CCol>

          {/* HEIGHTS */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>50.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>WATER HEIGHT</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>1 mm</div>
            </CCard>
          </CCol>

          {/* ULLAGE + TEMP */}
          <CCol xs="6" md="4">
            <CCard
              className="text-center"
              style={{
                borderRadius: '10px',
                padding: '0.5rem',
                backgroundColor:  isDarkMode ? '#212631' :'#f9fbfc',
                color: '#333',
              }}
            >
              <div style={{ fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>ULLAGE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>4900.00 L</div>
              <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                <strong>TEMPERATURE</strong>
              </div>
              <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>29 C</div>
            </CCard>
          </CCol>
        </CRow>
      </CCard>
    </CCol>
  </CRow>
</CCol>

</CRow>
)}
{ currentView === 'DISPENSER' && (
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
        <strong>Branch:</strong> สถานีลาดพร้าว 95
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
      <div><strong>VOLUME</strong></div>
      <div>8000.00 L</div>
      <div style={{ marginTop: '1rem' }}><strong>CAPACITY</strong></div>
      <div>10000.00 L</div>
    </CCard>
  </CCol>

  {/* กล่องล่าง 2: Fuel Height / Water Height */}
  <CCol xs="6" md="3">
    <CCard className="text-center" style={{ borderRadius: '10px', padding: '1rem' }}>
      <div><strong>FUEL HEIGHT</strong></div>
      <div>39 mm</div>
      <div style={{ marginTop: '1rem' }}><strong>WATER HEIGHT</strong></div>
      <div>2 mm</div>
    </CCard>
  </CCol>

  {/* กล่องล่าง 3: Ullage / Temp */}
  <CCol xs="6" md="3">
    <CCard className="text-center" style={{ borderRadius: '10px', padding: '1rem' }}>
      <div><strong>ULLAGE</strong></div>
      <div>1800.00 L</div>
      <div style={{ marginTop: '1rem' }}><strong>TEMPERATURE</strong></div>
      <div>34 C</div>
    </CCard>
  </CCol>
</CRow>
)}
    </>
  );
};

export default SmartTable;
