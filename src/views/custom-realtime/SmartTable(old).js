import React, { useState, useEffect } from 'react';
import {
    CContainer, CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
    CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
    CFormTextarea
} from '@coreui/react-pro';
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
import { useTranslation } from 'react-i18next'

// ย้ายออกมาเป็น function ภายนอก SmartTable
const DemoLiquid = React.memo(
    ({ waterColor, volume, capacity, isDarkMode }) => {
        const percent = parseFloat((parseFloat(volume) / parseFloat(capacity)).toFixed(2));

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
        case 'online':
            return '#28a745';
        case 'manual':
            return '#28a745';
        case 'offline':
            return 'red';
        case 'no-controller':
            return 'red';
        /*case 'idle':
          return '#6c757d'; // เทา*/
        default:
            return '#28a745';
    }
};

const getTankStatusText = (status) => {
    switch (status) {
        case 'online':
            return 'ONLINE';
        case 'manual':
            return 'MANUAL';
        case 'offline':
            return 'OFFLINE';
        case 'no-controller':
            return 'NO CONTROLLER';
        /*case 'idle':
          return 'IDLE';*/
        default:
            return 'ONLINE';
    }
};

const TankView = React.memo(
    ({ tanks, selectedBranch, isDarkMode }) => {
        return (
            <CRow className="mb-4 g-5">
                {tanks
                    .filter((tank) => selectedBranch === 'ทุกสาขา' || tank.branch.includes(selectedBranch))
                    .map((tank) => (
                        <CCol xs="12" md="6" key={tank.id}>
                            <CRow className="g-0">
                                {/* Fuel Type Display */}
                                <CCol xs="12" md="4">
                                    <CCard className="text-center h-100 tank-card" style={{ position: 'relative' }}>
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
                                                    backgroundColor: getTankStatusColor(tank.status),
                                                    marginRight: '6px',
                                                }}
                                            />
                                            <span
                                                style={{
                                                    fontSize: '13px',
                                                    fontWeight: 450,
                                                    color: getTankStatusColor(tank.status),
                                                }}
                                            >
                                                {getTankStatusText(tank.status)}
                                            </span>
                                        </div>
                                        <DemoLiquid
                                            waterColor={tank.fuelColor}
                                            volume={tank.volume}
                                            capacity={tank.capacity}
                                            isDarkMode={isDarkMode}
                                        />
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
                                                <h5 style={{ fontWeight: '600', margin: 0, color: isDarkMode ? '#ffffff' : '#555' }}>
                                                    {(Number(tank.capacity) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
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
                                                <div><strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>Branch:</strong> {tank.branch}</div>
                                                <div><strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>System Volume:</strong> {(Number(tank.system) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L</div>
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
                                                        {(Number(tank.volume) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
                                                    </div>
                                                    <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                                                        <strong>FUEL HEIGHT</strong>
                                                    </div>
                                                    <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                                                        {(Number(tank.fuelHeight) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} mm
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
                                                        {(Number(tank.water) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
                                                    </div>
                                                    <div style={{ marginTop: '1rem', fontSize: '14px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                                                        <strong>WATER HEIGHT</strong>
                                                    </div>
                                                    <div style={{ fontSize: '15px', color: isDarkMode ? '#ffffff' : '#333333' }}>
                                                        {(Number(tank.waterHeight) || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} mm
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
                                                        {(Number(tank.ullage) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L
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
        );
    },
    (prevProps, nextProps) => {
        return (
            prevProps.selectedBranch === nextProps.selectedBranch &&
            prevProps.isDarkMode === nextProps.isDarkMode &&
            JSON.stringify(prevProps.tanks) === JSON.stringify(nextProps.tanks)
        );
    }
);

const SmartTable = () => {
    const { user } = useAuth();
    const [route, setRoute] = useState('');
    const [distance, setDistance] = useState('');
    //const [branch, setBranch] = useState('');
    const [tank, setTank] = useState('');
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
    //const [selectedBranch, setSelectedBranch] = useState('ทุกสาขา');
    const [users, setUsers] = useState(usersData || []); // แก้ไขตรงนี้
    const [visible, setVisible] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(document.documentElement.getAttribute('data-coreui-theme') === 'dark');

    // ใช้ useBranch hook
    const { selectedBranch } = useBranch(); // <--- เพิ่มบรรทัดนี้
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
    const employeeList = [
        "สมชาย ใจดี",
        "สุภาพร มั่นคง",
        "วิชัย ศรีสุข",
        "จันทิมา พรหมมา",
        "เดชา กล้าหาญ",
        "นารีรัตน์ รุ่งเรือง",
        "เอกชัย ชัยชนะ",
        "บุษบา มาลี",
        "อรัญญา จันทร์เพ็ญ",
        "สุรชัย พลอยงาม",
        "วาสนา รัตนโกสินทร์",
    ]

    employeeList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร

    const addOrUpdateData = () => {
        console.log('✅ Save button clicked'); // ตรวจว่า function ถูกเรียกหรือไม่*/

        if (!branch || !tank || !truckNum || !employee || !mode) {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        const newId = users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 0;

        const newUser = {
            id: newId,
            BRANCH: branch,
            FUEL: fuel,
            DESCRIPTION: description,
            TANK: tank,
            MODE: mode,
            DOSE: dose,
            TRUCK_TYPE: truckType,
            TRUCK_NUM: truckNum,
            EMPLOYEE: employee,
            DEPARTMENT: department,
            ROUTE: route,
            DISTANCE: distance,
            MILES: miles,
            EDIT: '',
        };

        setUsers(prevUsers => [...prevUsers, newUser]); // แก้ไขตรงนี้

        closeModal();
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
    useEffect(() => {
        const interval = setInterval(() => {
            setDispensersValue(prev =>
                prev.map(d => ({
                    ...d,
                    //volume: Math.max(0, d.volume - Math.floor(Math.random() * 10)),
                    //amount: (d.volume * d.price).toFixed(2),
                    fillPercent: Math.min(100, ((d.volume / d.orderVolume) * 100).toFixed(0)),
                    //status: Math.random() > 0.7 ? 'working' : 'idle',
                }))
            );
        }, 1000); // ทุก 1 วินาที

        return () => clearInterval(interval); // cleanup ตอน unmount
    }, []);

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
            case 'idle':
                return nozzleIdle;
            case 'ready':
                return isDarkMode ? darkReady : nozzleReady;
            case 'working':
                return isDarkMode ? darkWorking : nozzleWorking;
            case 'nozzleUp':
                return nozzleUp;
            case 'offline':
                return nozzleOffline;
            case 'noController':
                return nozzleNoCTL;
            default:
                return nozzleIdle;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'working':
                return '#007bff'; // blue
            case 'ready':
                return '#28a745'; // green
            case 'idle':
                return '#6c757d'; // gray
            case 'nozzleUp':
                return '#eead20'; // yellow
            case 'offline':
            case 'noController':
                return 'red'; // red
            default:
                return '#6c757d'; // fallback (black)
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'working':
                return 'WORKING';
            case 'ready':
                return 'READY';
            case 'idle':
                return 'IDLE';
            case 'nozzleUp':
                return 'NOZZLE UP';
            case 'offline':
                return 'OFFLINE';
            case 'noController':
                return 'NO CONTROLLER';
            default:
                return status;
        }
    };

    const handleStop = (dispenser) => {
        console.log('STOP clicked for dispenser:', dispenser);
    };

    const openNewOrderModal = (dispenser) => {
        //const permission = user?.LEVEL?.VIPT_JobAssignment || '----'; // จาก useAuth()
        //if (permission.includes('E')) 
        {
            //setBranch(dispenser.branch || '')
            setRoute(dispenser.route || 'ไม่กำหนดเส้นทาง')
            setDistance('')
            setTank('');
            setFuel('');
            setDose('');
            setDescription('')
            setMode(dispenser.mode || 'Volume');
            setTruckType('');
            setTruckNum('');
            setEmployee('');
            setDepartment('');
            setMiles('');
            setVisible(true);
        };
    }

    // ปิด modal
    const closeModal = () => {
        setVisible(false);
        //setBranch('')
        setRoute('')
        setDistance('')
        setTank('');
        setFuel('');
        setDose('');
        setDescription('')
        setMode('');
        setTruckType('');
        setTruckNum('');
        setEmployee('');
        setDepartment('');
        setMiles('');
    };


    const DispenserView = React.memo(({ dispensers, selectedBranch, isDarkMode }) => {
        return (
            <CRow className="mb-4 g-5">
                {dispensers
                    .filter(
                        (dispenser) =>
                            selectedBranch === 'ทุกสาขา' || dispenser.branch.includes(selectedBranch)
                    )
                    .map((dispenser) => (
                        <CCol xs="12" md="6" key={dispenser.id}>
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
                                                    backgroundColor: getStatusColor(dispenser.status),
                                                    marginRight: '6px',
                                                }}
                                            />
                                            <span
                                                style={{
                                                    fontSize: '13px',
                                                    fontWeight: 450,
                                                    color: getStatusColor(dispenser.status),
                                                }}
                                            >
                                                {getStatusText(dispenser.status)}
                                            </span>
                                        </div>
                                        <div style={{ height: '150px', marginBottom: '0.5rem' }}>
                                            <img
                                                src={getStatusImage(dispenser.status)}
                                                alt="nozzle"
                                                style={{ height: '100px', objectFit: 'contain', marginTop: '2.5rem' }}
                                            />
                                        </div>
                                        <div style={{ fontWeight: 600 }}>FUEL TYPE</div>
                                        <div>{dispenser.fuelType}</div>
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
                                                <h5 style={{ fontWeight: '600', margin: 0 }}>{dispenser.nozzleName}</h5>
                                                <h5 style={{ fontWeight: '600', margin: 0 }}>{dispenser.dispenserName}</h5>
                                            </div>
                                            <div style={{ fontSize: '15px', marginBottom: '2rem' }}>
                                                <strong style={{ color: isDarkMode ? '#ee8019' : '#0073b1' }}>Branch:</strong>{' '}
                                                {dispenser.branch}
                                            </div>
                                            <div>
                                                <div className="d-flex justify-content-between mt-2">
                                                    <span style={{ fontWeight: '410', fontSize: '15px' }}>AMOUNT: {(Number(dispenser.amount) || 0).toLocaleString()} ฿</span>
                                                    <span style={{ fontWeight: '410', fontSize: '15px' }}>VOLUME: {(Number(dispenser.volume) || 0).toLocaleString()} L</span>
                                                </div>
                                                {/*
                      <div style={{ color: 'red', fontWeight: 'bold' }}>% FILL UP</div>
                      <div style={{ fontSize: '28px', color: 'crimson', fontWeight: 'bold' }}>
                        {dispenser.fillPercent}%
                      </div>
                      */}
                                                <div
                                                    style={{
                                                        background: ['idle', 'offline', 'noController', 'nozzleUp'].includes(dispenser.status) ? '#a9a9a9' : '#b3ecb3',
                                                        borderRadius: '30px',
                                                        height: '50px',
                                                        width: '100%',
                                                        boxShadow: ['idle', 'offline', 'noController', 'nozzleUp'].includes(dispenser.status) ? 'inset 0 0 3px #a9a9a9' : 'inset 0 0 3px #555',
                                                        position: 'relative',
                                                        overflow: 'hidden',
                                                    }}
                                                >
                                                    {/* filled bar */}
                                                    {dispenser.status === 'working' && dispenser.orderVolume === 'fullTank' ? (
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
                                                                width: ['idle', 'offline', 'noController', 'nozzleUp'].includes(dispenser.status)
                                                                    ? '0'
                                                                    : `${dispenser.fillPercent}%`,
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
                                                            color: parseInt(dispenser.fillPercent) >= 55 || ['idle', 'offline', 'noController', 'nozzleUp'].includes(dispenser.status) || dispenser.orderVolume === 'fullTank' ? 'white' : 'black',
                                                        }}
                                                    >
                                                        {['idle', 'offline', 'noController', 'nozzleUp'].includes(dispenser.status)
                                                            ? 'INACTIVE'
                                                            : dispenser.status === 'working' && dispenser.orderVolume === 'fullTank'
                                                                ? 'FILLING...'
                                                                : `${dispenser.fillPercent}%`}
                                                    </div>
                                                </div>
                                                <div className="d-flex justify-content-between mt-2">
                                                    <span style={{ fontWeight: '410', fontSize: '15px' }}>PRICE: {(Number(dispenser.price) || 0).toLocaleString()} ฿/L</span>
                                                    <span style={{ fontWeight: '410', fontSize: '15px' }}>ORDER: {dispenser.orderVolume === 'fullTank' ? 'FullTank' : `${(Number(dispenser.orderVolume) || 0).toLocaleString()} L`}</span>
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
                                                opacity: dispenser.status === 'noController' || dispenser.status === 'offline' ? 0.5 : 1,
                                                filter: dispenser.status === 'noController' || dispenser.status === 'offline' ? 'grayscale(100%)' : 'none'
                                            }}>
                                            <div style={{ fontSize: '15px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                                                <strong>TOTAL AMOUNT</strong>
                                            </div>
                                            <div style={{ fontSize: '16px' }}>{(Number(dispenser.totalAmount) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ฿</div>
                                            <div style={{ fontSize: '15px', marginTop: '1rem', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                                                <strong>TOTAL VOLUME</strong>
                                            </div>
                                            <div style={{ fontSize: '16px' }}>{(Number(dispenser.totalVolume) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} L</div>
                                        </CCard>
                                    </CCol>

                                    {/* Driver & License No. */}
                                    <CCol xs="6" md="4">
                                        <CCard className="text-center"
                                            style={{
                                                borderRadius: '10px',
                                                padding: '1rem',
                                                opacity: dispenser.status === 'noController' || dispenser.status === 'offline' ? 0.5 : 1,
                                                filter: dispenser.status === 'noController' || dispenser.status === 'offline' ? 'grayscale(100%)' : 'none'
                                            }}>
                                            <div style={{ fontSize: '15px', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                                                <strong>DRIVER</strong>
                                            </div>
                                            <div style={{ fontSize: '16px' }}>{dispenser.driver}</div>
                                            <div style={{ fontSize: '15px', marginTop: '1rem', color: isDarkMode ? '#ee8019' : '#0073b1' }}>
                                                <strong>LICENSE NO.</strong>
                                            </div>
                                            <div style={{ fontSize: '16px' }}>{dispenser.truckNum}</div>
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
                                                        if (dispenser.status === 'working' || dispenser.status === 'ready') {
                                                            handleStop(dispenser)
                                                        }
                                                    }}
                                                    style={{
                                                        flex: 1,
                                                        backgroundColor: dispenser.status === 'working' || dispenser.status === 'ready' ? '#c23b3b' : '#999',
                                                        color: '#fff',
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        cursor: dispenser.status === 'working' || dispenser.status === 'ready' ? 'pointer' : 'not-allowed',
                                                        fontWeight: 'bold',
                                                        transition: 'background-color 0.3s',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (dispenser.status === 'working' || dispenser.status === 'ready') {
                                                            e.currentTarget.style.backgroundColor = '#a83232'
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (dispenser.status === 'working' || dispenser.status === 'ready') {
                                                            e.currentTarget.style.backgroundColor = '#c23b3b'
                                                        }
                                                    }}
                                                >
                                                    STOP
                                                </div>

                                                <div
                                                    onClick={() => {
                                                        if (dispenser.status === 'idle' || dispenser.status === 'nozzleUp') {
                                                            openNewOrderModal(dispenser)
                                                        }
                                                    }}
                                                    style={{
                                                        flex: '1',
                                                        backgroundColor: dispenser.status === 'idle' || dispenser.status === 'nozzleUp' ? '#0056b3' : '#999',
                                                        color: '#fff',
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        cursor: dispenser.status === 'idle' || dispenser.status === 'nozzleUp' ? 'pointer' : 'not-allowed',
                                                        fontWeight: 'bold',
                                                        transition: 'background-color 0.3s',
                                                        borderTop: '2px solid #fff',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (dispenser.status === 'idle' || dispenser.status === 'nozzleUp') {
                                                            e.currentTarget.style.backgroundColor = '#004899'
                                                        }
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (dispenser.status === 'idle' || dispenser.status === 'nozzleUp') {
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
                                value={employee}
                                onChange={(e) => setEmployee(e.target.value)}
                                style={{ width: '200px' }}
                            >
                                <option value="" disabled>
                                    เลือกพนักงาน
                                </option>
                                {employeeList.map((employeeName) => (
                                    <option key={employeeName} value={employeeName}>
                                        {employeeName}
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
                            <CFormSelect
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                style={{ width: '230px', marginRight: '-20px' }}
                                disabled={true}
                            >
                                <option value="" disabled>
                                    เลือกแผนก
                                </option>
                                <option value="ลานตู้">ลานตู้</option>
                                <option value="คลังสินค้า">คลังสินค้า</option>
                                <option value="โลจิสติกส์">โลจิสติกส์</option>
                                <option value="ความปลอดภัย">ความปลอดภัย</option>
                            </CFormSelect>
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
                                value={truckNum}
                                onChange={(e) => setTruckNum(e.target.value)}
                                style={{ width: '200px', marginRight: '-20px' }}
                            >
                                <option value="" disabled>
                                    เลือกรถ
                                </option>
                                <option value="กด5498">กด5498</option>
                                <option value="87ปห6548">87ปห6548</option>
                                <option value="บป9451">บป9451</option>
                                <option value="32หก3297">32หก3297</option>
                                <option value="12กก1234">12กก1234</option>
                                <option value="ขข5678">ขข5678</option>
                                <option value="คค9012">คค9012</option>
                                <option value="46งง3456">46งง3456</option>
                                <option value="95จจ7890">95จจ7890</option>
                                <option value="12ฉฉ1357">12ฉฉ1357</option>
                                <option value="ชช2468">ชช2468</option>
                                <option value="ซซ9135">ซซ9135</option>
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
                            <CFormSelect
                                value={truckType}
                                onChange={(e) => setTruckType(e.target.value)}
                                style={{ width: '238px', marginRight: '-20px' }}
                                disabled={true}
                            >
                                <option value="" disabled>
                                    เลือกประเภทรถ
                                </option>
                                <option value="รถบรรทุก10ล้อ">รถบรรทุก10ล้อ</option>
                                <option value="รถปิคอัพ">รถปิคอัพ</option>
                                <option value="รถบรรทุก8ล้อ">รถบรรทุก8ล้อ</option>
                                <option value="รถกระบะ">รถกระบะ</option>
                                <option value="รถบรรทุก6ล้อ">รถบรรทุก6ล้อ</option>
                            </CFormSelect>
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
                                value={route}
                                onChange={(e) => setRoute(e.target.value)}
                                style={{ width: '200px', marginRight: '-20px' }}
                            >
                                <option value="" disabled>
                                    เลือกเส้นทาง
                                </option>
                                <option value="ไม่กำหนดเส้นทาง">ไม่กำหนดเส้นทาง</option>
                                <option value="กรุงเทพมหานคร-นครพนม">กรุงเทพมหานคร-นครพนม</option>
                                <option value="กรุงเทพมหานคร-ศรีสะเกษ">กรุงเทพมหานคร-ศรีสะเกษ</option>
                                <option value="นนทบุรี-ชุมพร">นนทบุรี-ชุมพร</option>
                                <option value="นนทบุรี-สระแก้ว">นนทบุรี-สระแก้ว</option>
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
                            <CFormSelect
                                value={distance}
                                onChange={(e) => setDistance(e.target.value)}
                                style={{ width: '200px', marginRight: '-20px' }}
                                disabled={true}
                            >
                                <option value="" disabled>
                                    ระยะทาง
                                </option>
                                <option value="0">0</option>
                                <option value="730">730</option>
                                <option value="60">60</option>
                                <option value="200">200</option>
                                <option value="130">130</option>
                            </CFormSelect>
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
                                TANK :
                            </CFormLabel>
                            <CFormSelect
                                value={tank}
                                onChange={(e) => setTank(e.target.value)}
                                style={{ width: '452px', marginRight: '-20px' }}
                                disabled={true}
                            //disabled={branch === 'ทุกสาขา'}
                            >
                                <option value="" disabled>
                                    เลือก TANK
                                </option>
                                <option value="Tank01 - Dispenser01 - Nozzle#1">Tank01 - Dispenser01 - Nozzle#1</option>
                                <option value="Tank01 - Dispenser01 - Nozzle#2">Tank01 - Dispenser01 - Nozzle#2</option>
                                <option value="Tank01 - Dispenser02 - Nozzle#1">Tank01 - Dispenser02 - Nozzle#1</option>
                                <option value="Tank01 - Dispenser02 - Nozzle#2">Tank01 - Dispenser02 - Nozzle#2</option>
                                <option value="Tank02 - Dispenser01 - Nozzle#1">Tank02 - Dispenser01 - Nozzle#1</option>
                                <option value="Tank02 - Dispenser01 - Nozzle#2">Tank02 - Dispenser01 - Nozzle#2</option>
                                <option value="Tank02 - Dispenser02 - Nozzle#1">Tank02 - Dispenser02 - Nozzle#1</option>
                                <option value="Tank02 - Dispenser02 - Nozzle#2">Tank02 - Dispenser02 - Nozzle#2</option>
                                <option value="Tank03 - Dispenser01 - Nozzle#1">Tank03 - Dispenser01 - Nozzle#1</option>
                                <option value="Tank03 - Dispenser01 - Nozzle#2">Tank03 - Dispenser01 - Nozzle#2</option>
                                <option value="Tank03 - Dispenser02 - Nozzle#1">Tank03 - Dispenser02 - Nozzle#1</option>
                                <option value="Tank03 - Dispenser02 - Nozzle#2">Tank03 - Dispenser02 - Nozzle#2</option>
                            </CFormSelect>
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
                                value={mode}
                                onChange={(e) => setMode(e.target.value)}
                                style={{ width: '200px', marginRight: '-20px' }}
                            >
                                <option value="" disabled>
                                    เลือก Mode
                                </option>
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
                                placeholder="กรอกปริมาณ"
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
                                MILES (KM) :
                            </CFormLabel>
                            <CFormInput
                                type="text"
                                value={miles}
                                onChange={(e) => setMiles(e.target.value)}
                                style={{ width: '200px', marginRight: '-40px' }}
                                placeholder="กรอกเลขไมล์"
                            />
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
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                style={{ width: '233px' }}
                                placeholder="กรอกหมายเหตุ"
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
                <TankView tanks={tanks} selectedBranch={selectedBranch} isDarkMode={isDarkMode} />
            )}

            {currentView === 'DISPENSER' && (
                <DispenserView dispensers={dispensersValue} selectedBranch={selectedBranch} isDarkMode={isDarkMode} />
            )}
        </CContainer>
    );
};

export default SmartTable;


