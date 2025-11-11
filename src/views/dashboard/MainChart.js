import React, { useEffect, useRef, useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import axiosInstance from '../../utils/axiosInstance'
import { CChartLine } from '@coreui/react-chartjs'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import { getStyle } from '@coreui/utils'


const MainChart = ({ selectedBranch, dailyFuelVolumes = {}, monthlyAvgFuelVolumes = {}, fuelData = [] }) => {
  const chartRef = useRef(null)
  const [chartData, setChartData] = useState({ labels: [], datasets: [] })
  const [yAxisMax, setYAxisMax] = useState(300000)
  const [yAxisStep, setYAxisStep] = useState(50000)
  const [monthToThis, setMonthToThis] = useState([])
  const [monthlyFuelData, setMonthlyFuelData] = useState({})


  const predefinedColors = ['#28a745', '#0d6efd', '#fd7e14']
  const randomColor = () => '#' + Math.floor(Math.random() * 16777215).toString(16)

  const parseDate = (str) => {
    if (!str) return null
    let normalized = str.replace(' ', 'T').replace(/\.\d+$/, '')
    const d = new Date(normalized)
    return isNaN(d) ? null : d
  }

  // useEffect(() => {
  //   const fetchFuelData = async () => {
  //     try {
  //       const token = localStorage.getItem("auth_token")?.replace(/"/g, '')
  //       const now = new Date()
  //       const currentYear = now.getFullYear()
  //       const currentMonth = now.getMonth() // 0-11

  //       // --- สร้าง array เดือนตั้งแต่ Jan - เดือนปัจจุบัน ---
  //       const months = []
  //       for (let m = 0; m <= currentMonth; m++) {
  //         const d = new Date(currentYear, m, 1)
  //         months.push(d.toLocaleString('en-US', { month: 'short', year: 'numeric' }))
  //       }
  //       setMonthToThis(months) // ใช้สำหรับ label chart หรือ table

  //       // --- Fetch Fuel Data ---
  //       const params = { InJobStatus: 'C,M', limit: 100000 }
  //       if (selectedBranch !== 'ALL') params.Branch_Code = selectedBranch

  //       const fuelResponse = await axiosInstance.get('/api/JobFueling/page', {
  //         params,
  //         headers: { Authorization: `Bearer ${token}` },
  //         withCredentials: true,
  //       })

  //       const fuelData = fuelResponse.data?.data || []

  //       const filteredFuel = selectedBranch !== 'ALL'
  //         ? fuelData.filter(item => item.Branch_Code === selectedBranch)
  //         : fuelData

  //       // --- หาน้ำมันประเภทต่าง ๆ ---
  //       const fuelTypes = [...new Set(filteredFuel.map(f => f.FuelGrade_Name || 'External_Branch'))]

  //       // --- สรุป Volume ต่อเดือน สำหรับแต่ละน้ำมัน ---
  //       const monthlyFuel = {}

  //       fuelTypes.forEach(type => {
  //         monthlyFuel[type] = Array(currentMonth + 1).fill(0) // Jan → เดือนปัจจุบัน

  //         filteredFuel
  //           .filter(f => (f.FuelGrade_Name || 'External_Branch') === type)
  //           .forEach(f => {
  //             const d = new Date(f.StatusNew_Time)
  //             if (d.getFullYear() === currentYear && d.getMonth() <= currentMonth) {
  //               monthlyFuel[type][d.getMonth()] += Number(f.Volume || 0)
  //             }
  //           })
  //       })

  //       setMonthlyFuelData(monthlyFuel)

  //       const allVolumes = Object.values(monthlyFuel).flat()  // เอาทุก array ของน้ำมันมารวม
  //       const maxVolume = Math.max(...allVolumes)
  //       let niceMax = Math.ceil(maxVolume * 1.1)

  //       // ทำให้เป็นเลขสวย (เช่น ปัดขึ้นเป็น 10,000 / 5,000 / 1000 ตาม magnitude)
  //       const magnitude = Math.pow(10, Math.floor(Math.log10(niceMax)))
  //       niceMax = Math.ceil(niceMax / magnitude) * magnitude

  //       const stepSize = niceMax / 5

  //       setYAxisMax(niceMax)
  //       setYAxisStep(stepSize)

  //     } catch (err) {
  //       console.error('Error fetching fuel data:', err)
  //     }
  //   }

  //   fetchFuelData()
  // }, [selectedBranch])

  // useEffect(() => {
  //   const fuelTypes = Object.keys(monthlyAvgFuelVolumes)
  //   if (fuelTypes.length === 0) {
  //     setChartData({ labels: [], datasets: [] })
  //     return
  //   }

  //   // --- เลือก granularity ---
  //   const monthsAvailable = Object.keys(monthlyAvgFuelVolumes)
  //     .map(m => parseInt(m.split('-')[1], 10))
  //     .sort((a, b) => a - b)

  //   let granularity = 'month'
  //   if (monthsAvailable.length === 1) granularity = 'day'
  //   else if (monthsAvailable.length < 3) granularity = '7day'

  //   // --- สร้าง labels ---
  //   let labels = []
  //   if (granularity === 'month') {
  //     const maxMonth = Math.max(...monthsAvailable, now.getMonth() + 1)
  //     labels = Array.from({ length: maxMonth }, (_, i) => {
  //       const date = new Date(now.getFullYear(), i, 1)
  //       return date.toLocaleString('en-US', { month: 'short' })
  //     })
  //   } else if (granularity === '7day') {
  //     const firstFuelType = fuelTypes[0]
  //     const totalDays = dailyFuelVolumes[firstFuelType]?.length || 0
  //     const weekCount = Math.ceil(totalDays / 7)

  //     labels = Array.from({ length: weekCount }, (_, i) => {
  //       const startIndex = i * 7
  //       const endIndex = Math.min(startIndex + 6, totalDays - 1)
  //       const startDate = new Date()
  //       startDate.setDate(startDate.getDate() - (totalDays - 1 - startIndex))
  //       const endDate = new Date()
  //       endDate.setDate(endDate.getDate() - (totalDays - 1 - endIndex))
  //       const formatDate = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  //       return `${formatDate(startDate)} - ${formatDate(endDate)}`
  //     })
  //   } else if (granularity === 'day') {
  //     const month = monthsAvailable[0]
  //     const firstFuelType = fuelTypes[0]
  //     const daysInMonth = dailyFuelVolumes[firstFuelType]?.length || new Date(now.getFullYear(), month, 0).getDate()
  //     labels = Array.from({ length: daysInMonth }, (_, i) => {
  //       const d = new Date(now.getFullYear(), month - 1, i + 1)
  //       return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  //     })
  //   }

  //   // --- สร้าง datasets ---
  //   // --- สร้าง datasets ---
  //   const datasets = fuelTypes.map((fuelType, index) => {
  //     // ใช้ predefinedColors สำหรับ 3 ตัวแรก, ถ้าเกิน 3 ให้ random
  //     const color = index < predefinedColors.length ? predefinedColors[index] : randomColor();

  //     const data = labels.map((_, i) => {
  //       if (granularity === 'month') {
  //         const key = `${now.getFullYear()}-${String(i + 1).padStart(2, '0')}`;
  //         return monthlyAvgFuelVolumes[fuelType]?.[key] || 0;
  //       } else if (granularity === '7day') {
  //         const weekData = dailyFuelVolumes[fuelType]?.slice(i * 7, i * 7 + 7) || [];
  //         return weekData.reduce((a, b) => a + b, 0);
  //       } else if (granularity === 'day') {
  //         return dailyFuelVolumes[fuelType]?.[i] || 0;
  //       }
  //       return 0;
  //     });

  //     return {
  //       label: fuelType,
  //       data,
  //       borderColor: color,
  //       backgroundColor: color,
  //       fill: false,
  //       tension: 0.4,
  //       pointRadius: 0,
  //       pointHoverRadius: 4,
  //     };
  //   });

  //   setChartData({ labels, datasets })
  // }, [dailyFuelVolumes, monthlyAvgFuelVolumes])

  // // --- auto scale Y ---
  // useEffect(() => {
  //   const allValues = chartData.datasets.flatMap(ds => ds.data)
  //   const maxY = allValues.length ? Math.ceil(Math.max(...allValues) * 1.1) : 50000
  //   const step = Math.ceil(maxY / 5)
  //   setYAxisMax(maxY)
  //   setYAxisStep(step)
  // }, [chartData])

  // // --- รองรับ theme dark/light ---
  // useEffect(() => {
  //   const handleThemeChange = () => {
  //     if (!chartRef.current) return
  //     setTimeout(() => chartRef.current.update(), 100)
  //   }
  //   document.documentElement.addEventListener('ColorSchemeChange', handleThemeChange)
  //   return () => document.documentElement.removeEventListener('ColorSchemeChange', handleThemeChange)
  // }, [])

  useEffect(() => {
    if (!fuelData || fuelData.length === 0) return

    const now = new Date()
    const currentYear = now.getFullYear()
    const currentMonth = now.getMonth()

    // --- เดือน Jan → เดือนปัจจุบัน ---
    const months = []
    for (let m = 0; m <= currentMonth; m++) {
      const d = new Date(currentYear, m, 1)
      months.push(d.toLocaleString('en-US', { month: 'short', year: 'numeric' }))
    }
    setMonthToThis(months)

    // --- กรองข้อมูลตามสาขา ---
    const filteredFuel = selectedBranch !== 'ALL'
      ? fuelData.filter(item => item.Branch_Code === selectedBranch)
      : fuelData

    // --- หาน้ำมันประเภทต่าง ๆ ---
    const fuelTypes = [...new Set(filteredFuel.map(f => f.FuelGrade_Name || 'External_Branch'))]

    // --- สรุป Volume ต่อเดือน สำหรับแต่ละน้ำมัน ---
    const monthlyFuel = {}
    fuelTypes.forEach(type => {
      monthlyFuel[type] = Array(currentMonth + 1).fill(0)
      filteredFuel
        .filter(f => (f.FuelGrade_Name || 'External_Branch') === type)
        .forEach(f => {
          const d = parseDate(f.StatusNew_Time)
          if (d && d.getFullYear() === currentYear && d.getMonth() <= currentMonth) {
            monthlyFuel[type][d.getMonth()] += Number(f.Volume || 0)
          }
        })
    })

    setMonthlyFuelData(monthlyFuel)

    const allVolumes = Object.values(monthlyFuel).flat()
    const maxVolume = Math.max(...allVolumes, 0)
    let niceMax = Math.ceil(maxVolume * 1.1)
    const magnitude = Math.pow(10, Math.floor(Math.log10(niceMax || 1)))
    niceMax = Math.ceil(niceMax / magnitude) * magnitude
    const stepSize = niceMax / 5

    setYAxisMax(niceMax)
    setYAxisStep(stepSize)
  }, [selectedBranch, fuelData])

  return (
    <CChartLine
      ref={chartRef}
      style={{ height: '300px', marginTop: '40px' }}
      data={{
        labels: monthToThis,
        datasets: monthlyFuelData
          ? Object.keys(monthlyFuelData).map((fuelType, index) => ({
            label: fuelType,
            backgroundColor: 'transparent',
            borderColor: predefinedColors[index % predefinedColors.length] || randomColor(),
            pointBackgroundColor: predefinedColors[index % predefinedColors.length] || randomColor(),
            data: monthlyFuelData[fuelType],
          }))
          : [],
      }}
      options={{
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, labels: { color: getStyle('--cui-body-color'), usePointStyle: true, pointStyle: 'rect', } },
        },
        scales: {
          x: {
            grid: { color: getStyle('--cui-border-color-translucent'), drawOnChartArea: false },
            ticks: { color: getStyle('--cui-body-color'), maxRotation: 45, minRotation: 0, autoSkip: true },
          },
          y: {
            beginAtZero: true,
            max: yAxisMax,
            ticks: { color: getStyle('--cui-body-color'), stepSize: yAxisStep, callback: v => v.toLocaleString() },
            grid: { color: getStyle('--cui-border-color-translucent') },
          },
        },
        elements: { line: { tension: 0.4 }, point: { radius: 0, hitRadius: 10, hoverRadius: 4, hoverBorderWidth: 3 } },
      }}
    />
  )
}

