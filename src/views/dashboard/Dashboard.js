import React, { useState, useEffect, useMemo } from 'react'
import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

import {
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
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import {
  cilCloudDownload,
} from '@coreui/icons'

import { CChartPie } from '@coreui/react-chartjs'

import WidgetsBrand from '../widgets/WidgetsBrand'
import WidgetsDropdown from '../widgets/WidgetsDropdown'
import MainChart from './MainChart'
import ChartDataLabels from 'chartjs-plugin-datalabels';

const Dashboard = () => {
  const { t } = useTranslation()
  const [selectedBranch, setSelectedBranch] = useState('ทุกสาขา')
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

  const progressExample = [
    {
      title: t('สาขาคาลเท็กซ์ เจริญกรุง'),
      value: 'Nozzle1 40,000',
      percent: 40,
      color: 'success',
    },
    {
      title: t('สาขาคาลเท็กซ์ เจริญกรุง'),
      value: 'Nozzle2 41,500',
      percent: 40.15,
      color: 'success',
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      value: 'Nozzle1 40,000',
      //value: t('usersCounter', { counter: '29.703' }),
      percent: 40,
      color: 'success',
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      value: 'Nozzle1 20,000',
      percent: 20, 
      color: 'info',
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      value: 'Nozzle2 60,000',
      percent: 60,
      color: 'warning',
    },
    {
      title: t('สาขาเอสโซ่ พระราม9'),
      value: 'Nozzle3 80,000',
      percent: 80,
      color: 'danger',
    },
        {
      title: t('สาขาเชลล์ สีลม'),
      value: 'Nozzle1 40,000',
      percent: 40,
      color: 'success',
    },
    {
      title: t('สาขาเชลล์ สีลม'),
      value: 'Nozzle2 20,000',
      percent: 20,
      color: 'info',
    },
    {
      title: t('สาขาบางจาก เพลินจิต'),
      value: 'Nozzle1 60,000',
      percent: 60,
      color: 'warning',
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      value: 'Nozzle1 80,000',
      percent: 80,
      color: 'danger',
    },
        {
      title: t('สาขาปตท.สุขุมวิท'),
      value: 'Nozzle2 40,000',
      percent: 40,
      color: 'success',
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      value: 'Nozzle3 20,000',
      percent: 20,
      color: 'info',
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      value: 'Nozzle4 60,000',
      percent: 60,
      color: 'warning',
    },
    {
      title: t('สาขาปตท.สุขุมวิท'),
      value: 'Nozzle5 80,000',
      percent: 80,
      color: 'danger',
    },
  ]
  const last7Days = 5185 ;
  const progressGroupExample1 = [
    { title: t('Monday'), /*icon: cibGoogle,*/ percent: parseInt(parseInt(985)/last7Days*100), value: '985 L' },
    { title: 'Tuesday', /*icon: cibFacebook,*/ percent: parseInt(parseInt(772)/last7Days*100), value: '772 L' },
    { title: 'Wednesday', /*icon: cibTwitter,*/ percent: parseInt(parseInt(1155)/last7Days*100), value: '1155 L' },
    { title: 'Thursday', /*icon: cibLinkedin,*/ percent: parseInt(parseInt(431)/last7Days*100), value: '431 L' },
    { title: t('Fridayy'), /*icon: cibGoogle,*/ percent: parseInt(parseInt(624)/last7Days*100), value: '624 L' },
    { title: 'Saturday', /*icon: cibFacebook,*/ percent: parseInt(parseInt(335)/last7Days*100), value: '335 L' },
    { title: 'Sunday', /*icon: cibTwitter,*/ percent: parseInt(parseInt(883)/last7Days*100), value: '883 L' },
  ]

  /*const progressGroupExample2 = [
    { title: t('male'), icon: cilUser, value: 53 },
    { title: t('female'), icon: cilUserFemale, value: 43 },
  ]
*/
  const allTruck = 120 ;
  const progressGroupExample3 = [
    { title: t('January'), /*icon: cibGoogle,*/ percent: parseInt(parseInt(12)/allTruck*100), value: '12' },
    { title: 'February', /*icon: cibFacebook,*/ percent: parseInt(parseInt(24)/allTruck*100), value: '24' },
    { title: 'March', /*icon: cibTwitter,*/ percent: parseInt(parseInt(6)/allTruck*100), value: '6' },
    { title: 'April', /*icon: cibLinkedin,*/ percent: parseInt(parseInt(32)/allTruck*100), value: '32' },
    { title: t('May'), /*icon: cibGoogle,*/ percent: parseInt(parseInt(41)/allTruck*100), value: '41' },
    { title: 'June', /*icon: cibFacebook,*/ percent: parseInt(parseInt(33)/allTruck*100), value: '33' },
    { title: 'July', /*icon: cibTwitter,*/ percent: parseInt(parseInt(32)/allTruck*100), value: '32' },
    { title: 'August', /*icon: cibLinkedin,*/ percent: parseInt(parseInt(8)/allTruck*100), value: '8' },
    { title: t('September'), /*icon: cibGoogle,*/ percent: parseInt(parseInt(14)/allTruck*100), value: '14' },
    { title: 'October', /*icon: cibFacebook,*/ percent: parseInt(parseInt(24)/allTruck*100), value: '24' },
    { title: 'November', /*icon: cibTwitter,*/ percent: parseInt(parseInt(16)/allTruck*100), value: '16' },
    { title: 'December', /*icon: cibLinkedin,*/ percent: parseInt(parseInt(27)/allTruck*100), value: '27' },
  ]

    const branchList = [
    "ทุกสาขา",
    "สาขาปตท.สุขุมวิท",
    "สาขาบางจาก เพลินจิต",
    "สาขาเชลล์ สีลม",
    "สาขาเอสโซ่ พระราม9",
    "สาขาคาลเท็กซ์ เจริญกรุง",
  ]

    branchList.sort((a, b) => a.localeCompare(b, ['th', 'en'], { sensitivity: 'base' })); // เรียงลำดับตามตัวอักษร

const generatePieChartConfig = (rawData, isDarkMode, sortedColors) =>
  useMemo(() => {
    const sorted = [...rawData].sort((a, b) => b.value - a.value)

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
        datalabels: {
          color:'#000',
        },
      },
    }

    return { data, options }
  }, [rawData, isDarkMode])

  const sortedColors = [
  '#FFCE56', '#FFA07A', '#F08080', '#FF6384',
  '#CC66CC', '#9966FF', '#36A2EB', '#4BC0C0',
  '#20B2AA', '#27AE60',
]

  const chartTruckData = [
    { label: '65อด4879', value: 450 },
    { label: 'ดก6713', value: 120 },
    { label: 'นส3548', value: 380 },
    { label: '91ผป6547', value: 70 },
    { label: '54หก4784', value: 250 },
    { label: 'กด4832', value: 180 },
    { label: '65อด4879', value: 310 },
    { label: '91ผป6547', value: 90 },
    { label: 'ดก6713', value: 420 },
    { label: 'นส3548', value: 200 },
  ]

    const chartEmployeeData = [
    { label: 'นางนภา วัฒนา', value: 450 },
    { label: 'นายศักดิ์ชัย มั่นคง', value: 120 },
    { label: 'นางสาวอรุณี แสงเพชร', value: 380 },
    { label: 'นายสมชาย ใจดี', value: 70 },
    { label: 'นายประเสริฐ ศรีสุข', value: 250 },
  ]
