import React, { useEffect, useRef } from 'react'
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

const montlyDieselCost = 84120
const montlyBensinCost = 45123
const montlyFuelOilCost = 41320
const montlyDieselPrice = 31.79
const montlyBensinPrice = 34.52
const montlyFuelOilPrice = 27.33
const _12MonthDieselCost = [64120, 64120, 54484, 64712, 46884, 25456, 75462, 45578, 64213, 74561, 13457, 45784, 64245]
const _12MonthBensinCost = [64140, 84120, 53484, 64412, 76884, 25453, 45122, 74412, 98754, 22123, 34751, 64123, 41231]
const _12MonthFuelOilCost = [41520, 41210, 45132, 41321, 75412, 98742, 34621, 65423, 98452, 32134, 32154, 65132, 31453]
const _12MonthDieselPrice = [34.22, 35.21, 39.22, 34.65, 34.12, 29.21, 35.55, 38.14, 37.59, 28.44, 34.64, 34.44]
const _12MonthBensinPrice = [38.22, 31.21, 29.22, 34.22, 38.22, 29.21, 35.54, 37.25, 37.19, 27.44, 38.64, 34.44]
const _12MonthFuelOilPrice = [34.15, 34.21, 38.22, 33.65, 37.12, 27.21, 31.55, 28.14, 37.24, 29.44, 38.64, 32.44]
const total_12MonthDieselCost = _12MonthDieselCost.reduce((acc, num) => acc + num) / 12
const total_12MonthBensinCost = _12MonthBensinCost.reduce((acc, num) => acc + num) / 12
const total_12MonthFuelOilCost = _12MonthFuelOilCost.reduce((acc, num) => acc + num) / 12
const total_12MonthDieselPrice = _12MonthDieselPrice.reduce((acc, num) => acc + num) / 12
const total_12MonthBensinPrice = _12MonthBensinPrice.reduce((acc, num) => acc + num) / 12
const total_12MonthFuelOilPrice = _12MonthFuelOilPrice.reduce((acc, num) => acc + num) / 12

