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

const WidgetsDropdown = ({ selectedBranch, currentYear, className, fuelData = [] }) => {
  const { t } = useTranslation()
  const widgetChartRef1 = useRef(null)
  const widgetChartRef2 = useRef(null)

  const [monthlyFuelData, setMonthlyFuelData] = useState({})
  const [avg12MonthFuelData, setAvg12MonthFuelData] = useState({})
  const [dailyFuelCost, setDailyFuelCost] = useState([])
  const [dailyFuelPrice, setDailyFuelPrice] = useState([])
  const [last12Months, setLast12Months] = useState([])

  useEffect(() => {
    if (!fuelData.length) return
    const now = new Date()
    const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfCurrentMonth = now

    // const months = []
    // for (let i = 12; i >= 1; i--) {
    //   const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    //   months.push(d.toLocaleString('en-US', { month: 'short', year: 'numeric' }))
    // }
    // setLast12Months(months)

    const months = []

    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - (12 - i), 1)
      months.push(
        d.toLocaleString('en-US', { month: 'short', year: 'numeric' })
      )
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

    // 🔹 helper แปลงวันที่แบบ local (ไม่ใช้ toISOString)
    const formatLocalDate = (date) => {
      const x = new Date(date)
      return x.getFullYear() + '-' +
        String(x.getMonth() + 1).padStart(2, '0') + '-' +
        String(x.getDate()).padStart(2, '0')
    }

    daysInMonth.forEach(d => {
      // const dateStr = d.toISOString().split('T')[0]
      const dateStr = formatLocalDate(d)
      const items = filteredFuel.filter(f => {
        const fd = new Date(f.StatusNew_Time)
        return (
          fd >= startOfCurrentMonth &&
          fd <= endOfCurrentMonth &&
          // fd.toISOString().split('T')[0] === dateStr
          formatLocalDate(fd) === dateStr
        )
      })

      const totalAmount = items.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
      const totalVolume = items.reduce((sum, f) => sum + Number(f.Volume || 0), 0)

      let avgPrice = 0
      if (totalVolume > 0) {
        avgPrice =
          items.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) /
          totalVolume
        lastValidPrice = avgPrice //  เก็บราคาสุดท้ายที่ valid
      } else {
        avgPrice = lastValidPrice //  ใช้ราคาก่อนหน้าแทนถ้าไม่มีข้อมูลวันนั้น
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

      // for (let i = 0; i < 12; i++) {
      //   const d = new Date(now.getFullYear(), now.getMonth() - (12 - i), 1)
      //   const month = d.getMonth()
      //   const year = d.getFullYear()
      //   const monthItems = items12Months.filter(f => {
      //     const fd = new Date(f.StatusNew_Time)
      //     return fd.getMonth() === month && fd.getFullYear() === year
      //   })
      //   const totalAmount = monthItems.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
      //   const totalVolume = monthItems.reduce((sum, f) => sum + Number(f.Volume || 0), 0)
      //   const avgPrice = totalVolume
      //     ? monthItems.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) /
      //     totalVolume
      //     : 0
      //   monthlyAmount[i] = totalAmount
      //   monthlyPrice[i] = parseFloat(avgPrice.toFixed(2))
      // }



      // for (let i = 0; i < 12; i++) {

      //   const startOfMonth = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1)
      //   const endOfMonth = new Date(now.getFullYear(), now.getMonth() - (10 - i), 0, 23, 59, 59, 999)
      for (let i = 0; i < 12; i++) {

        const startOfMonth = new Date(now.getFullYear(), now.getMonth() - (12 - i), 1)
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() - (11 - i), 0, 23, 59, 59, 999)


        const monthItems = items.filter(f => {
          const fd = new Date(f.StatusNew_Time)
          return fd >= startOfMonth && fd <= endOfMonth
        })

        const totalAmount = monthItems.reduce((sum, f) => sum + Number(f.Amount || 0), 0)
        const totalVolume = monthItems.reduce((sum, f) => sum + Number(f.Volume || 0), 0)

        const avgPrice = totalVolume
          ? monthItems.reduce((sum, f) => sum + (Number(f.Price || 0) * Number(f.Volume || 0)), 0) / totalVolume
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