// เตรียม rawData รูปแบบ label-value
const truckRawChartData = chartTruckData
const employeeRawChartData = chartEmployeeData

// ใช้ฟังก์ชัน reusable ที่สร้างไว้
const truckPieConfig = generatePieChartConfig(truckRawChartData, isDarkMode, sortedColors)
const employeePieConfig = generatePieChartConfig(employeeRawChartData, isDarkMode, sortedColors)


 // 1. เตรียมข้อมูล volume ล่วงหน้า
const rawTruckData = [
  { name: '54หก4784', type: 'รถกระบะ', volume: 21500, rate: '36.2', color: 'info' },
  { name: 'กด4832', type: 'รถบรรทุก10ล้อ', volume: 9460, rate: '33.5', color: 'success' },
  { name: 'นส3548', type: 'รถบรรทุก8ล้อ', volume: 31820, rate: '29.2', color: 'warning' },
  { name: '65อด4879', type: 'รถยนต์4ล้อ', volume: 43000, rate: '31.1', color: 'danger' },
  { name: '91ผป6547', type: 'รถบรรทุก10ล้อ', volume: 9460, rate: '35.6', color: 'success' },
  { name: 'ดก6713', type: 'รถกระบะ', volume: 18490, rate: '32.4', color: 'info' },
  { name: '95หก5413', type: 'รถบรรทุก8ล้อ', volume: 16770, rate: '29.2', color: 'success' },
  { name: '72รก7315', type: 'รถยนต์4ล้อ', volume: 23220, rate: '31.1', color: 'primary' },
  { name: 'ฟห7413', type: 'รถบรรทุก10ล้อ', volume: 26660, rate: '35.6', color: 'warning' },
  { name: 'ปป4628', type: 'รถกระบะ', volume: 24000, rate: '32.4', color: 'primary' },
]