const WidgetsDropdown = (props) => {
  const { t } = useTranslation()
  const widgetChartRef1 = useRef(null)
  const widgetChartRef2 = useRef(null)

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

  return (
    <CRow className={props.className} xs={{ gutter: 4 }}>
      <CTooltip
        content={
          <>
            <div><strong>Diesel : </strong>{montlyDieselCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
            <div><strong>Gasoline : </strong>{montlyBensinCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
            <div><strong>Fuel Oil : </strong>{montlyFuelOilCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
          </>
        }
        placement="top"
      >
        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="primary-gradient"
            value={
              <>
                {(montlyDieselCost + montlyBensinCost + montlyFuelOilCost).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿</span>
              </>
            }
            title={t('Monthly Fuel Cost')}
            chart={
              <CChartLine
                className="mt-3"
                style={{ height: '70px' }}
                data={{
                  labels: [
                    t('january'),
                    t('february'),
                    t('march'),
                    t('april'),
                    t('may'),
                    t('june'),
                    t('july'),
                  ],
                  datasets: [
                    {
                      label: 'My First dataset',
                      backgroundColor: 'rgba(255,255,255,.2)',
                      borderColor: 'rgba(255,255,255,.55)',
                      data: [78, 81, 80, 45, 34, 12, 40],
                      fill: true,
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
                      display: false,
                    },
                    y: {
                      display: false,
                    },
                  },
                  elements: {
                    line: {
                      borderWidth: 2,
                      tension: 0.4,
                    },
                    point: {
                      radius: 0,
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
      <CTooltip
        content={
          <>
            <div><strong>Diesel : </strong>{montlyDieselPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
            <div><strong>Gasoline : </strong>{montlyBensinPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
            <div><strong>Fuel Oil : </strong>{montlyFuelOilPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
          </>
        }
        placement="top"
      >
        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="info-gradient"
            value={
              <>
                {((montlyDieselPrice + montlyBensinPrice + montlyFuelOilPrice) / 3).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿/L</span>
              </>
            }
            title={t('Monthly Fuel Price')}
            chart={
              <CChartLine
                className="mt-3"
                style={{ height: '70px' }}
                data={{
                  labels: [
                    t('january'),
                    t('february'),
                    t('march'),
                    t('april'),
                    t('may'),
                    t('june'),
                    t('july'),
                  ],
                  datasets: [
                    {
                      label: 'My First dataset',
                      backgroundColor: 'rgba(255,255,255,.2)',
                      borderColor: 'rgba(255,255,255,.55)',
                      data: [54, 71, 46, 32, 54, 33, 26],
                      fill: true,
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
                      display: false,
                    },
                    y: {
                      display: false,
                    },
                  },
                  elements: {
                    line: {
                      borderWidth: 2,
                      tension: 0.4,
                    },
                    point: {
                      radius: 0,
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
      <CTooltip
        content={
          <>
            <div><strong>Diesel : </strong>{total_12MonthDieselCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
            <div><strong>Gasoline : </strong>{total_12MonthBensinCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
            <div><strong>Fuel Oil : </strong>{total_12MonthFuelOilCost.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿</div>
          </>
        }
        placement="top"
      >
        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="info-gradient"
            value={
              <>
                {(total_12MonthDieselCost + total_12MonthBensinCost + total_12MonthFuelOilCost).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿</span>
              </>
            }
            title={t('Average 12 Month Fuel Cost')}
            chart={
              <CChartLine
                ref={widgetChartRef2}
                className="mt-3 mx-3"
                style={{ height: '70px' }}
                data={{
                  labels: [
                    t('january'),
                    t('february'),
                    t('march'),
                    t('april'),
                    t('may'),
                    t('june'),
                    t('july'),
                    t('august'),
                    t('september'),
                    t('october'),
                    t('november'),
                    t('december'),
                  ],
                  datasets: [
                    {
                      label: 'My First dataset',
                      backgroundColor: 'transparent',
                      borderColor: 'rgba(255,255,255,.55)',
                      pointBackgroundColor: getStyle('--cui-info'),
                      data: [1, 18, 9, 17, 34, 22, 11, 27, 24, 4, 8, 10],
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
                      min: -9,
                      max: 39,
                      display: false,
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
      <CTooltip
        content={
          <>
            <div><strong>Diesel : </strong>{total_12MonthDieselPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
            <div><strong>Gasoline : </strong>{total_12MonthBensinPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
            <div><strong>Fuel Oil : </strong>{total_12MonthFuelOilPrice.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ฿/L</div>
          </>
        }
        placement="top"
      >
        <CCol sm={6} xl={4} xxl={3}>
          <CWidgetStatsA
            color="danger-gradient"
            value={
              <>
                {((total_12MonthDieselPrice + total_12MonthBensinPrice + total_12MonthFuelOilPrice) / 3).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}{' '}<span style={{ fontWeight: '500' }}>฿/L</span>
              </>
            }
            title={t('Average 12 Month Fuel Price')}
            chart={
              <CChartBar
                className="mt-3 mx-3"
                style={{ height: '70px' }}
                data={{
                  labels: [
                    t('january'),
                    t('february'),
                    t('march'),
                    t('april'),
                    t('may'),
                    t('june'),
                    t('july'),
                    t('august'),
                    t('september'),
                    t('october'),
                    t('november'),
                    t('december'),
                  ],
                  datasets: [
                    {
                      label: 'My First dataset',
                      backgroundColor: 'rgba(255,255,255,.2)',
                      borderColor: 'rgba(255,255,255,.55)',
                      data: [78, 81, 80, 45, 34, 12, 40, 85, 65, 23, 12, 98],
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
  withCharts: PropTypes.bool,
}

export default WidgetsDropdown
