import React, { useEffect, useRef, useState } from 'react'
import axiosInstance from '../../utils/axiosInstance'
import { useTranslation } from 'react-i18next'
import PropTypes from 'prop-types'

import {
  CRow,
  CCol,
  CDropdown,
  CDropdownMenu,
  CDropdownItem,
  CDropdownToggle,
  CWidgetStatsA,
  CTooltip
} from '@coreui/react-pro'
import { getStyle } from '@coreui/utils'
import { CChartBar, CChartLine } from '@coreui/react-chartjs'
import CIcon from '@coreui/icons-react'
import { cilArrowBottom, cilArrowTop, cilOptions } from '@coreui/icons'

// const montlyDieselCost = 84120
// const montlyBensinCost = 45123
// const montlyFuelOilCost = 41320
// const montlyDieselPrice = 31.79
// const montlyBensinPrice = 34.52
// const montlyFuelOilPrice = 27.33
// const _12MonthDieselCost = [64120, 64120, 54484, 64712, 46884, 25456, 75462, 45578, 64213, 74561, 13457, 45784, 64245]
// const _12MonthBensinCost = [64140, 84120, 53484, 64412, 76884, 25453, 45122, 74412, 98754, 22123, 34751, 64123, 41231]
// const _12MonthFuelOilCost = [41520, 41210, 45132, 41321, 75412, 98742, 34621, 65423, 98452, 32134, 32154, 65132, 31453]
// const _12MonthDieselPrice = [34.22, 35.21, 39.22, 34.65, 34.12, 29.21, 35.55, 38.14, 37.59, 28.44, 34.64, 34.44]
// const _12MonthBensinPrice = [38.22, 31.21, 29.22, 34.22, 38.22, 29.21, 35.54, 37.25, 37.19, 27.44, 38.64, 34.44]
// const _12MonthFuelOilPrice = [34.15, 34.21, 38.22, 33.65, 37.12, 27.21, 31.55, 28.14, 37.24, 29.44, 38.64, 32.44]
// const total_12MonthDieselCost = _12MonthDieselCost.reduce((acc, num) => acc + num) / 12
// const total_12MonthBensinCost = _12MonthBensinCost.reduce((acc, num) => acc + num) / 12
// const total_12MonthFuelOilCost = _12MonthFuelOilCost.reduce((acc, num) => acc + num) / 12
// const total_12MonthDieselPrice = _12MonthDieselPrice.reduce((acc, num) => acc + num) / 12
// const total_12MonthBensinPrice = _12MonthBensinPrice.reduce((acc, num) => acc + num) / 12
// const total_12MonthFuelOilPrice = _12MonthFuelOilPrice.reduce((acc, num) => acc + num) / 12