const rawEmployeeData = [
  { name: 'นายสมชาย ใจดี', department: 'ลานตู้', volume: 21500, usage: 50, time: 30, color: 'info' },
  { name: 'นางสาวอรุณี แสงเพชร', department: 'ขนส่ง', volume: 9460, usage: 22, time: 28, color: 'success' },
  { name: 'นายศักดิ์ชัย มั่นคง', department: 'โลจิสติกส์', volume: 31820, usage: 74, time: 25, color: 'warning' },
  { name: 'นางนภา วัฒนา', department: 'ซ่อมบำรุง', volume: 43000, usage: 100, time: 26, color: 'danger' },
  { name: 'นายประเสริฐ ศรีสุข', department: 'ความปลอดภัย', volume: 9460, usage: 22, time: 27, color: 'success' },
  { name: 'นางสาวรัตนาภรณ์ พงศ์ไพบูลย์', department: 'คลังสินค้า', volume: 18490, usage: 43, time: 33, color: 'info' },
  { name: 'นายวีรยุทธ สุขสบาย', department: 'ลานตู้', volume: 16770, usage: 39, time: 24, color: 'success' },
  { name: 'นางพรรณิภา เลิศล้ำ', department: 'ซ่อมบำรุง', volume: 23220, usage: 54, time: 21, color: 'primary' },
  { name: 'นายเฉลิมพล รุ่งเรือง', department: 'ความปลอดภัย', volume: 26660, usage: 62, time: 19, color: 'warning' },
  { name: 'นางสาวปรียาพร เจริญยิ่ง', department: 'โลจิสติกส์', volume: 24080, usage: 56, time: 40, color: 'primary' },
]
// 2. หาค่า maxVolume
const maxTruckVolume = Math.max(...rawTruckData.map((item)=> item.volume))
const maxEmployeeVolume = Math.max(...rawEmployeeData.map((item)=> item.volume))

// 3. สร้าง tableTruckExample โดยคำนวณ % จาก volume
const tableTruckExample = rawTruckData.map((item) => ({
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
    value: parseInt((item.volume / maxTruckVolume) * 100),
    volume: item.volume,
    color: item.color,
  },
  rate: { value: item.rate },
}))

