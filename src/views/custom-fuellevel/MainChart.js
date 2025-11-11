// import React, { useEffect, useRef, useState } from 'react'
// import { useTranslation } from 'react-i18next'
// import { CChartLine } from '@coreui/react-chartjs'
// import { getStyle } from '@coreui/utils'

// const MainChart = ({ startDate, endDate, granularity, trigger, tankMax, data = [] }) => {
//   const { t } = useTranslation()
//   const chartRef = useRef(null)
//   const [chartData, setChartData] = useState({ labels: [], datasets: [] })

//   useEffect(() => {
//     // โค้ดเดิมที่เช็คว่าข้อมูลว่าง
//     if (data.length === 0) {
//       setChartData({ labels: [], datasets: [] });
//       return;
//     }

//     //  โค้ดใหม่: สร้างชุดข้อมูลสำหรับกราฟตามช่วงเวลาทั้งหมด
//     const allDates = [];
//     const labels = []
//     const oilData = [];
//     const waterData = [];

//     const start = new Date(startDate);
//     const end = new Date(endDate);

//     const roundSecondsToNearest10 = (date) => {
//       const d = new Date(date)
//       const sec = d.getSeconds()
//       const rounded = Math.floor(sec / 10) * 10 // ปัดลงหลักสิบ
//       d.setSeconds(rounded, 0)
//       return d
//     }

//     const formatDateTime = (date) => {
//       const day = String(date.getDate()).padStart(2, '0')
//       const hours = String(date.getHours()).padStart(2, '0')
//       const minutes = String(date.getMinutes()).padStart(2, '0')
//       const seconds = String(date.getSeconds()).padStart(2, '0')
//       return `${day}/${hours}:${minutes}:${seconds}`
//     }

//     // ✅ สร้าง Map โดยปัดวินาทีก่อนเก็บ
//     const dataMap = new Map(
//       data.map(item => {
//         const roundedTime = roundSecondsToNearest10(item.Time)
//         return [roundedTime.toISOString(), item]
//       })
//     )

//     while (start <= end) {
//       let label = ''
//       // const dateString = start.toISOString();
//       // const item = dataMap.get(dateString);
//       const roundedStart = roundSecondsToNearest10(start)
//       const dateString = roundedStart.toISOString()
//       const item = dataMap.get(dateString)


//       if (item) {
//         oilData.push(item.OilL);
//         waterData.push(item.WaterL);
//       } else {
//         // ถ้าไม่มีข้อมูลในวันนี้ ให้ใส่ค่า 0
//         oilData.push(0);
//         waterData.push(0);
//       }

//       switch (granularity) {
//         case 'minute-1':
//           label = roundedStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
//           start.setMinutes(start.getMinutes() + 1)
//           break
//         case 'minute-5':
//           label = formatDateTime(roundedStart)
//           start.setMinutes(start.getMinutes() + 15)
//           break
//         case 'hour':
//           label = formatDateTime(roundedStart)
//           start.setHours(start.getHours() + 3)
//           break
//         case 'day':
//           label = roundedStart.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
//           start.setDate(start.getDate() + 1)
//           break
//         case 'day-7':
//           label = roundedStart.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
//           start.setDate(start.getDate() + 7)
//           break
//         case 'month':
//           label = roundedStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
//           start.setMonth(start.getMonth() + 1)
//           break
//         default:
//           label = roundedStart.toLocaleDateString()
//           start.setDate(start.getDate() + 1)
//       }

//       labels.push(label)
//     }

//     setChartData({
//       labels: labels,
//       datasets: [
//         {
//           label: 'ระดับน้ำมัน (L)',
//           backgroundColor: getStyle('--cui-info'),
//           borderColor: getStyle('--cui-info'),
//           pointHoverBackgroundColor: getStyle('--cui-info'),
//           borderWidth: 2,
//           data: oilData,
//         },
//         {
//           label: 'ระดับน้ำ (L)',
//           backgroundColor: getStyle('--cui-success'),
//           borderColor: getStyle('--cui-success'),
//           pointHoverBackgroundColor: getStyle('--cui-success'),
//           borderWidth: 2,
//           data: waterData,
//         },
//       ],
//     });

