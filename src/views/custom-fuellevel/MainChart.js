import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CChartLine } from '@coreui/react-chartjs'
import { getStyle } from '@coreui/utils'

const MainChart = ({ startDate, endDate, granularity, trigger }) => {
  const { t } = useTranslation()
  const chartRef = useRef(null)
  const [chartData, setChartData] = useState({ labels: [], datasets: [] })

  // Update chart styles on theme change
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
  }, [chartRef])

  // Generate chart data based on props
  useEffect(() => {
    if (!startDate || !endDate || !endDate || !granularity) return

    const generateMockData = () => {
      const labels = []
      const dataset1 = []
      const dataset2 = []

      const start = new Date(startDate)
      const end = new Date(endDate)
      const current = new Date(start)

      while (current <= end) {
        let label = ''
        switch (granularity) {
          case 'hour':
            label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            current.setHours(current.getHours() + 1)
            break;
          case 'second':
            label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
             current.setSeconds(current.getSeconds() + 1);
             break;
          case 'second-5':
             label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
             current.setSeconds(current.getSeconds() + 5);
             break;
          case 'minute':
          case 'minute-1':
             label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
             current.setMinutes(current.getMinutes() + 1);
             break;
          case 'minute-5':
             label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
             current.setMinutes(current.getMinutes() + 5);
             break;
          case 'day': {
            const day = current.toLocaleString('en-US', { day: 'numeric' })
            const month = current.toLocaleString('en-US', { month: 'long' })
            label = `${day} ${month}`
            current.setDate(current.getDate() + 1)
            break;
          }
          case 'day-7':
            const day = current.toLocaleString('en-US', { day: 'numeric' });
            const month = current.toLocaleString('en-US', { month: 'long' });
            label = `${day} ${month}`;
            current.setDate(current.getDate() + 7);
            break;
          case 'month':
            label = current.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
            current.setMonth(current.getMonth() + 1)
            break;
          default:
            label = current.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
            current.setDate(current.getDate() + 1)
        }

        labels.push(label)
        dataset1.push(Math.floor(Math.random() * 25000) + 5000) // random 50–150
        dataset2.push(Math.floor(Math.random() * 80) + 20)  // random 20–100
      }

      setChartData({
        labels,
        datasets: [
          {
            label: t('Fuel Volume'),
            backgroundColor: `rgba(${getStyle('--cui-info-rgb')}, .1)`,
            borderColor: getStyle('--cui-info'),
            pointHoverBackgroundColor: getStyle('--cui-info'),
            borderWidth: 2,
            data: dataset1,
            fill: true,
          },
          {
            label: t('Water Volume'),
            backgroundColor: 'transparent',
            borderColor: getStyle('--cui-success'),
            pointHoverBackgroundColor: getStyle('--cui-success'),
            borderWidth: 2,
            data: dataset2,
          },
        ],
      })
    }

    generateMockData()
  }, [trigger])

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
            max: 30000,
            tick: {
              color: getStyle('--cui-body-color'),
              stepSize: 5000,
              callback: (value) => value.tolocaleString(),
            },
            grid: {
              color: getStyle('--cui-border-color-translucent'),
            },
            ticks: {
              color: getStyle('--cui-body-color'),
              maxTicksLimit: 5,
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