const WidgetsDropdown = ({ selectedBranch, currentYear, className, fuelData = [] }) => {
  const { t } = useTranslation()
  const widgetChartRef1 = useRef(null)
  const widgetChartRef2 = useRef(null)

  const [monthlyFuelData, setMonthlyFuelData] = useState({})
  const [avg12MonthFuelData, setAvg12MonthFuelData] = useState({})
  const [dailyFuelCost, setDailyFuelCost] = useState([])
  const [dailyFuelPrice, setDailyFuelPrice] = useState([])
  const [last12Months, setLast12Months] = useState([])


  // useEffect(() => {
  //   const fetchFuelData = async () => {
  //     try {
  //       const token = localStorage.getItem("auth_token")?.replace(/"/g, '')
  //       const now = new Date()
  //       const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  //       const endOfCurrentMonth = now
  //       const months = []
  //       for (let i = 12; i >= 1; i--) {
  //         const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
  //         months.push(d.toLocaleString('en-US', { month: 'short', year: 'numeric' }))
  //       }
  //       setLast12Months(months)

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

  //       const fuelTypes = [...new Set(filteredFuel.map(f => f.FuelGrade_Name))]

  //       // --- Monthly Fuel Data (sum รายเดือนปัจจุบัน) ---
  //       const monthlyFuel = {}
  //       fuelTypes.forEach(type => {
  //         const items = filteredFuel.filter(f => f.FuelGrade_Name === type)
  //         const monthItems = items.filter(f => {
  //           const d = new Date(f.StatusNew_Time)
  //           return d >= startOfCurrentMonth && d <= endOfCurrentMonth
  //         })
  //         const totalAmount = monthItems.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
  //         const totalVolume = monthItems.reduce((sum, f) => sum + Number(f.Volume || 0), 0)
  //         const avgPrice = totalVolume
  //           ? monthItems.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) / totalVolume
  //           : 0

  //         monthlyFuel[type] = {
  //           totalAmount,
  //           avgPrice: parseFloat(avgPrice.toFixed(2)),
  //           totalVolume,
  //         }
  //       })

  //       setMonthlyFuelData(monthlyFuel)

  //       // --- Daily Fuel Cost (1 → วันนี้) ---
  //       const daysInMonth = Array.from({ length: now.getDate() }, (_, i) =>
  //         new Date(now.getFullYear(), now.getMonth(), i + 1)
  //       )

  //       const dailyPrices = []
  //       const dailyTotals = []

  //       // daysInMonth.forEach(d => {
  //       //   const dateStr = d.toISOString().split('T')[0]
  //       //   const items = filteredFuel.filter(f => {
  //       //     const date = new Date(f.StatusNew_Time)
  //       //     return (
  //       //       date >= startOfCurrentMonth &&
  //       //       date <= endOfCurrentMonth &&
  //       //       date.toISOString().split('T')[0] === dateStr
  //       //     )
  //       //   })

  //       //   // รวม Amount และ Volume ของวันนั้น
  //       //   const totalAmount = items.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
  //       //   const totalVolume = items.reduce((sum, f) => sum + Number(f.Volume || 0), 0)

  //       //   // Weighted Average Price
  //       //   const avgPrice = totalVolume
  //       //     ? items.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) / totalVolume
  //       //     : 0

  //       //   dailyTotals.push(totalAmount)
  //       //   dailyPrices.push(parseFloat(avgPrice.toFixed(2)))
  //       // })

  //       let lastValidPrice = 0 // เก็บราคาล่าสุดก่อนหน้า

  //       daysInMonth.forEach(d => {
  //         const dateStr = d.toISOString().split('T')[0]
  //         const items = filteredFuel.filter(f => {
  //           const date = new Date(f.StatusNew_Time)
  //           return (
  //             date >= startOfCurrentMonth &&
  //             date <= endOfCurrentMonth &&
  //             date.toISOString().split('T')[0] === dateStr
  //           )
  //         })

  //         const totalAmount = items.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
  //         const totalVolume = items.reduce((sum, f) => sum + Number(f.Volume || 0), 0)

  //         let avgPrice = 0
  //         if (totalVolume > 0) {
  //           avgPrice = items.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) / totalVolume
  //           lastValidPrice = avgPrice // บันทึกราคาล่าสุดที่ไม่เป็นศูนย์
  //         } else {
  //           avgPrice = lastValidPrice // ถ้าไม่มีข้อมูลให้ใช้ราคาก่อนหน้าแทน
  //         }

  //         dailyTotals.push(totalAmount)
  //         dailyPrices.push(parseFloat(avgPrice.toFixed(2)))
  //       })

  //       setDailyFuelCost(dailyTotals)
  //       setDailyFuelPrice(dailyPrices)
  //       console.log("dailyFuelPrice =", dailyPrices)

  //       // --- Average 12 Month Fuel Cost (ย้อนหลัง 12 เดือน ไม่รวมเดือนปัจจุบัน) ---
  //       const avg12Fuel = {}
  //       const monthlySums = {}
  //       const monthStart = new Date(now.getFullYear(), now.getMonth() - 12, 1)
  //       const monthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

  //       fuelTypes.forEach(type => {
  //         const items = filteredFuel.filter(f => f.FuelGrade_Name === type)
  //         const items12Months = items.filter(f => {
  //           const d = new Date(f.StatusNew_Time)
  //           return d >= monthStart && d <= monthEnd
  //         })

  //         // เตรียม array 12 ช่อง
  //         const monthlyAmount = Array(12).fill(0)
  //         const monthlyPrice = Array(12).fill(0)

  //         for (let i = 0; i < 12; i++) {
  //           const d = new Date(now.getFullYear(), now.getMonth() - (12 - i), 1)
  //           const month = d.getMonth()
  //           const year = d.getFullYear()

  //           const monthItems = items12Months.filter(f => {
  //             const fd = new Date(f.StatusNew_Time)
  //             return fd.getMonth() === month && fd.getFullYear() === year
  //           })

  //           const totalAmount = monthItems.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
  //           const totalVolume = monthItems.reduce((sum, f) => sum + Number(f.Volume || 0), 0)
  //           const avgPrice = totalVolume
  //             ? monthItems.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) / totalVolume
  //             : 0

  //           monthlyAmount[i] = totalAmount
  //           monthlyPrice[i] = parseFloat(avgPrice.toFixed(2))
  //         }

  //         avg12Fuel[type] = {
  //           monthlyAmount,
  //           monthlyPrice,
  //           avgAmountPerMonth: monthlyAmount.reduce((a, b) => a + b, 0) / 12,
  //           avgPrice: monthlyPrice.reduce((a, b) => a + b, 0) / 12,
  //         }
  //       })

  //       setAvg12MonthFuelData(avg12Fuel)

  //     } catch (err) {
  //       console.error('Error fetching fuel data:', err)
  //     }
  //   }

  //   fetchFuelData()
  // }, [selectedBranch, currentYear])

  useEffect(() => {
    if (!fuelData.length) return
    const now = new Date()
    const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfCurrentMonth = now

    const months = []
    for (let i = 12; i >= 1; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push(d.toLocaleString('en-US', { month: 'short', year: 'numeric' }))
    }
    setLast12Months(months)

    const filteredFuel =
      selectedBranch !== 'ALL'
        ? fuelData.filter(item => item.Branch_Code === selectedBranch)
        : fuelData

    const fuelTypes = [...new Set(filteredFuel.map(f => f.FuelGrade_Name || 'External_Branch'))]

    // --- Monthly Fuel Data ---
    const monthlyFuel = {}
    fuelTypes.forEach(type => {
      const items = filteredFuel.filter(f => (f.FuelGrade_Name || 'External_Branch') === type)
      const monthItems = items.filter(f => {
        const d = new Date(f.StatusNew_Time)
        return d >= startOfCurrentMonth && d <= endOfCurrentMonth
      })
      const totalAmount = monthItems.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
      const totalVolume = monthItems.reduce((sum, f) => sum + Number(f.Volume || 0), 0)
      const avgPrice = totalVolume
        ? monthItems.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) /
        totalVolume
        : 0

      monthlyFuel[type] = {
        totalAmount,
        avgPrice: parseFloat(avgPrice.toFixed(2)),
        totalVolume,
      }
    })
    setMonthlyFuelData(monthlyFuel)

    // --- Daily Fuel ---
    const daysInMonth = Array.from({ length: now.getDate() }, (_, i) =>
      new Date(now.getFullYear(), now.getMonth(), i + 1)
    )
    const dailyTotals = []
    const dailyPrices = []
    let lastValidPrice = 0

    daysInMonth.forEach(d => {
      const dateStr = d.toISOString().split('T')[0]
      const items = filteredFuel.filter(f => {
        const fd = new Date(f.StatusNew_Time)
        return (
          fd >= startOfCurrentMonth &&
          fd <= endOfCurrentMonth &&
          fd.toISOString().split('T')[0] === dateStr
        )
      })

      const totalAmount = items.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
      const totalVolume = items.reduce((sum, f) => sum + Number(f.Volume || 0), 0)

      let avgPrice = 0
      if (totalVolume > 0) {
        avgPrice =
          items.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) /
          totalVolume
        lastValidPrice = avgPrice // ✅ เก็บราคาสุดท้ายที่ valid
      } else {
        avgPrice = lastValidPrice // ✅ ใช้ราคาก่อนหน้าแทนถ้าไม่มีข้อมูลวันนั้น
      }

      dailyTotals.push(totalAmount)
      dailyPrices.push(parseFloat(avgPrice.toFixed(2)))
    })

    setDailyFuelCost(dailyTotals)
    setDailyFuelPrice(dailyPrices)

    // --- Average 12 Month Fuel Data ---
    const avg12Fuel = {}
    const monthStart = new Date(now.getFullYear(), now.getMonth() - 12, 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth(), 0)

    fuelTypes.forEach(type => {
      const items = filteredFuel.filter(f => (f.FuelGrade_Name || 'External_Branch') === type)
      const items12Months = items.filter(f => {
        const d = new Date(f.StatusNew_Time)
        return d >= monthStart && d <= monthEnd
      })

      const monthlyAmount = Array(12).fill(0)
      const monthlyPrice = Array(12).fill(0)

      for (let i = 0; i < 12; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - (12 - i), 1)
        const month = d.getMonth()
        const year = d.getFullYear()
        const monthItems = items12Months.filter(f => {
          const fd = new Date(f.StatusNew_Time)
          return fd.getMonth() === month && fd.getFullYear() === year
        })
        const totalAmount = monthItems.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
        const totalVolume = monthItems.reduce((sum, f) => sum + Number(f.Volume || 0), 0)
        const avgPrice = totalVolume
          ? monthItems.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) /
          totalVolume
          : 0
        monthlyAmount[i] = totalAmount
        monthlyPrice[i] = parseFloat(avgPrice.toFixed(2))
      }

      avg12Fuel[type] = {
        monthlyAmount,
        monthlyPrice,
        avgAmountPerMonth: monthlyAmount.reduce((a, b) => a + b, 0) / 12,
        avgPrice: monthlyPrice.reduce((a, b) => a + b, 0) / 12,
      }
    })
    setAvg12MonthFuelData(avg12Fuel)
  }, [fuelData, selectedBranch])

  useEffect(() => {
    document.documentElement.addEventListener('ColorSchemeChange', () => {
      if (widgetChartRef1.current) {
        setTimeout(() => {
          widgetChartRef1.current.data.datasets[0].pointBackgroundColor = getStyle('--cui-primary')
          widgetChartRef1.current.update()
        })
      }

      if (widgetChartRef2.current) {
        setTimeout(() => {
          widgetChartRef2.current.data.datasets[0].pointBackgroundColor = getStyle('--cui-info')
          widgetChartRef2.current.update()
        })
      }
    })
  }, [widgetChartRef1, widgetChartRef2])

  const now = new Date()

  return (
    <CRow className={className} xs={{ gutter: 4 }}>

      {/* 1. Monthly Fuel Cost */}
      <CTooltip
        content={
          <>
            {monthlyFuelData &&
              Object.entries(monthlyFuelData).map(([fuel, data]) => {
                const fuelName =
                  fuel === null || fuel === 'null' || fuel === '' ? 'External_Branch' : fuel
                return (
                  <div key={fuelName}>
                    <strong>{fuelName} :</strong>{' '}
                    {(data?.totalAmount ?? 0).toLocaleString()} {t('฿')}
                  </div>
                )
              })}
          </>
        }
        placement="top"
      >

        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="primary-gradient"
            value={
              <>
                {dailyFuelCost.reduce((sum, val) => sum + val, 0)
                  .toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                {' '}<span style={{ fontWeight: '500' }}>{t('฿')}</span>
              </>
            }
            title={t('Month To Date Fuel Cost')}
            chart={
              <CChartLine
                className="mt-3"
                style={{ height: '70px' }}
                data={{
                  labels: dailyFuelCost.map((_, i) =>
                    `${i + 1} ${now.toLocaleString('en-US', { month: 'short' })}`
                  ),
                  datasets: [
                    {
                      label: 'Fuel Cost',
                      backgroundColor: 'rgba(255,255,255,.2)',
                      borderColor: 'rgba(255,255,255,.55)',
                      data: dailyFuelCost,
                      fill: true,
                    },
                  ],
                }}
                options={{
                  plugins: { legend: { display: false } },
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      display: false,
                    },
                    y: {
                      display: false
                    }
                  },
                  elements: {
                    line: {
                      borderWidth: 2,
                      tension: 0.4
                    },
                    point: {
                      radius: 0,
                      hitRadius: 10,
                      hoverRadius: 4
                    }
                  }
                }}
              />
            }
          />
        </CCol>
      </CTooltip>

      {/* 3. Average 12 Month Fuel Cost */}
      <CTooltip
        content={
          <>
            {avg12MonthFuelData &&
              Object.entries(avg12MonthFuelData).map(([fuel, data]) => {
                const fuelName =
                  fuel === null || fuel === 'null' || fuel === '' ? 'External_Branch' : fuel
                return (
                  <div key={fuelName}>
                    <strong>{fuelName} :</strong>{' '}
                    {(data?.avgAmountPerMonth ?? 0).toLocaleString()} {t('฿')}
                  </div>
                )
              })}
          </>
        }
        placement="top"
      >
        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="info-gradient"
            value={
              <>
                {(
                  Object.values(avg12MonthFuelData ?? {})
                    .reduce((sum, f) => sum + (f.avgAmountPerMonth || 0), 0)
                ).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                {' '}<span style={{ fontWeight: '500' }}>{t('฿')}</span>
              </>
            }
            title={t('Average 12 Month Fuel Cost')}
            chart={
              <CChartLine
                ref={widgetChartRef2}
                className="mt-3 mx-3"
                style={{ height: '70px' }}
                data={{
                  labels: last12Months,
                  datasets: [
                    {
                      label: 'Fuel Cost (12M)',
                      backgroundColor: 'transparent',
                      borderColor: 'rgba(255,255,255,.55)',
                      pointBackgroundColor: getStyle('--cui-info'),
                      data: last12Months.map((_, i) => {
                        return Object.values(avg12MonthFuelData ?? {})
                          .reduce((sum, f) => sum + (f.monthlyAmount[i] || 0), 0)
                      }),
                    },
                  ],
                }}
                options={{
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      border: {
                        display: false,
                      },
                      grid: {
                        display: false,
                      },
                      ticks: {
                        display: false,
                      },
                    },
                    y: {
                      beginAtZero: true,
                      display: true,
                      grid: {
                        display: false,
                      },
                      ticks: {
                        display: false,
                      },
                    },
                  },
                  elements: {
                    line: {
                      borderWidth: 1,
                    },
                    point: {
                      radius: 4,
                      hitRadius: 10,
                      hoverRadius: 4,
                    },
                  },
                }}
              />
            }
          />
        </CCol>
      </CTooltip>

      {/* 2. Monthly Fuel Price */}
      <CTooltip
        content={
          <>
            {monthlyFuelData &&
              Object.entries(monthlyFuelData).map(([fuel, data]) => {
                const fuelName =
                  fuel === null || fuel === 'null' || fuel === '' ? 'External_Branch' : fuel
                return (
                  <div key={fuelName}>
                    <strong>{fuelName} :</strong>{' '}
                    {(data?.avgPrice ?? 0).toLocaleString()} {t('฿/L')}
                  </div>
                )
              })}
          </>
        }
        placement="top"
      >
        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="info-gradient"
            value={
              <>
                {(Object.values(monthlyFuelData ?? {}).reduce((sum, f) => sum + (f.avgPrice || 0), 0) / (Object.keys(monthlyFuelData ?? {}).length || 1))
                  .toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                {' '}<span style={{ fontWeight: '500' }}>{t('฿/L')}</span>
              </>
            }
            title={t('Monthly Fuel Price')}
            chart={
              <CChartLine
                className="mt-3"
                style={{ height: '70px' }}
                data={{
                  labels: dailyFuelPrice.map((_, i) =>
                    `${i + 1} ${now.toLocaleString('en-US', { month: 'short' })}`
                  ),
                  datasets: [
                    {
                      label: 'Fuel Price',
                      backgroundColor: 'rgba(255,255,255,.2)',
                      borderColor: 'rgba(255,255,255,.55)',
                      data: dailyFuelPrice,
                      fill: true,
                    },
                  ],
                }}
                options={{
                  plugins: { legend: { display: false } },
                  maintainAspectRatio: false,
                  scales: {
                    x: {
                      display: false,
                    },
                    y: {
                      display: false
                    }
                  },
                  elements: {
                    line: {
                      borderWidth: 2,
                      tension: 0.4
                    },
                    point: {
                      radius: 0,
                      hitRadius: 10,
                      hoverRadius: 4
                    }
                  }
                }}
              />
            }
          />
        </CCol>
      </CTooltip>


      {/* 4. Average 12 Month Fuel Price */}
      <CTooltip
        content={
          <>
            {avg12MonthFuelData &&
              Object.entries(avg12MonthFuelData).map(([fuel, data]) => {
                const fuelName =
                  fuel === null || fuel === 'null' || fuel === '' ? 'External_Branch' : fuel
                return (
                  <div key={fuelName}>
                    <strong>{fuelName} :</strong>{' '}
                    {(data?.avgPrice ?? 0).toLocaleString()} {t('฿/L')}
                  </div>
                )
              })}
          </>
        }
        placement="top"
      >
        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="danger-gradient"
            value={
              <>
                {(
                  Object.values(avg12MonthFuelData ?? {})
                    .reduce((sum, f) => sum + (f.avgPrice || 0), 0) /
                  (Object.keys(avg12MonthFuelData ?? {}).length || 1)
                ).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                {' '}<span style={{ fontWeight: '500' }}>{t('฿/L')}</span>
              </>
            }
            title={t('Average 12 Month Fuel Price')}
            chart={
              <CChartBar
                className="mt-3 mx-3"
                style={{ height: '70px' }}
                data={{
                  labels: last12Months,
                  datasets: [
                    {
                      label: 'Fuel Price (12M)',
                      backgroundColor: 'rgba(255,255,255,.2)',
                      borderColor: 'rgba(255,255,255,.55)',
                      data: last12Months.map((_, i) => {

                        return Object.values(avg12MonthFuelData ?? {})
                          .reduce((sum, f) => sum + (f.monthlyPrice[i] || 0), 0)
                      }),
                      barPercentage: 0.6,
                    },
                  ],
                }}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                  scales: {
                    x: {
                      grid: {
                        display: false,
                        drawTicks: false,
                      },
                      ticks: {
                        display: false,
                      },
                    },
                    y: {
                      border: {
                        display: false,
                      },
                      grid: {
                        display: false,
                        drawTicks: false,
                      },
                      ticks: {
                        display: false,
                      },
                    },
                  },
                }}
              />
            }
          />
        </CCol>
      </CTooltip>

    </CRow>
  )
}