//     // console.log({ trigger, data, startDate, endDate, granularity });

//   }, [trigger]); //  เพิ่ม startDate และ endDate เป็น dependency

//   useEffect(() => {
//     document.documentElement.addEventListener('ColorSchemeChange', () => {
//       if (chartRef.current) {
//         setTimeout(() => {
//           chartRef.current.options.scales.x.grid.borderColor = getStyle('--cui-border-color-translucent')
//           chartRef.current.options.scales.x.grid.color = getStyle('--cui-border-color-translucent')
//           chartRef.current.options.scales.x.ticks.color = getStyle('--cui-body-color')
//           chartRef.current.options.scales.y.grid.borderColor = getStyle('--cui-border-color-translucent')
//           chartRef.current.options.scales.y.grid.color = getStyle('--cui-border-color-translucent')
//           chartRef.current.options.scales.y.ticks.color = getStyle('--cui-body-color')
//           chartRef.current.update()
//         })
//       }
//     })
//   }, [])

//   return (
//     <CChartLine
//       ref={chartRef}
//       style={{ height: '300px', marginTop: '40px' }}
//       data={chartData}
//       options={{
//         maintainAspectRatio: false,
//         plugins: {
//           legend: {
//             display: true,
//             labels: {
//               color: getStyle('--cui-body-color'),
//             },
//           },
//         },
//         scales: {
//           x: {
//             grid: {
//               color: getStyle('--cui-border-color-translucent'),
//               drawOnChartArea: false,
//             },
//             ticks: {
//               color: getStyle('--cui-body-color'),
//               autoSkip: true,
//               maxRotation: 45,
//               minRotation: 0,
//             },
//           },
//           y: {
//             beginAtZero: true,
//             min: 0,
//             max: tankMax,
//             ticks: {
//               color: getStyle('--cui-body-color'),
//               stepSize: tankMax / 5,
//               callback: (value) => value.toLocaleString(),
//             },
//             grid: {
//               color: getStyle('--cui-border-color-translucent'),
//             },
//           },
//         },
//         elements: {
//           line: {
//             tension: 0.4,
//           },
//           point: {
//             radius: 0,
//             hitRadius: 10,
//             hoverRadius: 4,
//             hoverBorderWidth: 3,
//           },
//         },
//       }}
//     />
//   )
// }

// export default MainChart

import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CChartLine } from '@coreui/react-chartjs'
import { getStyle } from '@coreui/utils'

