import React, { useState, useEffect, useMemo } from 'react'
import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

import {
  CContainer,
  CButton,
  CButtonGroup,
  CFormSelect,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
  CProgress,
  CRow,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CProgressBar,
  CTooltip,
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import {
  cilArrowBottom,
  cilArrowTop,
  cilCloudDownload,

} from '@coreui/icons'

import { CChartPie } from '@coreui/react-chartjs'

import WidgetsBrand from '../widgets/WidgetsBrand'
import WidgetsDropdown from '../widgets/WidgetsDropdown'
import MainChart from './MainChart'
import ChartDataLabels from 'chartjs-plugin-datalabels';

// นำเข้า useBranch hook
import { useBranch } from '../../contexts/BranchContext'; // <--- เพิ่มบรรทัดนี้

const Dashboard = () => {
  const { t } = useTranslation()
  //const [selectedBranch, setSelectedBranch] = useState('ทุกสาขา')
  const { selectedBranch } = useBranch(); // <--- ใช้ useBranch hook เพื่อเข้าถึง selectedBranch
  const [currentView, setCurrentView] = useState('VOLUME');

  // สำหรับ Truck Table
  const [truckSortBy, setTruckSortBy] = useState('usage')
  const [truckSortDirection, setTruckSortDirection] = useState('desc')
  // สำหรับ Employee Table
  const [employeeSortBy, setEmployeeSortBy] = useState('usage')
  const [employeeSortDirection, setEmployeeSortDirection] = useState('desc')


  // ตรวจสถานะธีม
  const getThemeStatus = () => {
    return document.documentElement.classList.contains('dark') ||
      document.documentElement.getAttribute('data-coreui-theme') === 'dark'
  }

  const [isDarkMode, setIsDarkMode] = useState(getThemeStatus())

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDarkMode(getThemeStatus())
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-coreui-theme', 'class'], // ตรวจทั้ง attribute และ class
    })

    return () => observer.disconnect()
  }, [])

  const maintenanceThreshold = 100000
  const progressExample = [
    {
      title: t('สาขาคาลเท็กซ์ เจริญกรุง'),
      nozzle: 'Nozzle1',
      dispenser: 'Dispenser1',
      volume: 40000,
    },
    {
      title: t('สาขาคาลเท็กซ์ เจริญกรุง'),
      nozzle: 'Nozzle2',
      dispenser: 'Dispenser1',
      volume: 40150,
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      nozzle: 'Nozzle1',
      dispenser: 'Dispenser1',
      volume: 40000,
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      nozzle: 'Nozzle2',
      dispenser: 'Dispenser1',
      volume: 20000,
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      nozzle: 'Nozzle1',
      dispenser: 'Dispenser2',
      volume: 60000,
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      nozzle: 'Nozzle2',
      dispenser: 'Dispenser2',
      volume: 80000,
    },
    {
      title: t('สาขาเชลล์ สีลม'),
      nozzle: 'Nozzle1',
      dispenser: 'Dispenser1',
      volume: 40000,
    },
    {
      title: t('สาขาเชลล์ สีลม'),
      nozzle: 'Nozzle2',
      dispenser: 'Dispenser1',
      volume: 20000,
    },
    {
      title: t('สาขาบางจาก เพลินจิต'),
      nozzle: 'Nozzle1',
      dispenser: 'Dispenser1',
      volume: 60000,
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      nozzle: 'Nozzle1',
      dispenser: 'Dispenser1',
      volume: 80000,
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      nozzle: 'Nozzle2',
      dispenser: 'Dispenser1',
      volume: 40000,
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      nozzle: 'Nozzle1',
      dispenser: 'Dispenser2',
      volume: 20000,
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      nozzle: 'Nozzle2',
      dispenser: 'Dispenser2',
      volume: 60000,
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      nozzle: 'Nozzle3',
      dispenser: 'Dispenser2',
      volume: 80000,
    },
  ].map(item => {
    const percent = (item.volume / maintenanceThreshold) * 100

    let color = 'info'
    if (percent >= 80) {
      color = 'danger'
    } else if (percent >= 60) {
      color = 'warning'
    } else if (percent >= 40) {
      color = 'success'
    }

    return {
      ...item,
      percent,
      color
    }
  })

  const filteredProgress = progressExample.filter(
    item => selectedBranch === 'ทุกสาขา' || item.title === selectedBranch
  )
  const maintenanceWarning = filteredProgress.filter(item => item.percent >= 80).length
  const numberOfNozzle = filteredProgress.length

  const dailyDieselVolumes = [985, 772, 1155, 431, 624, 335, 883];
  const dailyGasolineVolumes = [750, 480, 1020, 560, 910, 320, 670];
  const dailyFuelOilVolumes = [820, 390, 1100, 650, 990, 410, 730];
  const totalDiesel = dailyDieselVolumes.reduce((sum, val) => sum + val, 0); // ผลรวมทั้งหมด
  const totalGasoline = dailyGasolineVolumes.reduce((sum, val) => sum + val, 0); // ผลรวมทั้งหมด
  const totalFuelOil = dailyFuelOilVolumes.reduce((sum, val) => sum + val, 0); // ผลรวมทั้งหมด
  const last7Days = totalDiesel + totalGasoline + totalFuelOil

  const progressGroupExample1 = [
    { title: t('Monday'), valueDiesel: `${dailyDieselVolumes[0].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[0].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[0].toLocaleString()} L` },
    { title: 'Tuesday', valueDiesel: `${dailyDieselVolumes[1].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[1].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[1].toLocaleString()} L` },
    { title: 'Wednesday', valueDiesel: `${dailyDieselVolumes[2].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[2].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[2].toLocaleString()} L` },
    { title: 'Thursday', valueDiesel: `${dailyDieselVolumes[3].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[3].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[3].toLocaleString()} L` },
    { title: t('Friday'), valueDiesel: `${dailyDieselVolumes[4].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[4].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[4].toLocaleString()} L` },
    { title: 'Saturday', valueDiesel: `${dailyDieselVolumes[5].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[5].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[5].toLocaleString()} L` },
    { title: 'Sunday', valueDiesel: `${dailyDieselVolumes[6].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[6].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[6].toLocaleString()} L` },
  ].map((item, index) => ({
    ...item,
    percentDiesel: parseInt((dailyDieselVolumes[index] / last7Days) * 100),
    percentGasoline: parseInt((dailyGasolineVolumes[index] / last7Days) * 100),
    percentFuelOil: parseInt((dailyFuelOilVolumes[index] / last7Days) * 100),
  }));

  /*const progressGroupExample2 = [
    { title: t('male'), icon: cilUser, value: 53 },
    { title: t('female'), icon: cilUserFemale, value: 43 },
  ]
*/
  const allTruck = 120;
  const useTruck = 82;
  const monthlyVolumes = [12, 24, 6, 32, 41, 33, 32, 8, 14, 24, 16, 27];
  const progressGroupExample3 = [
    { title: t('January'), value: `${monthlyVolumes[0].toLocaleString()}` },
    { title: 'February', value: `${monthlyVolumes[1].toLocaleString()}` },
    { title: 'March', value: `${monthlyVolumes[2].toLocaleString()}` },
    { title: 'April', value: `${monthlyVolumes[3].toLocaleString()}` },
    { title: t('May'), value: `${monthlyVolumes[4].toLocaleString()}` },
    { title: 'June', value: `${monthlyVolumes[5].toLocaleString()}` },
    { title: 'July', value: `${monthlyVolumes[6].toLocaleString()}` },
    { title: 'August', value: `${monthlyVolumes[7].toLocaleString()}` },
    { title: t('September'), value: `${monthlyVolumes[8].toLocaleString()}` },
    { title: 'October', value: `${monthlyVolumes[9].toLocaleString()}` },
    { title: 'November', value: `${monthlyVolumes[10].toLocaleString()}` },
    { title: 'December', value: `${monthlyVolumes[11].toLocaleString()}` },
  ].map((item, index) => ({
    ...item,
    percent: parseInt((monthlyVolumes[index] / allTruck) * 100),
  }));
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
  const generatePieChartConfig = (rawData, isDarkMode, sortedColors, mode = 'VOLUME') =>
    useMemo(() => {
      const sorted = [...rawData]
        .map((item) => ({
          ...item,
          value: mode === 'AMOUNT' ? item.amount : item.value,
        }))
        .sort((a, b) => b.value - a.value)

      const colored = sorted.map((item, index) => ({
        ...item,
        color: sortedColors[index % sortedColors.length], // ป้องกันเกิน
      }))

      const data = {
        labels: colored.map((item) => item.label),
        datasets: [
          {
            data: colored.map((item) => item.value),
            backgroundColor: colored.map((item) => item.color),
            borderColor: isDarkMode ? '#2b3035' : '#fff',
            borderWidth: 1,
          },
        ],
      }

      const options = {
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: isDarkMode ? '#fff' : '#333',
            },
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const value = context.raw || 0
                const unit = mode === 'AMOUNT' ? '฿' : 'L'
                return `${value.toLocaleString()} ${unit}`
              }
            }
          },
          datalabels: {
            color: '#000',
          },
        },
      }

      return { data, options }
    }, [rawData, isDarkMode, mode])

  const sortedTruckColors = [
    '#9966FF', '#4a6dc8', '#36A2EB', '#4BC0C0', '#27AE60',
  ]

  const sortedEmployeeColors = [
    '#FFCE56', '#FFA07A', '#F08080', '#FF6384', '#CC66CC'
  ]

  const chartTruckData = [
    { label: '65อด4879', value: 546000, amount: 2730000 },
    { label: 'ดก6713', value: 110000, amount: 550000 },
    { label: 'นส3548', value: 95000, amount: 475000 },
    { label: '91ผป6547', value: 400000, amount: 2000000 },
    { label: '54หก4784', value: 295000, amount: 1475000 },
  ]

  const chartEmployeeData = [
    { label: 'นางนภา วัฒนา', value: 450000, amount: 2250000 },
    { label: 'นายศักดิ์ชัย มั่นคง', value: 120000, amount: 600000 },
    { label: 'นางสาวอรุณี แสงเพชร', value: 380000, amount: 1900000 },
    { label: 'นายสมชาย ใจดี', value: 70000, amount: 350000 },
    { label: 'นายประเสริฐ ศรีสุข', value: 250000, amount: 1250000 },
  ]
  // เตรียม rawData รูปแบบ label-value
  const truckRawChartData = chartTruckData
  const employeeRawChartData = chartEmployeeData

  // ใช้ฟังก์ชัน reusable ที่สร้างไว้
  const truckPieConfig = generatePieChartConfig(truckRawChartData, isDarkMode, sortedTruckColors, currentView)
  const employeePieConfig = generatePieChartConfig(employeeRawChartData, isDarkMode, sortedEmployeeColors, currentView)


  // 1. เตรียมข้อมูล volume ล่วงหน้า

  const rawTruckData = [
    { name: '54หก4784', type: 'รถกระบะ', volume: 21500, amount: 430000 },
    { name: 'กด4832', type: 'รถบรรทุก10ล้อ', volume: 9460, amount: 182000 },
    { name: 'นส3548', type: 'รถบรรทุก8ล้อ', volume: 31820, amount: 636400 },
    { name: '65อด4879', type: 'รถยนต์4ล้อ', volume: 43000, amount: 860000 },
    { name: '91ผป6547', type: 'รถบรรทุก10ล้อ', volume: 9460, amount: 189200, },
    { name: 'ดก6713', type: 'รถกระบะ', volume: 18490, amount: 369800 },
    { name: '95หก5413', type: 'รถบรรทุก8ล้อ', volume: 16770, amount: 335400 },
    { name: '72รก7315', type: 'รถยนต์4ล้อ', volume: 23220, amount: 464400 },
    { name: 'ฟห7413', type: 'รถบรรทุก10ล้อ', volume: 26660, amount: 533200 },
    { name: 'ปป4628', type: 'รถกระบะ', volume: 24000, amount: 480000 },
  ]

  const rawEmployeeData = [
    { name: 'นายสมชาย ใจดี', department: 'ลานตู้', volume: 21500, amount: 430000 },
    { name: 'นางสาวอรุณี แสงเพชร', department: 'ขนส่ง', volume: 9460, amount: 180000 },
    { name: 'นายศักดิ์ชัย มั่นคง', department: 'โลจิสติกส์', volume: 31820, amount: 630000 },
    { name: 'นางนภา วัฒนา', department: 'ซ่อมบำรุง', volume: 43000, amount: 860000 },
    { name: 'นายประเสริฐ ศรีสุข', department: 'ความปลอดภัย', volume: 9460, amount: 180000 },
    { name: 'นางสาวรัตนาภรณ์ พงศ์ไพบูลย์', department: 'คลังสินค้า', volume: 18490, amount: 370000 },
    { name: 'นายวีรยุทธ สุขสบาย', department: 'ลานตู้', volume: 16770, amount: 330000 },
    { name: 'นางพรรณิภา เลิศล้ำ', department: 'ซ่อมบำรุง', volume: 23220, amount: 464400 },
    { name: 'นายเฉลิมพล รุ่งเรือง', department: 'ความปลอดภัย', volume: 26660, amount: 530000 },
    { name: 'นางสาวปรียาพร เจริญยิ่ง', department: 'โลจิสติกส์', volume: 24080, amount: 480000 },
  ]
  // 2. หาค่า maxVolume
  const maxTruckVolume = Math.max(...rawTruckData.map((item) => item.volume))
  const maxEmployeeVolume = Math.max(...rawEmployeeData.map((item) => item.volume))

  function getColorByPercent(percent) {
    if (percent >= 80) return 'danger';
    if (percent >= 60) return 'warning';
    if (percent >= 40) return 'success';
    return 'info';
  }

  // 3. สร้าง tableTruckExample โดยคำนวณ % จาก volume
  const tableTruckExample = rawTruckData.map(item => {
    const percent = parseInt((item.volume / maxTruckVolume) * 100)
    return {
      truck: {
        name: item.name,
        type: item.type,
        new: true,
        registered: t('date', {
          date: new Date(2023, 0, 10),
          formatParams: { date: { year: 'numeric', month: 'short', day: 'numeric' } },
        }),
      },
      usage: {
        value: percent,
        volume: item.volume,
        color: getColorByPercent(percent),
      },
      amount: { value: item.amount },
    }
  })


  const handleTruckSort = (field) => {
    if (truckSortBy === field) {
      setTruckSortDirection(truckSortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setTruckSortBy(field)
      setTruckSortDirection('desc')
    }
  }

  const sortedTruckData = [...tableTruckExample].sort((a, b) => {
    const aVal = truckSortBy === 'usage' ? a.usage.value : a.amount.value
    const bVal = truckSortBy === 'usage' ? b.usage.value : b.amount.value
    return truckSortDirection === 'asc' ? aVal - bVal : bVal - aVal
  })

  // 4. สร้าง tableEmployeeExample โดยคำนวณ % จาก volume
  const tableEmployeeExample = rawEmployeeData.map(item => {
    const percent = parseInt((item.volume / maxEmployeeVolume) * 100)
    return {
      employee: {
        name: item.name,
        department: item.department,
        new: true,
        registered: t('date', {
          date: new Date(2023, 0, 10),
          formatParams: { date: { year: 'numeric', month: 'short', day: 'numeric' } },
        }),
      },
      usage: {
        value: percent,
        volume: item.volume,
        color: getColorByPercent(percent),
      },
      amount: { value: item.amount },
    }
  })

  const handleEmployeeSort = (field) => {
    if (employeeSortBy === field) {
      setEmployeeSortDirection(employeeSortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setEmployeeSortBy(field)
      setEmployeeSortDirection('desc')
    }
  }

  const sortedEmployeeData = [...tableEmployeeExample].sort((a, b) => {
    const aVal = employeeSortBy === 'usage' ? a.usage.value : a.amount.value
    const bVal = employeeSortBy === 'usage' ? b.usage.value : b.amount.value
    return employeeSortDirection === 'asc' ? aVal - bVal : bVal - aVal
  })



  // แปลงวันที่ทั้งหมดเป็น Date object เอาไว้ใช้ตอนทำ Dynamic
  /*
  const dates = fuelData.map(item => new Date(item.date))

  const minDate = new Date(Math.min(...dates))
  const maxDate = new Date(Math.max(...dates))
  */
  return (
    <CContainer lg>
      <WidgetsDropdown className="mb-4" />

      <CCard className="mb-4">
        <CCardBody>
          <CRow>
            <CCol sm={12}>
              <div className='w-100 d-flex justify-content-between align-items-center'>
                <h4 id="traffic" className="card-title mb-0">
                  {t('Fuel Consumption ')}<span className="small">{t('(L)')}</span>
                </h4>
                {/*
              <CFormSelect
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="me-3"
                style={{ width: '225px' }} // ปรับความกว้างตามต้องการ
              >
                {branchList.map((branchName) => (
                  <option key={branchName} value={branchName}>
                    {branchName}
                  </option>
                ))}
              </CFormSelect>
              */}
              </div>
              <div className="small text-body-secondary">
                {' '}
                {t('date', {
                  //date: minDate, เอาไว้ใช้ตอนทำ Dynamic
                  date: new Date(2024, 0, 1),
                  formatParams: {
                    date: {
                      month: 'long', year: 'numeric'
                    },
                  },
                })}
                {' '}-{' '}
                {t('date', {
                  //date: maxDate, เอาไว้ใช้ตอนทำ Dynamic
                  date: new Date(2024, 11, 1),
                  formatParams: {
                    date: {
                      month: 'long', year: 'numeric',
                    },
                  },
                })}
              </div>
            </CCol>
          </CRow>
          <MainChart />
        </CCardBody>
      </CCard>

      <WidgetsBrand className="mb-4" withCharts />

      <CRow>
        <CCol>
          <CCard className="mb-4">
            <CCardHeader>{t('Estimate Fuel & Truck Use Info')}</CCardHeader>
            <CCardBody>
              <CRow>
                <CCol xs={12} md={6} xl={6}>
                  <CRow>
                    <CCol xs={6}>

                      <div className="border-start border-start-4 border-start-primary py-1 px-3">
                        <CTooltip
                          content={
                            <>
                              <div><strong>Diesel : </strong>{totalDiesel.toLocaleString()} L</div>
                              <div><strong>Gasoline : </strong>{totalGasoline.toLocaleString()} L</div>
                              <div><strong>Fuel Oil : </strong>{totalFuelOil.toLocaleString()} L</div>
                            </>
                          }
                          placement="top"
                        >
                          <div>
                            <div className="text-body-secondary text-truncate small">
                              {t('Last 7 Days')}
                            </div>
                            <div className="fs-5 fw-semibold">{(last7Days).toLocaleString()} L</div>
                          </div>
                        </CTooltip>
                      </div>

                    </CCol>
                    <CCol xs={6}>

                      <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
                        <CTooltip
                          content={
                            <>
                              <div><strong>Diesel : </strong>{(totalDiesel * 4).toLocaleString()} L</div>
                              <div><strong>Gasoline : </strong>{(totalGasoline * 4).toLocaleString()} L</div>
                              <div><strong>Fuel Oil : </strong>{(totalFuelOil * 4).toLocaleString()} L</div>
                            </>
                          }
                          placement="top"
                        >
                          <div>
                            <div className="text-body-secondary text-truncate small">
                              {t('Est. Monthly')}
                            </div>
                            <div className="fs-5 fw-semibold">{(last7Days * 4).toLocaleString()} L</div>
                          </div>
                        </CTooltip>
                      </div>

                    </CCol>
                  </CRow>
                  <hr className="mt-0" />
                  {/* Legend คำอธิบายสี */}

                  {progressGroupExample1.map((item, index) => (
                    <div className="progress-group" key={index}>
                      <div className="progress-group-header d-flex justify-content-between align-items-center">
                        <span>{item.title}</span>

                        <div className="d-flex gap-1 ms-auto">
                          <span className="d-inline-block border-start border-start-4 border-start-info px-1 text-nowrap" style={{ minWidth: '100px' }}>
                            <strong>{item.valueDiesel}</strong> <span className="text-body-secondary small">({item.percentDiesel}%)</span>
                          </span>
                          <span className="d-inline-block border-start border-start-4 border-start-danger px-1 text-nowrap" style={{ minWidth: '100px' }}>
                            <strong>{item.valueGasoline}</strong> <span className="text-body-secondary small">({item.percentGasoline}%)</span>
                          </span>
                          <span className="d-inline-block border-start border-start-4 border-start-success px-1 text-nowrap" style={{ minWidth: '100px' }}>
                            <strong>{item.valueFuelOil}</strong> <span className="text-body-secondary small">({item.percentFuelOil}%)</span>
                          </span>
                        </div>
                      </div>

                      <div className="progress-group-bars">
                        <CProgress thin>
                          <CProgressBar value={item.percentDiesel} color="info-gradient" />
                          <CProgressBar value={item.percentGasoline} color="danger-gradient" />
                          <CProgressBar value={item.percentFuelOil} color="success-gradient" />
                        </CProgress>
                      </div>
                    </div>
                  ))}

                  <div className="d-flex gap-3 mb-2">
                    <span className="d-flex align-items-center gap-1">
                      <span style={{
                        width: '12px',
                        height: '12px',
                        background: '#39f',
                        borderRadius: '50%'
                      }}></span> Diesel
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <span style={{
                        width: '12px',
                        height: '12px',
                        background: '#dc3545',
                        borderRadius: '50%'
                      }}></span> Gasoline
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <span style={{
                        width: '12px',
                        height: '12px',
                        background: '#198754',
                        borderRadius: '50%'
                      }}></span> Fuel Oil
                    </span>
                  </div>

                </CCol>
                <CCol xs={12} md={6} xl={6}>
                  <CRow>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-warning py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Use Trucks (Yearly)')}
                        </div>
                        <div className="fs-5 fw-semibold">{(useTruck).toLocaleString()} <span className="text-body-secondary" style={{ fontSize: '15px' }}>({parseInt(useTruck / allTruck * 100)}%)</span></div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-success py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('All Trucks')}
                        </div>
                        <div className="fs-5 fw-semibold">{allTruck}</div>
                      </div>
                    </CCol>
                  </CRow>

                  <hr className="mt-0" />

                  {progressGroupExample3.map((item, index) => (
                    <div className="progress-group" key={index}>
                      <div className="progress-group-header">
                        {/*<CIcon className="me-2" icon={item.icon} size="lg" />*/}
                        <span>{item.title}</span>
                        <span className="ms-auto fw-semibold">
                          {item.value}{' '}
                          <span className="text-body-secondary small">({item.percent}%)</span>
                        </span>
                      </div>
                      <div className="progress-group-bars">
                        <CProgress thin color="warning-gradient" value={item.percent} />
                      </div>
                    </div>
                  ))}
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          <CCard className="mb-4">
            <CCardHeader>{t('Nozzle Totalizer')}</CCardHeader>
            <CCardBody>
              <CRow>
                <CCol xs={12} md={6} xl={6}>
                  <CRow>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-primary py-1 px-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Branch')}
                        </div>
                        <div className="fs-5 fw-semibold">{selectedBranch}</div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Number of Nozzles:')}
                        </div>
                        <div className="fs-5 fw-semibold">{numberOfNozzle}</div>
                      </div>
                    </CCol>
                  </CRow>
                  <hr className="mt-0" />
                </CCol>

                <CCol xs={12} md={6} xl={6}>
                  <CRow>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Maintenance Threshold')}
                        </div>
                        <div className="fs-5 fw-semibold">
                          {maintenanceThreshold.toLocaleString()} L
                        </div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Maintenance Warning (80%)')}
                        </div>
                        <div className="fs-5 fw-semibold">{maintenanceWarning}</div>
                      </div>
                    </CCol>
                  </CRow>
                  <hr className="mt-0" />
                </CCol>
              </CRow>

              {/* ย้ายส่วนนี้ออกมาให้กินพื้นที่เต็มแถว */}
              <CRow
                xs={{ cols: 1, gutter: 4 }}
                sm={{ cols: 2 }}
                lg={{ cols: 4 }}
                xl={{ cols: 5 }}
                className="mb-2 text-center"
              >
                {progressExample
                  .filter(item => selectedBranch === 'ทุกสาขา' || item.title === selectedBranch)
                  .map((item, index, items) => (
                    <CCol
                      className={classNames({
                        'd-none d-xl-block': index + 1 === items.length,
                      })}
                      key={index}
                    >
                      <div className="text-body-secondary">{item.title}</div>
                      <div className="fw-semibold text-truncate">
                        {item.nozzle} ({item.dispenser})
                      </div>

                      <div className="text-truncate">
                        {item.volume.toLocaleString()} L ({item.percent.toFixed(1)}%)
                      </div>
                      <CProgress
                        thin
                        className="mt-2"
                        color={`${item.color}-gradient`}
                        value={Math.min(item.percent, 100)}
                      />
                    </CCol>
                  ))}
              </CRow>
            </CCardBody>
          </CCard>

          <CCard className="mb-4">
            <CCardHeader>{t('Truck & Employee Fueling')}</CCardHeader>
            <CCardBody>
              <CRow className="mb-4 align-items-center">
                <CCol xs="12" className="d-flex justify-content-between align-items-center mb-3">
                  {/* Toggle Buttons + Branch Dropdown */}
                  <div className="d-flex align-items-center gap-2">
                    <CButton
                      color={currentView === 'VOLUME' ? 'warning' : 'secondary'}
                      onClick={() => setCurrentView('VOLUME')}
                      style={{ color: 'white', fontWeight: '550', fontSize: '18px' }}
                      fontWeight="800px"
                    >
                      VOLUME
                    </CButton>
                    <CButton
                      color={currentView === 'AMOUNT' ? 'warning' : 'secondary'}
                      onClick={() => setCurrentView('AMOUNT')}
                      style={{ color: 'white', fontWeight: '550', fontSize: '18px' }}
                    >
                      AMOUNT
                    </CButton>
                  </div>
                </CCol>
              </CRow>
              <CRow className="mt-4 justify-content-between">
                <CCol style={{ width: '43%' }} className="text-center">
                  <div style={{ position: 'relative', height: '420px', width: '100%' }}>
                    <CChartPie
                      data={truckPieConfig.data}
                      options={truckPieConfig.options}
                      style={{ height: '100%', width: '100%' }}
                    />
                    <div style={{
                      position: 'absolute',
                      bottom: -35,
                      left: '41%',
                      transform: 'translateX(-50%)',
                      fontWeight: 600,
                      marginBottom: '0px',
                    }}>
                      {currentView === 'AMOUNT' ? 'Top 5 Trucks by Amount (฿)' : 'Top 5 Trucks by Volume (L)'}
                    </div>
                  </div>
                </CCol>

                <CCol style={{ width: '43%' }} className="text-start">
                  <div style={{ position: 'relative', height: '420px', width: '100%' }}>
                    <CChartPie
                      data={employeePieConfig.data}
                      options={employeePieConfig.options}
                      style={{ height: '100%', width: '100%' }}
                    />
                    <div style={{
                      position: 'absolute',
                      bottom: -35,
                      left: '37%',
                      transform: 'translateX(-50%)',
                      fontWeight: 600,
                      marginBottom: '0px',
                    }}>
                      {currentView === 'AMOUNT' ? 'Top 5 Employees by Amount (฿)' : 'Top 5 Employees by Volume (L)'}
                    </div>
                  </div>
                </CCol>
              </CRow>

              <br />
              <CRow className="mt-4">
                <CCol md={6}>
                  <CTable align="middle" className="mb-0 border" hover responsive>
                    <CTableHead className="text-nowrap">
                      <CTableRow>
                        <CTableHeaderCell className="bg-body-tertiary text-center" style={{ fontSize: '15px' }}>No.</CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary" style={{ fontSize: '15px' }}>{t('Truck')}</CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary text-center" style={{ fontSize: '15px' }}>{t('Type')}</CTableHeaderCell>

                        <CTableHeaderCell
                          className="bg-body-tertiary cursor-pointer"
                          style={{ fontSize: '15px' }}
                          onClick={() => handleTruckSort('usage')}
                        >
                          {t('Fuel Consumption')}
                          {truckSortBy === 'usage' && (
                            <CIcon
                              icon={truckSortDirection === 'asc' ? cilArrowTop : cilArrowBottom}
                              size="sm"
                              className="ms-1"
                              style={{ cursor: 'pointer', verticalAlign: 'middle' }}
                            />
                          )}
                        </CTableHeaderCell>

                        <CTableHeaderCell
                          className="bg-body-tertiary text-center cursor-pointer"
                          style={{ fontSize: '15px' }}
                          onClick={() => handleTruckSort('amount')}
                        >
                          Amount <span style={{ fontWeight: '550', fontSize: '14px' }}>(฿)</span>
                          {truckSortBy === 'amount' && (
                            <CIcon
                              icon={truckSortDirection === 'asc' ? cilArrowTop : cilArrowBottom}
                              size="sm"
                              className="ms-1"
                              style={{ cursor: 'pointer', verticalAlign: 'middle' }}
                            />
                          )}
                        </CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>

                    <CTableBody>
                      {sortedTruckData.map((item, index) => (
                        <CTableRow key={index} style={{ fontSize: '15px' }}>
                          <CTableDataCell className="text-center fw-semibold">{index + 1}.</CTableDataCell>
                          <CTableDataCell><div>{item.truck.name}</div></CTableDataCell>
                          <CTableDataCell><div>{item.truck.type}</div></CTableDataCell>
                          <CTableDataCell>
                            <div className="d-flex justify-content-between align-items-baseline text-nowrap">
                              <div className="fw-semibold">{item.usage.value}%</div>
                              <div className="text-body-secondary small ms-3">{item.usage.volume.toLocaleString()} L</div>
                            </div>
                            <CProgress thin color={`${item.usage.color}-gradient`} value={item.usage.value} />
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div>{item.amount.value.toLocaleString()}</div>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>

                </CCol>

                <CCol md={6}>
                  <CTable align="middle" className="mb-0 border" hover responsive>
                    <CTableHead className="text-nowrap">
                      <CTableRow>
                        <CTableHeaderCell className="bg-body-tertiary text-center" style={{ fontSize: '15px' }}>No.</CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary" style={{ fontSize: '15px' }}>{t('Employee')}</CTableHeaderCell>
                        <CTableHeaderCell className="bg-body-tertiary text-center" style={{ fontSize: '15px' }}>{t('Department')}</CTableHeaderCell>

                        <CTableHeaderCell
                          className="bg-body-tertiary cursor-pointer"
                          style={{ fontSize: '15px' }}
                          onClick={() => handleEmployeeSort('usage')}
                        >
                          {t('Fuel Consumption')}
                          {employeeSortBy === 'usage' && (
                            <CIcon
                              icon={employeeSortDirection === 'asc' ? cilArrowTop : cilArrowBottom}
                              size="sm"
                              className="ms-1"
                              style={{ cursor: 'pointer', verticalAlign: 'middle' }}
                            />
                          )}
                        </CTableHeaderCell>

                        <CTableHeaderCell
                          className="bg-body-tertiary text-center cursor-pointer"
                          style={{ fontSize: '15px' }}
                          onClick={() => handleEmployeeSort('amount')}
                        >
                          Amount <span style={{ fontWeight: '550', fontSize: '14px' }}>(฿)</span>
                          {employeeSortBy === 'amount' && (
                            <CIcon
                              icon={employeeSortDirection === 'asc' ? cilArrowTop : cilArrowBottom}
                              size="sm"
                              className="ms-1"
                              style={{ cursor: 'pointer', verticalAlign: 'middle' }}
                            />
                          )}
                        </CTableHeaderCell>
                      </CTableRow>
                    </CTableHead>

                    <CTableBody>
                      {sortedEmployeeData.map((item, index) => (
                        <CTableRow key={index} style={{ fontSize: '15px' }}>
                          <CTableDataCell className="text-center fw-semibold">{index + 1}.</CTableDataCell>
                          <CTableDataCell><div>{item.employee.name}</div></CTableDataCell>
                          <CTableDataCell><div>{item.employee.department}</div></CTableDataCell>
                          <CTableDataCell>
                            <div className="d-flex justify-content-between align-items-baseline text-nowrap">
                              <div className="fw-semibold">{item.usage.value}%</div>
                              <div className="text-body-secondary small ms-3">{item.usage.volume.toLocaleString()} L</div>
                            </div>
                            <CProgress thin color={`${item.usage.color}-gradient`} value={item.usage.value} />
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div>{item.amount.value.toLocaleString()}</div>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>
                </CCol>
              </CRow>

            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  )
}

export default Dashboard