// 4. สร้าง tableEmployeeExample โดยคำนวณ % จาก volume
const tableEmployeeExample = rawEmployeeData.map((item) => ({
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
    value: parseInt((item.volume / maxEmployeeVolume) * 100),
    volume: item.volume,
    color: item.color,
  },
  time: { value: item.time },
}))
 
  return (
    <>
      <WidgetsDropdown className="mb-4" />

      <CCard className="mb-4">
        <CCardBody>
          <CRow>
            <CCol sm={12}>
              <div className='w-100 d-flex justify-content-between align-items-center'>
              <h4 id="traffic" className="card-title mb-0">
                {t('Fuel Consumption ')}<span className="small">{t('(L)')}</span>
              </h4>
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
              </div>
              <div className="small text-body-secondary">
                {' '}
                {t('date', {
                  date: new Date(2024, 0, 1),
                  formatParams: {
                    date: {
                      month: 'long',
                    },
                  },
                })}{' '}
                -{' '}
                {t('date', {
                  date: new Date(2024, 11, 1),
                  formatParams: {
                    date: {
                      year: 'numeric',
                      month: 'long',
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
                      <div className="border-start border-start-4 border-start-info py-1 px-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Last 7 Days')}
                        </div>
                        <div className="fs-5 fw-semibold">5,185 L</div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-danger py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Est. Monthly')}
                        </div>
                        <div className="fs-5 fw-semibold">20,740 L</div>
                      </div>
                    </CCol>
                  </CRow>
                  <hr className="mt-0" />
                  {progressGroupExample1.map((item, index) => (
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
                        <CProgress thin color="info-gradient" value={item.percent} />
                      </div>
                    </div>
                  ))}
                </CCol>
                <CCol xs={12} md={6} xl={6}>
                  <CRow>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-warning py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('Use Trucks (Yearly)')}
                        </div>
                        <div className="fs-5 fw-semibold">82 <span className="text-body-secondary" style={{fontSize: '15px'}}>({parseInt(82/120*100)}%)</span></div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-success py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('All Trucks')}
                        </div>
                        <div className="fs-5 fw-semibold">120</div>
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
              <div className="fs-5 fw-semibold">ทุกสาขา</div>
            </div>
          </CCol>
          <CCol xs={6}>
            <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
              <div className="text-body-secondary text-truncate small">
                {t('Number of Nozzles:')}
              </div>
              <div className="fs-5 fw-semibold">14</div>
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
                100,000 L
              </div>
            </div>
          </CCol>
          <CCol xs={6}>
            <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
              <div className="text-body-secondary text-truncate small">
                {t('Maintenance Warning (80%)')}
              </div>
              <div className="fs-5 fw-semibold">3</div>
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
      {progressExample.map((item, index, items) => (
        <CCol
          className={classNames({
            'd-none d-xl-block': index + 1 === items.length,
          })}
          key={index}
        >
          <div className="text-body-secondary">{item.title}</div>
          <div className="fw-semibold text-truncate">
            {item.value} ({item.percent}%)
          </div>
          <CProgress
            thin
            className="mt-2"
            color={`${item.color}-gradient`}
            value={item.percent}
          />
        </CCol>
      ))}
    </CRow>
  </CCardBody>
</CCard>



          <CCard className="mb-4">
            <CCardHeader>{t('Truck & Employee Fueling')}</CCardHeader>
            <CCardBody>
              <CRow className="mt-4 justify-content-between">
                <CCol style={{ width: '43%' }} className="text-start">
                  <CChartPie
                    data={truckPieConfig.data}
                    options={truckPieConfig.options}
                    plugins={[ChartDataLabels]}
                    style={{ height: '430px', width: '100%' }}
                  />
                </CCol>

                <CCol style={{ width: '43%' }} className="text-start">
                  <CChartPie
                    data={employeePieConfig.data}
                    options={employeePieConfig.options}
                    plugins={[ChartDataLabels]}
                    style={{ height: '430px', width: '100%' }}
                  />
                </CCol>
              </CRow>

              <br />
              <CRow className="mt-4">
              <CCol md={6}>
              <CTable align="middle" className="mb-0 border" hover responsive>
                <CTableHead className="text-nowrap">
                  <CTableRow>
                    <CTableHeaderCell className="bg-body-tertiary text-center">No.</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">{t('Truck')}</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary text-center">{t('Type')}</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">{t('Fuel Consumption')}</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary text-center">
                      Rate <span style={{ fontWeight: '550' }}>(฿/L)</span>
                    </CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {tableTruckExample
                    .slice()
                    .sort((a, b) => b.usage.value - a.usage.value)
                    .map((item, index) => (
                      <CTableRow key={index}>
                        <CTableDataCell className="text-center fw-semibold">{index + 1}.</CTableDataCell>
                        <CTableDataCell>
                          <div>{item.truck.name}</div>
                        </CTableDataCell>
                        <CTableDataCell>
                          <div>{item.truck.type}</div>
                        </CTableDataCell>
                        <CTableDataCell>
                          <div className="d-flex justify-content-between align-items-baseline text-nowrap">
                            <div className="fw-semibold">{item.usage.value}%</div>
                            <div className="text-body-secondary small ms-3">{item.usage.volume} L</div>
                          </div>
                          <CProgress
                            thin
                            color={`${item.usage.color}-gradient`}
                            value={item.usage.value}
                          />
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div>{item.rate.value}</div>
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
                    <CTableHeaderCell className="bg-body-tertiary text-center">No.</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">{t('Employee')}</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary text-center">{t('Department')}</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary">{t('Fuel Consumption')}</CTableHeaderCell>
                    <CTableHeaderCell className="bg-body-tertiary text-center">
                      Use Time
                    </CTableHeaderCell>
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {tableEmployeeExample
                    .slice()
                    .sort((a, b) => b.usage.value - a.usage.value)
                    .map((item, index) => (
                      <CTableRow key={index}>
                        <CTableDataCell className="text-center fw-semibold">{index + 1}.</CTableDataCell>
                        <CTableDataCell>
                          <div>{item.employee.name}</div>
                        </CTableDataCell>
                        <CTableDataCell>
                          <div>{item.employee.department}</div>
                        </CTableDataCell>
                        <CTableDataCell>
                          <div className="d-flex justify-content-between align-items-baseline text-nowrap">
                            <div className="fw-semibold">{item.usage.value}%</div>
                            <div className="text-body-secondary small ms-3">{item.usage.volume} L</div>
                          </div>
                          <CProgress
                            thin
                            color={`${item.usage.color}-gradient`}
                            value={item.usage.value}
                          />
                        </CTableDataCell>
                        <CTableDataCell className="text-center">
                          <div>{item.time.value}</div>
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
    </>
  )
}

export default Dashboard