import { useEffect, useRef, useState } from 'react'
import { CChartLine } from '@coreui/react-chartjs'
import { getStyle } from '@coreui/utils'

const MainChart = ({ selectedBranch, dailyFuelVolumes = {}, monthlyAvgFuelVolumes = {}, fuelData = [] }) => {
  const chartRef = useRef(null)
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