export default MainChart

//   useEffect(() => {
//     document.documentElement.addEventListener('ColorSchemeChange', () => {
//       if (chartRef.current) {
//         setTimeout(() => {
//           chartRef.current.options.scales.x.grid.borderColor = getStyle(
//             '--cui-border-color-translucent',
//           )
//           chartRef.current.options.scales.x.grid.color = getStyle('--cui-border-color-translucent')
//           chartRef.current.options.scales.x.ticks.color = getStyle('--cui-body-color')
//           chartRef.current.options.scales.y.grid.borderColor = getStyle(
//             '--cui-border-color-translucent',
//           )
//           chartRef.current.options.scales.y.grid.color = getStyle('--cui-border-color-translucent')
//           chartRef.current.options.scales.y.ticks.color = getStyle('--cui-body-color')
//           chartRef.current.update()
//         })
//       }
//     })
//   }, [chartRef])

//   const random = () => Math.round(Math.random() * 100)

//   return (
//     <>
//       <CChartLine
//         ref={chartRef}
//         style={{ height: '300px', marginTop: '40px' }}
//         data={{
//           labels: [
//             t('january'),
//             t('february'),
//             t('march'),
//             t('april'),
//             t('may'),
//             t('june'),
//             t('july'),
//             t('august'),
//             t('september'),
//             t('october'),
//             t('november'),
//             t('december'),
//           ],
//           datasets: [
//             {
//               label: 'My First dataset',
//               backgroundColor: `rgba(${getStyle('--cui-info-rgb')}, .1)`,
//               borderColor: getStyle('--cui-info'),
//               pointHoverBackgroundColor: getStyle('--cui-info'),
//               borderWidth: 2,
//               data: [
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//               ],
//               fill: true,
//             },
//             {
//               label: 'My Second dataset',
//               backgroundColor: 'transparent',
//               borderColor: getStyle('--cui-success'),
//               pointHoverBackgroundColor: getStyle('--cui-success'),
//               borderWidth: 2,
//               data: [
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//                 random(50, 200),
//               ],
//             },
//             {
//               label: 'My Third dataset',
//               backgroundColor: 'transparent',
//               borderColor: getStyle('--cui-danger'),
//               pointHoverBackgroundColor: getStyle('--cui-danger'),
//               borderWidth: 1,
//               borderDash: [8, 5],
//               data: [65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65, 65],
//             },
//           ],
//         }}
//         options={{
//           maintainAspectRatio: false,
//           plugins: {
//             legend: {
//               display: false,
//             },
//           },
//           scales: {
//             x: {
//               grid: {
//                 color: getStyle('--cui-border-color-translucent'),
//                 drawOnChartArea: false,
//               },
//               ticks: {
//                 color: getStyle('--cui-body-color'),
//               },
//             },
//             y: {
//               beginAtZero: true,
//               border: {
//                 color: getStyle('--cui-border-color-translucent'),
//               },
//               grid: {
//                 color: getStyle('--cui-border-color-translucent'),
//               },
//               max: 250,
//               ticks: {
//                 color: getStyle('--cui-body-color'),
//                 maxTicksLimit: 5,
//                 stepSize: Math.ceil(250 / 5),
//               },
//             },
//           },
//           elements: {
//             line: {
//               tension: 0.4,
//             },
//             point: {
//               radius: 0,
//               hitRadius: 10,
//               hoverRadius: 4,
//               hoverBorderWidth: 3,
//             },
//           },
//         }}
//       />
//     </>
//   )
// }

// export default MainChart