const MainChart = ({ startDate, endDate, granularity, trigger, tankMax, data = [] }) => {
  const { t } = useTranslation()
  const chartRef = useRef(null)
  const [chartData, setChartData] = useState({ labels: [], datasets: [] })


  useEffect(() => {
    // โค้ดเดิมที่เช็คว่าข้อมูลว่าง
    if (data.length === 0) {
      setChartData({ labels: [], datasets: [] });
      return;
    }

    //  โค้ดใหม่: สร้างชุดข้อมูลสำหรับกราฟตามช่วงเวลาทั้งหมด

    const labels = []
    const oilData = [];
    const waterData = [];

    const start = new Date(startDate);
    const end = new Date(endDate);

    const roundSecondsToNearest10 = (date) => {
      const d = new Date(date)
      const sec = d.getSeconds()
      const rounded = Math.floor(sec / 10) * 10 // ปัดลงหลักสิบ
      d.setSeconds(rounded, 0)
      return d
    }

    const formatDateTime = (date) => {
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${day}/${hours}:${minutes}:${seconds}`
    }

    //  สร้าง Map โดยปัดวินาทีก่อนเก็บ
    const dataMap = new Map(
      data.map(item => {
        const roundedTime = roundSecondsToNearest10(item.Time)
        return [roundedTime.toISOString(), item]
      })
    )

    // เพิ่มตัวแปรจำค่าล่าสุดก่อนหน้าไว้เติมช่วงที่หาย
    let lastOil = null
    let lastWater = null


    while (start <= end) {
      const roundedStart = roundSecondsToNearest10(start)
      const dateString = roundedStart.toISOString()
      const item = dataMap.get(dateString)
      let label = ''


      if (item) {
        oilData.push(item.OilL);
        waterData.push(item.WaterL);
        lastOil = item.OilL
        lastWater = item.WaterL
      } else {
        // ไม่มีข้อมูล → เติมค่าล่าสุดแทน
        if (lastOil !== null) {
          oilData.push(lastOil)
          waterData.push(lastWater)
        } else {
          // ถ้ายังไม่เคยมีค่าเลย (ช่วงแรกสุด)
          oilData.push(0)
          waterData.push(0)
        }
      }

      switch (granularity) {
        case 'minute-1':
          label = roundedStart.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
          start.setMinutes(start.getMinutes() + 1)
          break
        case 'minute-5':
          label = formatDateTime(roundedStart)
          start.setMinutes(start.getMinutes() + 15)
          // start.setMinutes(start.getMinutes() + 5)
          break
        case 'hour':
          label = formatDateTime(roundedStart)
          start.setHours(start.getHours() + 3)
          break
        case 'day':
          label = roundedStart.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
          start.setDate(start.getDate() + 1)
          break
        case 'day-7':
          label = roundedStart.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
          start.setDate(start.getDate() + 7)
          break
        case 'month':
          label = roundedStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
          start.setMonth(start.getMonth() + 1)
          break
        default:
          label = roundedStart.toLocaleDateString()
          start.setDate(start.getDate() + 1)
      }

      labels.push(label)
    }

    setChartData({
      labels: labels,
      datasets: [
        {
          label: 'ระดับน้ำมัน (L)',
          backgroundColor: getStyle('--cui-info'),
          borderColor: getStyle('--cui-info'),
          pointHoverBackgroundColor: getStyle('--cui-info'),
          borderWidth: 2,
          data: oilData,
        },
        {
          label: 'ระดับน้ำ (L)',
          backgroundColor: getStyle('--cui-success'),
          borderColor: getStyle('--cui-success'),
          pointHoverBackgroundColor: getStyle('--cui-success'),
          borderWidth: 2,
          data: waterData,
        },
      ],
    });

    // console.log({ trigger, data, startDate, endDate, granularity });

  }, [trigger]); //  เพิ่ม startDate และ endDate เป็น dependency

  useEffect(() => {
    document.documentElement.addEventListener('ColorSchemeChange', () => {
      if (chartRef.current) {
        setTimeout(() => {
          chartRef.current.options.scales.x.grid.borderColor = getStyle('--cui-border-color-translucent')
          chartRef.current.options.scales.x.grid.color = getStyle('--cui-border-color-translucent')
          chartRef.current.options.scales.x.ticks.color = getStyle('--cui-body-color')
          chartRef.current.options.scales.y.grid.borderColor = getStyle('--cui-border-color-translucent')
          chartRef.current.options.scales.y.grid.color = getStyle('--cui-border-color-translucent')
          chartRef.current.options.scales.y.ticks.color = getStyle('--cui-body-color')
          chartRef.current.update()
        })
      }
    })
  }, [])

  return (
    <CChartLine
      ref={chartRef}
      style={{ height: '300px', marginTop: '40px' }}
      data={chartData}
      options={{
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            labels: {
              color: getStyle('--cui-body-color'),
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: getStyle('--cui-border-color-translucent'),
              drawOnChartArea: false,
            },
            ticks: {
              color: getStyle('--cui-body-color'),
              autoSkip: true,
              maxRotation: 45,
              minRotation: 0,
            },
          },
          y: {
            beginAtZero: true,
            min: 0,
            max: tankMax,
            ticks: {
              color: getStyle('--cui-body-color'),
              stepSize: tankMax / 5,
              callback: (value) => value.toLocaleString(),
            },
            grid: {
              color: getStyle('--cui-border-color-translucent'),
            },
          },
        },
        elements: {
          line: {
            tension: 0.4,
          },
          point: {
            radius: 0,
            hitRadius: 10,
            hoverRadius: 4,
            hoverBorderWidth: 3,
          },
        },
      }}
    />
  )
}

export default MainChart
