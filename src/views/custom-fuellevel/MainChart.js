import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CChartLine } from '@coreui/react-chartjs'
import { getStyle } from '@coreui/utils'

const MainChart = ({ startDate, endDate, granularity, trigger, tankMax, data = [] }) => {
  const { t } = useTranslation()
  const chartRef = useRef(null)
  const [chartData, setChartData] = useState({ labels: [], datasets: [] })
  /*
    const generateLabels = (start, end, granularity) => {
      const labels = []
  
      const current = new Date(start)
  
      while (current <= end) {
        let label = ''
  
        switch (granularity) {
          case 'minute-1':
            label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            current.setMinutes(current.getMinutes() + 1)
            break
          case 'minute-5':
            label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            current.setMinutes(current.getMinutes() + 5)
            break
          case 'hour':
            label = current.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            current.setHours(current.getHours() + 1)
            break
          case 'day':
            label = current.toLocaleDateString()
            current.setDate(current.getDate() + 1)
            break
          case 'month':
            label = current.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
            current.setMonth(current.getMonth() + 1)
            break
          default:
            label = current.toLocaleDateString()
            current.setDate(current.getDate() + 1)
        }
        console.log('label', label);
  
        labels.push(label)
      }
  
      return labels
    }
  
    //  ฟังก์ชันแปลงเวลาให้เหมาะกับ granularity
    const formatLabelByGranularity = (date, granularity) => {
      switch (granularity) {
        case 'hour':
          return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        case 'second':
        case 'second-5':
          return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        case 'minute':
        case 'minute-1':
        case 'minute-5':
          return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        case 'day':
        case 'day-7':
          return date.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
        case 'month':
          return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        default:
          return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
      }
    }
    */
  // ในไฟล์ MainChart.js

  useEffect(() => {
    // โค้ดเดิมที่เช็คว่าข้อมูลว่าง
    if (data.length === 0) {
      setChartData({ labels: [], datasets: [] });
      return;
    }

    //  โค้ดใหม่: สร้างชุดข้อมูลสำหรับกราฟตามช่วงเวลาทั้งหมด
    const allDates = [];
    const labels = []
    const oilData = [];
    const waterData = [];

    const start = new Date(startDate);
    const end = new Date(endDate);

    // // วนลูปเพื่อสร้างวันที่ทั้งหมดใน daterange
    // for (let d = start; d <= end; d.setDate(d.getDate() + 1)) {
    //   allDates.push(new Date(d));
    // }


    // data.forEach(item => {
    //   if (item) {
    //     oilData.push(item.OilL);
    //     waterData.push(item.WaterL);
    //     labels.push(item.Time)
    //   }
    // });

    const dataMap = new Map(data.map(item => [new Date(item.Time).toISOString(), item]));
    // console.log('dataMap:', dataMap);

    const formatDateTime = (date) => {
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      return `${day}/${hours}:${minutes}:${seconds}`
    }



    while (start <= end) {
      let label = ''
      const dateString = start.toISOString();
      const item = dataMap.get(dateString);


      if (item) {
        oilData.push(item.OilL);
        waterData.push(item.WaterL);
      } else {
        // ถ้าไม่มีข้อมูลในวันนี้ ให้ใส่ค่า 0
        oilData.push(0);
        waterData.push(0);
      }

      switch (granularity) {
        case 'minute-1':
          //label = formatDateTime(start)
          label = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
          start.setMinutes(start.getMinutes() + 1)
          break
        case 'minute-5':
          label = formatDateTime(start)
          // label = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
          start.setMinutes(start.getMinutes() + 15)
          break
        case 'hour':
          label = formatDateTime(start)
          // label = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
          start.setHours(start.getHours() + 3)
          break
        case 'day':
          label = start.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
          start.setDate(start.getDate() + 1)
          break
        case 'day-7':
          label = start.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
          start.setDate(start.getDate() + 7)
          break
        case 'month':
          label = start.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
          start.setMonth(start.getMonth() + 1)
          break
        default:
          label = start.toLocaleDateString()
          start.setDate(start.getDate() + 1)
      }

      labels.push(label);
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
  /*
    //  แปลงข้อมูลจริงเป็นชุดข้อมูลสำหรับกราฟ
    useEffect(() => {
      if (!startDate || !endDate || !granularity || !data.length) return;
  
      const sortedData = [...data]
        .map(item => ({
          time: new Date(item.NOW),
          oil: parseFloat(item.OILL) || 0,
          water: parseFloat(item.WATERL) || 0,
        }))
        .filter(item => !isNaN(item.time.getTime()))
        .sort((a, b) => a.time - b.time);
  
      const labels = sortedData.map(item => formatLabelByGranularity(item.time, granularity));
      const dataset1 = sortedData.map(item => item.oil);
      const dataset2 = sortedData.map(item => item.water);
  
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
      });
    }, [trigger, startDate, endDate, granularity, data]);
  */
  //  อัปเดตธีมเมื่อเปลี่ยนโหมดสี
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
// Generate chart data based on props
/*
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
}, [trigger])*/

/*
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
            callback: (value) => value.toLocaleString(),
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
*/