WidgetsDropdown.propTypes = {
  className: PropTypes.string,
  selectedBranch: PropTypes.string.isRequired,
  currentYear: PropTypes.number.isRequired,
}

export default WidgetsDropdown

//     <CRow className={props.className} xs={{ gutter: 4 }}>
//       <CTooltip
//         content={
//           <>
//             <div><strong>Diesel : </strong>{montlyDieselCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
//             <div><strong>Gasoline : </strong>{montlyBensinCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
//             <div><strong>Fuel Oil : </strong>{montlyFuelOilCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
//           </>
//         }
//         placement="top"
//       >
//         <CCol sm={6} xl={4} xxl={3}>
//           <CWidgetStatsA
//             color="primary-gradient"
//             value={
//               <>
//                 {(montlyDieselCost + montlyBensinCost + montlyFuelOilCost).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿</span>
//               </>
//             }
//             title={t('Monthly Fuel Cost')}
//             chart={
//               <CChartLine
//                 className="mt-3"
//                 style={{ height: '70px' }}
//                 data={{
//                   labels: [
//                     t('january'),
//                     t('february'),
//                     t('march'),
//                     t('april'),
//                     t('may'),
//                     t('june'),
//                     t('july'),
//                   ],
//                   datasets: [
//                     {
//                       label: 'My First dataset',
//                       backgroundColor: 'rgba(255,255,255,.2)',
//                       borderColor: 'rgba(255,255,255,.55)',
//                       data: [78, 81, 80, 45, 34, 12, 40],
//                       fill: true,
//                     },
//                   ],
//                 }}
//                 options={{
//                   plugins: {
//                     legend: {
//                       display: false,
//                     },
//                   },
//                   maintainAspectRatio: false,
//                   scales: {
//                     x: {
//                       display: false,
//                     },
//                     y: {
//                       display: false,
//                     },
//                   },
//                   elements: {
//                     line: {
//                       borderWidth: 2,
//                       tension: 0.4,
//                     },
//                     point: {
//                       radius: 0,
//                       hitRadius: 10,
//                       hoverRadius: 4,
//                     },
//                   },
//                 }}
//               />
//             }
//           />
//         </CCol>
//       </CTooltip>
//       <CTooltip
//         content={
//           <>
//             <div><strong>Diesel : </strong>{montlyDieselPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
//             <div><strong>Gasoline : </strong>{montlyBensinPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
//             <div><strong>Fuel Oil : </strong>{montlyFuelOilPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
//           </>
//         }
//         placement="top"
//       >
//         <CCol sm={6} xl={4} xxl={3}>
//           <CWidgetStatsA
//             color="info-gradient"
//             value={
//               <>
//                 {((montlyDieselPrice + montlyBensinPrice + montlyFuelOilPrice) / 3).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿/L</span>
//               </>
//             }
//             title={t('Monthly Fuel Price')}
//             chart={
//               <CChartLine
//                 className="mt-3"
//                 style={{ height: '70px' }}
//                 data={{
//                   labels: [
//                     t('january'),
//                     t('february'),
//                     t('march'),
//                     t('april'),
//                     t('may'),
//                     t('june'),
//                     t('july'),
//                   ],
//                   datasets: [
//                     {
//                       label: 'My First dataset',
//                       backgroundColor: 'rgba(255,255,255,.2)',
//                       borderColor: 'rgba(255,255,255,.55)',
//                       data: [54, 71, 46, 32, 54, 33, 26],
//                       fill: true,
//                     },
//                   ],
//                 }}
//                 options={{
//                   plugins: {
//                     legend: {
//                       display: false,
//                     },
//                   },
//                   maintainAspectRatio: false,
//                   scales: {
//                     x: {
//                       display: false,
//                     },
//                     y: {
//                       display: false,
//                     },
//                   },
//                   elements: {
//                     line: {
//                       borderWidth: 2,
//                       tension: 0.4,
//                     },
//                     point: {
//                       radius: 0,
//                       hitRadius: 10,
//                       hoverRadius: 4,
//                     },
//                   },
//                 }}
//               />
//             }
//           />
//         </CCol>
//       </CTooltip>
//       <CTooltip
//         content={
//           <>
//             <div><strong>Diesel : </strong>{total_12MonthDieselCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
//             <div><strong>Gasoline : </strong>{total_12MonthBensinCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
//             <div><strong>Fuel Oil : </strong>{total_12MonthFuelOilCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
//           </>
//         }
//         placement="top"
//       >
//         <CCol sm={6} xl={4} xxl={3}>
//           <CWidgetStatsA
//             color="info-gradient"
//             value={
//               <>
//                 {(total_12MonthDieselCost + total_12MonthBensinCost + total_12MonthFuelOilCost).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿</span>
//               </>
//             }
//             title={t('Average 12 Month Fuel Cost')}
//             chart={
//               <CChartLine
//                 ref={widgetChartRef2}
//                 className="mt-3 mx-3"
//                 style={{ height: '70px' }}
//                 data={{
//                   labels: [
//                     t('january'),
//                     t('february'),
//                     t('march'),
//                     t('april'),
//                     t('may'),
//                     t('june'),
//                     t('july'),
//                     t('august'),
//                     t('september'),
//                     t('october'),
//                     t('november'),
//                     t('december'),
//                   ],
//                   datasets: [
//                     {
//                       label: 'My First dataset',
//                       backgroundColor: 'transparent',
//                       borderColor: 'rgba(255,255,255,.55)',
//                       pointBackgroundColor: getStyle('--cui-info'),
//                       data: [1, 18, 9, 17, 34, 22, 11, 27, 24, 4, 8, 10],
//                     },
//                   ],
//                 }}
//                 options={{
//                   plugins: {
//                     legend: {
//                       display: false,
//                     },
//                   },
//                   maintainAspectRatio: false,
//                   scales: {
//                     x: {
//                       border: {
//                         display: false,
//                       },
//                       grid: {
//                         display: false,
//                       },
//                       ticks: {
//                         display: false,
//                       },
//                     },
//                     y: {
//                       min: -9,
//                       max: 39,
//                       display: false,
//                       grid: {
//                         display: false,
//                       },
//                       ticks: {
//                         display: false,
//                       },
//                     },
//                   },
//                   elements: {
//                     line: {
//                       borderWidth: 1,
//                     },
//                     point: {
//                       radius: 4,
//                       hitRadius: 10,
//                       hoverRadius: 4,
//                     },
//                   },
//                 }}
//               />
//             }
//           />
//         </CCol>
//       </CTooltip>
//       <CTooltip
//         content={
//           <>
//             <div><strong>Diesel : </strong>{total_12MonthDieselPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
//             <div><strong>Gasoline : </strong>{total_12MonthBensinPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
//             <div><strong>Fuel Oil : </strong>{total_12MonthFuelOilPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
//           </>
//         }
//         placement="top"
//       >
//         <CCol sm={6} xl={4} xxl={3}>
//           <CWidgetStatsA
//             color="danger-gradient"
//             value={
//               <>
//                 {((total_12MonthDieselPrice + total_12MonthBensinPrice + total_12MonthFuelOilPrice) / 3).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿/L</span>
//               </>
//             }
//             title={t('Average 12 Month Fuel Price')}
//             chart={
//               <CChartBar
//                 className="mt-3 mx-3"
//                 style={{ height: '70px' }}
//                 data={{
//                   labels: [
//                     t('january'),
//                     t('february'),
//                     t('march'),
//                     t('april'),
//                     t('may'),
//                     t('june'),
//                     t('july'),
//                     t('august'),
//                     t('september'),
//                     t('october'),
//                     t('november'),
//                     t('december'),
//                   ],
//                   datasets: [
//                     {
//                       label: 'My First dataset',
//                       backgroundColor: 'rgba(255,255,255,.2)',
//                       borderColor: 'rgba(255,255,255,.55)',
//                       data: [78, 81, 80, 45, 34, 12, 40, 85, 65, 23, 12, 98],
//                       barPercentage: 0.6,
//                     },
//                   ],
//                 }}
//                 options={{
//                   maintainAspectRatio: false,
//                   plugins: {
//                     legend: {
//                       display: false,
//                     },
//                   },
//                   scales: {
//                     x: {
//                       grid: {
//                         display: false,
//                         drawTicks: false,
//                       },
//                       ticks: {
//                         display: false,
//                       },
//                     },
//                     y: {
//                       border: {
//                         display: false,
//                       },
//                       grid: {
//                         display: false,
//                         drawTicks: false,
//                       },
//                       ticks: {
//                         display: false,
//                       },
//                     },
//                   },
//                 }}
//               />
//             }
//           />

//         </CCol>
//       </CTooltip>
//     </CRow>
//   )
// }

// WidgetsDropdown.propTypes = {
//   className: PropTypes.string,
//   withCharts: PropTypes.bool,
// }

// export default WidgetsDropdown
