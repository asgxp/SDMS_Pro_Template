import React, { useState, useEffect, useMemo } from 'react'
import { useSelector } from 'react-redux'
import axiosInstance from '../../utils/axiosInstance'
import classNames from 'classnames'
import { useTranslation } from 'react-i18next'
import { format, parseISO, isValid } from 'date-fns';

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
import { useLoading } from '../../contexts/LoadingContext';


const Dashboard = () => {
  const { t } = useTranslation()
  const Nozzles = useSelector((state) => state.Nozzles) || []
  //const [selectedBranch, setSelectedBranch] = useState('ทุกสาขา')
  const { selectedBranch, setSelectedBranch, branchOptions } = useBranch(); // <--- ใช้ useBranch hook เพื่อเข้าถึง selectedBranch
  const [currentView, setCurrentView] = useState('VOLUME');

  // สำหรับ Truck Table
  const [truckSortBy, setTruckSortBy] = useState('usage')
  const [truckSortDirection, setTruckSortDirection] = useState('desc')
  const [totalTrucks, setTotalTrucks] = useState(0);
  // สำหรับ Employee Table
  const [employeeSortBy, setEmployeeSortBy] = useState('usage')
  const [employeeSortDirection, setEmployeeSortDirection] = useState('desc')
  const [truckOptions, setTruckOptions] = useState([]);
  const [selectedTruck, setSelectedTruck] = useState(null);
  const maintenanceThreshold = 100000

  const [monthlyUniqueTrucks, setMonthlyUniqueTrucks] = useState({});
  const [yearUniqueCount, setYearUniqueCount] = useState(0);

  const token = localStorage.getItem('auth_token')?.replace(/"/g, '');
  const currentYear = new Date().getFullYear();
  const [dailyFuelVolumes, setDailyFuelVolumes] = useState({});
  const [fuelTypeColors, setFuelTypeColors] = useState({});
  const [fuelBarColors, setFuelBarColors] = useState({});
  const [fuelData, setFuelData] = useState([])
  const [progressGroupExample1, setProgressGroupExample1] = useState([]);
  const [monthlyAvgFuelVolumes, setMonthlyAvgFuelVolumes] = useState({});
  const [monthlyTotals, setMonthlyTotals] = useState({});
  const [topTrucks, setTopTrucks] = useState([]);
  const [topEmployees, setTopEmployees] = useState([]);
  const [topTrucksYear, setTopTrucksYear] = useState([]);
  const [topEmployeesYear, setTopEmployeesYear] = useState([]);
  const [truckPieConfig, setTruckPieConfig] = useState({ data: {}, options: {} })
  const [employeePieConfig, setEmployeePieConfig] = useState({ data: {}, options: {} })
  const { setIsLoading } = useLoading();

  const getRankColor = (rankIndex) => {
    if (rankIndex === 0) return 'danger-gradient'      // Rank 1
    if (rankIndex === 1 || rankIndex === 2) return 'warning-gradient' // Rank 2–3
    if (rankIndex >= 3 && rankIndex <= 6) return 'success-gradient'   // Rank 4–7
    return 'info-gradient'  // Rank 8–10
  }



  const parseDate = (str) => {
    if (!str) return null
    // แทนที่ space ระหว่าง date กับ time ด้วย "T"
    let normalized = str.replace(' ', 'T')
    // ตัด microseconds ถ้ามี (เช่น ".509000")
    normalized = normalized.replace(/\.\d+$/, '')
    const d = new Date(normalized)
    return isNaN(d) ? null : d
  }

  useEffect(() => {
    const fetchAllFuelData = async () => {
      setIsLoading(true)
      try {
        const token = localStorage.getItem('auth_token')?.replace(/"/g, '')
        const now = new Date()
        const startDate = new Date(now.getFullYear(), now.getMonth() - 12, 1)

        const params = {
          InJobStatus: 'C,M',
          limit: 100000,
          TimeStart: startDate.toISOString(),
          TimeEnd: now.toISOString(),
        }
        if (selectedBranch !== 'ALL') params.Branch_Code = selectedBranch

        const res = await axiosInstance.get('/api/JobFueling/page', {
          params,
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        })

        setFuelData(res.data?.data || [])
      } catch (err) {
        console.error('Error fetching fuel data:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAllFuelData()
  }, [selectedBranch])


  // useEffect(() => {
  //   const fetchAllFuelData = async () => {
  //     setIsLoading(true)
  //     try {
  //       const token = localStorage.getItem('auth_token')?.replace(/"/g, '')
  //       const now = new Date()
  //       const startDate = new Date(now.getFullYear(), now.getMonth() - 12, 1)

  //       let allData = []
  //       let page = 1
  //       const limit = 1000
  //       let totalPages = 1

  //       do {
  //         const params = {
  //           InJobStatus: 'C,M',
  //           limit,
  //           page,
  //           TimeStart: startDate.toISOString(),
  //           TimeEnd: now.toISOString(),
  //         }
  //         if (selectedBranch !== 'ALL') params.Branch_Code = selectedBranch

  //         const res = await axiosInstance.get('/api/JobFueling/page', {
  //           params,
  //           headers: { Authorization: `Bearer ${token}` },
  //           withCredentials: true,
  //         })

  //         const data = res.data?.data || []
  //         allData = [...allData, ...data]

  //         // backend ควรส่ง total_pages กลับมา ถ้าไม่มีให้ตรวจจาก length ของ data
  //         totalPages = res.data?.total_pages || (data.length < limit ? page : page + 1)
  //         page++
  //       } while (page <= totalPages)

  //       setFuelData(allData)
  //     } catch (err) {
  //       console.error('Error fetching fuel data:', err)
  //     } finally {
  //       setIsLoading(false)
  //     }
  //   }

  //   fetchAllFuelData()
  // }, [selectedBranch])


  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const startOfYear = new Date(now.getFullYear(), 0, 1)

  const fuelDataMonth = useMemo(() =>
    fuelData.filter(d => {
      const date = parseDate(d.StatusNew_Time)
      return date && date >= startOfMonth && date <= now
    }), [fuelData]
  )

  const fuelDataYear = useMemo(() =>
    fuelData.filter(d => {
      const date = parseDate(d.StatusNew_Time)
      return date && date >= startOfYear && date <= now
    }), [fuelData]
  )

  const fuelDataLast7Days = useMemo(() => {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(now.getDate() - 7)
    return fuelData.filter(d => {
      const date = parseDate(d.StatusNew_Time)
      return date && date >= sevenDaysAgo && date <= now
    })
  }, [fuelData])

  // ------------------------------------------------------------
  // 3️⃣ Progress 7 วัน + Monthly Avg
  // ------------------------------------------------------------
  useEffect(() => {
    if (fuelData.length === 0) return

    const getFuelName = (name) => (!name || name === 'null' ? 'External_Branch' : name)
    const fuelColors = ['#39f', '#dc3545', '#198754']
    const barColors = ['info-gradient', 'danger-gradient', 'success-gradient']

    const fuelTypeMap = {}
    const fuelBarColorsMap = {}
    let colorIndex = 0

    fuelData.forEach(item => {
      const fuelName = getFuelName(item.FuelGrade_Name)
      if (!fuelTypeMap[fuelName]) {
        fuelTypeMap[fuelName] = {
          color: fuelColors[colorIndex] || '#' + Math.floor(Math.random() * 16777215).toString(16),
        }
        fuelBarColorsMap[fuelName] =
          barColors[colorIndex] ||
          (['info', 'danger', 'success', 'warning'][Math.floor(Math.random() * 4)] + '-gradient')

        colorIndex++
      }
    })

    const dailyVolumes = {}
    Object.keys(fuelTypeMap).forEach(type => dailyVolumes[type] = Array(7).fill(0))

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(now.getDate() - (i + 1))
      return d.toISOString().split('T')[0]
    }).reverse()

    last7Days.forEach((dateStr, i) => {
      fuelDataLast7Days.forEach(item => {
        const itemDateStr = item.StatusNew_Time.split(' ')[0]
        const fuelName = getFuelName(item.FuelGrade_Name)
        if (itemDateStr === dateStr) {
          dailyVolumes[fuelName][i] += Number(item.Volume) || 0
        }
      })
    })

    const total7Days = Object.values(dailyVolumes).flat().reduce((a, b) => a + b, 0)
    const dayNames = last7Days.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'long' }))

    const progressData = dayNames.map((title, i) => {
      const item = { title }
      Object.keys(dailyVolumes).forEach(type => {
        const value = dailyVolumes[type][i]
        item[`value_${type}`] = value
        item[`percent_${type}`] = total7Days ? (value / total7Days) * 100 : 0
      })
      return item
    })

    // ✅ Monthly avg และ total
    const daysSinceMonthStart = now.getDate()
    const monthlyAvgVolumes = {}
    const monthlyTotalsLocal = {}

    Object.keys(fuelTypeMap).forEach(type => {
      const total = fuelDataMonth.reduce((sum, item) => {
        const d = parseDate(item.StatusNew_Time)
        const fuelName = getFuelName(item.FuelGrade_Name)
        if (d >= startOfMonth && d <= now && fuelName === type) {
          return sum + Number(item.Volume) || 0
        }
        return sum
      }, 0)
      monthlyAvgVolumes[type] = Math.round(total / daysSinceMonthStart)
      monthlyTotalsLocal[type] = total
    })

    setDailyFuelVolumes(dailyVolumes)
    setFuelTypeColors(Object.fromEntries(Object.entries(fuelTypeMap).map(([k, v]) => [k, v.color])))
    setFuelBarColors(fuelBarColorsMap)
    setProgressGroupExample1(progressData)
    setMonthlyAvgFuelVolumes(monthlyAvgVolumes)
    setMonthlyTotals(monthlyTotalsLocal)
  }, [fuelDataLast7Days, fuelDataMonth])

  // ------------------------------------------------------------
  // 4️⃣ Truck unique รายเดือน (ทั้งปี)
  // ------------------------------------------------------------
  useEffect(() => {
    if (fuelDataYear.length === 0) return

    const truckSetByMonth = {}
    const trucksYearSet = new Set()
    for (let m = 0; m < 12; m++) {
      const key = `${now.getFullYear()}-${String(m + 1).padStart(2, '0')}`
      truckSetByMonth[key] = new Set()
    }

    fuelDataYear.forEach(item => {
      const date = parseDate(item.StatusNew_Time)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      truckSetByMonth[monthKey].add(item.Truck_Code)
      trucksYearSet.add(item.Truck_Code)
    })

    const monthlyUnique = {}
    Object.entries(truckSetByMonth).forEach(([month, set]) => {
      monthlyUnique[month] = set.size
    })

    setMonthlyUniqueTrucks(monthlyUnique)
    setYearUniqueCount(trucksYearSet.size)
  }, [fuelDataYear])

  // ------------------------------------------------------------
  // 5️⃣ Ranking (Top Truck / Employee + Pie)
  // ------------------------------------------------------------
  useEffect(() => {
    if (fuelDataMonth.length === 0 && fuelDataYear.length === 0) return

    const trucksMap = {}
    const empsMap = {}

    fuelDataMonth.forEach(item => {
      const t = item.Truck_Code
      if (!trucksMap[t]) {
        trucksMap[t] = { Truck_Name: item.Truck_Name, TruckType_Name: item.TruckType_Name, totalVolume: 0, totalAmount: 0 }
      }
      trucksMap[t].totalVolume += Number(item.Volume) || 0
      trucksMap[t].totalAmount += Number(item.Amount) || 0

      const e = item.Emp_Code
      if (!empsMap[e]) {
        empsMap[e] = { Emp_Name: item.Emp_Name, Dep_Name: item.Dep_Name, totalVolume: 0, totalAmount: 0 }
      }
      empsMap[e].totalVolume += Number(item.Volume) || 0
      empsMap[e].totalAmount += Number(item.Amount) || 0
    })

    const trucks = Object.values(trucksMap).sort((a, b) => b.totalVolume - a.totalVolume).slice(0, 10)
    const emps = Object.values(empsMap).sort((a, b) => b.totalVolume - a.totalVolume).slice(0, 10)

    const maxTruck = trucks[0]?.totalVolume || 1
    const maxEmp = emps[0]?.totalVolume || 1

    setTopTrucks(trucks.map(t => ({ ...t, percent: (t.totalVolume / maxTruck) * 100 })))
    setTopEmployees(emps.map(e => ({ ...e, percent: (e.totalVolume / maxEmp) * 100 })))

    // ---- Yearly Pie ----
    const trucksYearMap = {}
    const empsYearMap = {}

    fuelDataYear.forEach(item => {
      const tCode = item.Truck_Code
      if (!trucksYearMap[tCode]) trucksYearMap[tCode] = { name: item.Truck_Name, volume: 0, amount: 0 }
      trucksYearMap[tCode].volume += Number(item.Volume) || 0
      trucksYearMap[tCode].amount += Number(item.Amount) || 0

      const eCode = item.Emp_Code
      if (!empsYearMap[eCode]) empsYearMap[eCode] = { name: item.Emp_Name, volume: 0, amount: 0 }
      empsYearMap[eCode].volume += Number(item.Volume) || 0
      empsYearMap[eCode].amount += Number(item.Amount) || 0
    })

    setTopTrucksYear(Object.values(trucksYearMap).sort((a, b) => b.volume - a.volume).slice(0, 5))
    setTopEmployeesYear(Object.values(empsYearMap).sort((a, b) => b.volume - a.volume).slice(0, 5))
  }, [fuelDataMonth, fuelDataYear])
  // const getApi = async (selectedBranch, currentYear, page = 1) => {
  //   setIsLoading(true);
  //   try {
  //     const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

  //     // ดึงข้อมูล FuelConsumption
  //     const params = {
  //       InJobStatus: 'C,M',
  //       page,
  //       limit: 1000,
  //     };
  //     if (selectedBranch !== 'ALL') {
  //       params.Branch_Code = selectedBranch;
  //     }

  //     const fuelResponse = await axiosInstance.get('/api/JobFueling/page', {
  //       params,
  //       headers: { Authorization: `Bearer ${token}` },
  //       withCredentials: true,
  //     });

  //     return fuelResponse.data


  //   } catch (err) {
  //     console.error('Error fetching fuel data:', err);
  //   }
  //   finally {
  //     setIsLoading(false); //  โหลดเสร็จ
  //   }
  // }


  // useEffect(() => {
  //   const fetchFuelData = async () => {
  //     setIsLoading(true);
  //     try {
  //       const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
  //       const now = new Date();
  //       const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  //       const daysSinceMonthStart = now.getDate(); // จำนวนวันตั้งแต่วันที่ 1


  //       const getFuelName = (name) => {
  //         if (name === null || name === '' || name === 'null') return 'External_Branch';
  //         return name;
  //       };

  //       let page = 1
  //       let totalPages = 1
  //       let fuelData = []
  //       do {
  //         const api = await getApi(selectedBranch, currentYear, page)
  //         fuelData.push(...api.data)
  //         totalPages = api.total_pages
  //         page++
  //       } while (page <= totalPages)

  //       // filter branch
  //       const filteredFuel = selectedBranch !== 'ALL'
  //         ? fuelData.filter(item => item.Branch_Code === selectedBranch)
  //         : fuelData;

  //       // สร้าง Map ของ fuel type และสี
  //       const fuelTypeMap = {};
  //       const fuelColors = ['#39f', '#dc3545', '#198754']; // ฟ้า แดง เขียว
  //       const barColors = ['info-gradient', 'danger-gradient', 'success-gradient'];
  //       let colorIndex = 0;

  //       filteredFuel.forEach(item => {
  //         const fuelName = getFuelName(item.FuelGrade_Name);
  //         if (!fuelTypeMap[fuelName]) {
  //           fuelTypeMap[fuelName] = {
  //             color: fuelColors[colorIndex] || '#' + Math.floor(Math.random() * 16777215).toString(16),
  //           };

  //           fuelBarColors[fuelName] =
  //             barColors[colorIndex] || (['info', 'danger', 'success', 'warning'][Math.floor(Math.random() * 4)] + '-gradient');

  //           colorIndex++;
  //         }
  //       });



  //       // สร้าง last 7 days ย้อนหลัง (ไม่รวมวันนี้)
  //       const last7Days = Array.from({ length: 7 }, (_, i) => {
  //         const d = new Date();
  //         d.setDate(now.getDate() - (i + 1)); // i=0 -> yesterday
  //         return d.toISOString().split('T')[0];
  //       }).reverse(); // index 0 = วันล่าสุด

  //       // สร้าง dailyVolumes สำหรับ 7 วันย้อนหลัง
  //       const dailyVolumes = {};
  //       Object.keys(fuelTypeMap).forEach(type => {
  //         dailyVolumes[type] = Array(7).fill(0);
  //       });
  //       // console.log("last7Days", last7Days);
  //       // console.log("filteredFuel", filteredFuel);


  //       last7Days.forEach((dateStr, i) => {
  //         filteredFuel.forEach(item => {
  //           const itemDateStr = item.StatusNew_Time.split(' ')[0];
  //           const fuelName = getFuelName(item.FuelGrade_Name);


  //           if (itemDateStr === dateStr) {
  //             // console.log({
  //             //   itemDateStr, dateStr
  //             // });
  //             dailyVolumes[fuelName][i] += Number(item.Volume) || 0;
  //           }
  //         });
  //       });
  //       console.log("dailyVolumes", dailyVolumes);



  //       // สร้าง monthlyAvgVolumes
  //       const monthlyAvgVolumes = {};
  //       const monthlyTotalsLocal = {};
  //       Object.keys(fuelTypeMap).forEach(type => {

  //         const total = filteredFuel.reduce((sum, item) => {
  //           const d = parseDate(item.StatusNew_Time);
  //           const fuelName = getFuelName(item.FuelGrade_Name);

  //           if (d >= startOfMonth && d < now && fuelName === type) {
  //             return sum + Number(item.Volume) || 0;
  //           }
  //           return sum;
  //         }, 0);
  //         monthlyAvgVolumes[type] = Math.round(total / daysSinceMonthStart);
  //         monthlyTotalsLocal[type] = total
  //       });

  //       // สร้าง progressGroupExample1 dynamic
  //       const dayNames = last7Days.map(dateStr => {
  //         const d = new Date(dateStr);
  //         return d.toLocaleDateString('en-US', { weekday: 'long' }); // Mon, Tue ...
  //       });


  //       // 1. คำนวณ total ของทุก fuel type ทุกวัน (รวม 7 วัน)
  //       const total7Days = Object.keys(dailyVolumes).reduce((sum, type) => {

  //         return sum + dailyVolumes[type].reduce((a, b) => a + b, 0);
  //       }, 0);

  //       // 2. สร้าง progressGroupExample1
  //       const progressData = dayNames.map((title, i) => {
  //         const item = { title };
  //         Object.keys(dailyVolumes).forEach(type => {
  //           const value = dailyVolumes[type][i];
  //           item[`value_${type}`] = value;
  //           // percent = volume ของ fuel type วันนั้น / รวมทุก fuel type ทุกวัน * 100
  //           item[`percent_${type}`] = total7Days ? (value / total7Days) * 100 : 0;
  //         });
  //         return item;
  //       });

  //       setDailyFuelVolumes(dailyVolumes);
  //       setFuelTypeColors(Object.fromEntries(Object.entries(fuelTypeMap).map(([k, v]) => [k, v.color])));
  //       setFuelBarColors(fuelBarColors);
  //       setMonthlyAvgFuelVolumes(monthlyAvgVolumes);
  //       setMonthlyTotals(monthlyTotalsLocal);
  //       setProgressGroupExample1(progressData);

  //     } catch (err) {
  //       console.error('Error fetching fuel data:', err);
  //     }
  //     finally {
  //       setIsLoading(false); //  โหลดเสร็จ
  //     }
  //   };

  //   fetchFuelData();
  // }, [selectedBranch, currentYear]);


  // ... import ต่างๆ
  // ... state และ hooks ที่เกี่ยวข้อง

  // useEffect(() => {
  //   const fetchData = async () => {
  //     setIsLoading(true);
  //     const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
  //     try {
  //       // ดึงข้อมูลรถปัจจุบันก่อน
  //       const truckResponse = await axiosInstance.get("/api/Truck/page", {
  //         params: selectedBranch !== 'ALL' ? { Branch_Code: selectedBranch } : {},
  //         headers: { Authorization: `Bearer ${token}` },
  //         withCredentials: true,
  //       });
  //       let truckData = truckResponse.data.data || [];
  //       if (selectedBranch !== 'ALL') {
  //         truckData = truckData.filter(t => t.Branch_Code === selectedBranch);
  //       }

  //       const currentTruckCodes = new Set(truckData.map(truck => truck.Code));

  //       setTruckOptions(truckData.map(truck => ({
  //         label: truck.Name,
  //         value: truck.Code,
  //         type_name: truck.TruckType_Name,
  //         branch: truck.Branch_Code
  //       })));
  //       setTotalTrucks(truckData.length);

  //       // ดึงข้อมูลการใช้เชื้อเพลิงทั้งหมด
  //       const startOfYear = new Date(currentYear, 0, 1, 0, 0, 0);
  //       const now = new Date();
  //       const params = {
  //         InJobStatus: 'C,M',
  //         limit: 100000,
  //         TimeStart: startOfYear.toISOString(),
  //         TimeEnd: now.toISOString(),
  //       };
  //       if (selectedBranch !== 'ALL') {
  //         params.Branch_Code = selectedBranch;
  //       }

  //       const fuelResponse = await axiosInstance.get('/api/JobFueling/page', {
  //         params,
  //         headers: {
  //           'Content-Type': 'application/json',
  //           'Authorization': `Bearer ${token}`,
  //         },
  //         withCredentials: true,
  //       });
  //       const allFuelData = fuelResponse.data?.data || [];

  //       // กรองข้อมูลเฉพาะรถที่ยังมีอยู่ปัจจุบันในสาขา
  //       const filteredData = allFuelData.filter(item => currentTruckCodes.has(item.Truck_Code));

  //       // ประมวลผลข้อมูลที่ถูกกรองแล้ว
  //       const monthlyCounts = {};
  //       const trucksYearSet = new Set();
  //       for (let m = 0; m < 12; m++) {
  //         const monthKey = `${currentYear}-${String(m + 1).padStart(2, '0')}`;
  //         monthlyCounts[monthKey] = new Set();
  //       }

  //       filteredData.forEach(item => {
  //         const date = parseDate(item.StatusNew_Time);
  //         if (date.getFullYear() !== currentYear) return;
  //         const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  //         monthlyCounts[monthKey].add(item.Truck_Code);
  //         trucksYearSet.add(item.Truck_Code);
  //       });

  //       const monthlyUnique = {};
  //       for (const [month, truckSet] of Object.entries(monthlyCounts)) {
  //         monthlyUnique[month] = truckSet.size;
  //       }

  //       setMonthlyUniqueTrucks(monthlyUnique);
  //       setYearUniqueCount(trucksYearSet.size);

  //     } catch (err) {
  //       console.error('Error fetching data:', err);
  //     } finally {
  //       setIsLoading(false); //  โหลดเสร็จ
  //     }
  //   };

  //   fetchData();
  // }, [selectedBranch, currentYear]); // เพิ่ม currentYear เป็น dependency ด้วย
  useEffect(() => {
    const fetchTruckAndCompute = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      try {
        // ✅ 1. ดึงข้อมูลรถปัจจุบัน
        const truckResponse = await axiosInstance.get("/api/Truck/page", {
          params: selectedBranch !== 'ALL' ? { Branch_Code: selectedBranch } : {},
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        let truckData = truckResponse.data.data || [];
        if (selectedBranch !== 'ALL') {
          truckData = truckData.filter(t => t.Branch_Code === selectedBranch);
        }

        const currentTruckCodes = new Set(truckData.map(truck => truck.Code));

        setTruckOptions(truckData.map(truck => ({
          label: truck.Name,
          value: truck.Code,
          type_name: truck.TruckType_Name,
          branch: truck.Branch_Code,
        })));
        setTotalTrucks(truckData.length);

        // ✅ 2. ใช้ fuelData จาก state กลางแทน JobFueling ที่ fetch ซ้ำ
        const filteredData = fuelData.filter(item => currentTruckCodes.has(item.Truck_Code));

        const monthlyCounts = {};
        const trucksYearSet = new Set();
        for (let m = 0; m < 12; m++) {
          const monthKey = `${currentYear}-${String(m + 1).padStart(2, '0')}`;
          monthlyCounts[monthKey] = new Set();
        }

        filteredData.forEach(item => {
          const date = parseDate(item.StatusNew_Time);
          if (date.getFullYear() !== currentYear) return;
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          monthlyCounts[monthKey].add(item.Truck_Code);
          trucksYearSet.add(item.Truck_Code);
        });

        const monthlyUnique = {};
        for (const [month, truckSet] of Object.entries(monthlyCounts)) {
          monthlyUnique[month] = truckSet.size;
        }

        setMonthlyUniqueTrucks(monthlyUnique);
        setYearUniqueCount(trucksYearSet.size);

      } catch (err) {
        console.error('Error fetching truck data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    // ✅ จะรันเมื่อ branch หรือ fuelData เปลี่ยน
    if (fuelData.length > 0) {
      fetchTruckAndCompute();
    }
  }, [selectedBranch, currentYear, fuelData]);

  // useEffect(() => {
  //   const fetchRankingData = async () => {
  //     const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
  //     const now = new Date();
  //     const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  //     const startOfYear = new Date(now.getFullYear(), 0, 1);

  //     const params = {
  //       InJobStatus: 'C,M',
  //       limit: 100000,
  //     };
  //     if (selectedBranch !== 'ALL') {
  //       params.Branch_Code = selectedBranch;
  //     }

  //     const res = await axiosInstance.get('/api/JobFueling/page', {
  //       params,
  //       headers: { Authorization: `Bearer ${token}` },
  //       withCredentials: true,
  //     });
  //     const data = res.data?.data || [];

  //     // filter branch
  //     const filtered = selectedBranch !== 'ALL'
  //       ? data.filter(d => d.Branch_Code === selectedBranch)
  //       : data;

  //     // ---------------- Top 10 Trucks (month) ----------------
  //     const trucksMap = {};
  //     filtered.forEach(item => {
  //       const t = parseDate(item.StatusNew_Time);
  //       if (t >= startOfMonth && t <= now) {
  //         const code = item.Truck_Code;
  //         if (!trucksMap[code]) {
  //           trucksMap[code] = {
  //             Truck_Name: item.Truck_Name,
  //             TruckType_Name: item.TruckType_Name,
  //             totalVolume: 0,
  //             totalAmount: 0,
  //           };
  //         }
  //         trucksMap[code].totalVolume += Number(item.Volume) || 0;
  //         trucksMap[code].totalAmount += Number(item.Amount) || 0;
  //       }
  //     });

  //     let trucks = Object.values(trucksMap)
  //       .sort((a, b) => b.totalVolume - a.totalVolume)
  //       .slice(0, 10);

  //     const maxTruckVolume = trucks[0]?.totalVolume || 1;
  //     trucks = trucks.map(t => ({
  //       ...t,
  //       percent: (t.totalVolume / maxTruckVolume) * 100,
  //     }));

  //     setTopTrucks(trucks);

  //     // ---------------- Top 10 Employees (month) ----------------
  //     const empsMap = {};
  //     filtered.forEach(item => {
  //       const t = parseDate(item.StatusNew_Time);
  //       if (t >= startOfMonth && t <= now) {
  //         const code = item.Emp_Code;
  //         if (!empsMap[code]) {
  //           empsMap[code] = {
  //             Emp_Name: item.Emp_Name,
  //             Dep_Name: item.Dep_Name,
  //             totalVolume: 0,
  //             totalAmount: 0,
  //           };
  //         }
  //         empsMap[code].totalVolume += Number(item.Volume) || 0;
  //         empsMap[code].totalAmount += Number(item.Amount) || 0;
  //       }
  //     });

  //     let emps = Object.values(empsMap)
  //       .sort((a, b) => b.totalVolume - a.totalVolume)
  //       .slice(0, 10);

  //     const maxEmpVolume = emps[0]?.totalVolume || 1;
  //     emps = emps.map(e => ({
  //       ...e,
  //       percent: (e.totalVolume / maxEmpVolume) * 100,
  //     }));

  //     setTopEmployees(emps);

  //     // ---------------- Pie Chart Data (year) ----------------
  //     const trucksYearMap = {};
  //     const empsYearMap = {};
  //     filtered.forEach(item => {
  //       const t = parseDate(item.StatusNew_Time);
  //       if (t >= startOfYear && t <= now) {
  //         // trucks
  //         const tCode = item.Truck_Code;
  //         if (!trucksYearMap[tCode]) {
  //           trucksYearMap[tCode] = { name: item.Truck_Name, volume: 0, amount: 0 };
  //         }
  //         trucksYearMap[tCode].volume += Number(item.Volume) || 0;
  //         trucksYearMap[tCode].amount += Number(item.Amount) || 0;

  //         // employees
  //         const eCode = item.Emp_Code;
  //         if (!empsYearMap[eCode]) {
  //           empsYearMap[eCode] = { name: item.Emp_Name, volume: 0, amount: 0 };
  //         }
  //         empsYearMap[eCode].volume += Number(item.Volume) || 0;
  //         empsYearMap[eCode].amount += Number(item.Amount) || 0;
  //       }
  //     });

  //     const trucksYear = Object.values(trucksYearMap)
  //       .sort((a, b) => b[currentView.toLowerCase()] - a[currentView.toLowerCase()])
  //       .slice(0, 5);

  //     const empsYear = Object.values(empsYearMap)
  //       .sort((a, b) => b[currentView.toLowerCase()] - a[currentView.toLowerCase()])
  //       .slice(0, 5);

  //     setTopTrucksYear(trucksYear);
  //     setTopEmployeesYear(empsYear);
  //   };

  //   fetchRankingData();
  // }, [selectedBranch, currentView]);

  useEffect(() => {
    const pieColors = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa'];

    // ---- Truck Pie ----
    if (!topTrucksYear || topTrucksYear.length === 0) {
      setTruckPieConfig({
        data: {
          labels: [],
          datasets: [{ data: [], backgroundColor: [] }],
        },
        options: {},
      });
    } else {
      setTruckPieConfig({
        data: {
          labels: topTrucksYear.map(t => t.name),
          datasets: [
            {
              data: topTrucksYear.map(t =>
                currentView === 'AMOUNT' ? t.amount : t.volume
              ),
              backgroundColor: pieColors,
              borderColor: isDarkMode ? '#2b3035' : '#fff',
              borderWidth: 1,
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: { font: { size: 14 } },
            },
          },
        },
      });
    }

    // ---- Employee Pie ----
    if (!topEmployeesYear || topEmployeesYear.length === 0) {
      setEmployeePieConfig({
        data: {
          labels: [],
          datasets: [{ data: [], backgroundColor: [] }],
        },
        options: {},
      });
    } else {
      setEmployeePieConfig({
        data: {
          labels: topEmployeesYear.map(e => e.name),
          datasets: [
            {
              data: topEmployeesYear.map(e =>
                currentView === 'AMOUNT' ? e.amount : e.volume
              ),
              backgroundColor: pieColors,
              borderColor: isDarkMode ? '#2b3035' : '#fff',
              borderWidth: 1,
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: { font: { size: 14 } },
            },
          },
        },
      });
    }
  }, [topTrucksYear, topEmployeesYear, currentView]);



  const formattedNozzles = (Nozzles || []).map(n => {
    const mode = n.JobFueling?.OperationMode || ''
    const dose = Number(n.JobFueling?.Dose) || 0
    const volume = Number(n.Volume) || 0
    const amount = Number(n.Amount) || 0

    let dosePercent = 0
    if (mode.toLowerCase() === 'volume') {
      dosePercent = dose > 0 ? Math.min(100, (volume / dose) * 100) : 0
    } else if (mode.toLowerCase() === 'amount') {
      dosePercent = dose > 0 ? Math.min(100, (amount / dose) * 100) : 0
    }

    return {
      id: n.Ids,
      ID: n.ID,
      controllerCode: n.Controller_Code,
      tankCode: n.Tank_Code,
      tankName: n.Tank_Name,
      nozzleCode: n.Nozzles_Code,
      nozzleName: n.Nozzles_Name,
      dispenserCode: n.Dispenser_Code,
      dispenserName: n.Dispenser_Name,
      branch: n.Branch_Code,
      branchName: n.Branch_Name,
      price: n.Price,
      volume,
      amount,
      status: n.Nozzle_Status || n.Controller_Status,
      orderVolume: dose, // เก็บค่า dose จริง
      driver: n.JobFueling?.Emp_Name || '',
      truckNum: n.JobFueling?.Truck_Name || '',
      mode,
      confirm: n.JobFueling?.JobStatus || 0,
      dosePercent,   //  เอาไปใช้แทน fillPercent
      fuelType: n.FuelGrade_Name,
      totalVolume: n.TotalVolume,
      totalAmount: n.TotalAmount,
    }
  }).map(item => {
    const percent = (item.totalVolume / maintenanceThreshold * 100)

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

  // const maintenanceThreshold = 100000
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
    const percent = (item.totalVolume / maintenanceThreshold) * 100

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

  const filteredProgress = formattedNozzles.filter(
    item => selectedBranch === 'ALL' || item.branch === selectedBranch
  )
  const maintenanceWarning = filteredProgress.filter(item => item.percent >= 80).length
  const numberOfNozzle = filteredProgress.length

  // const dailyDieselVolumes = [985, 772, 1155, 431, 624, 335, 883];
  // const dailyGasolineVolumes = [750, 480, 1020, 560, 910, 320, 670];
  // const dailyFuelOilVolumes = [820, 390, 1100, 650, 990, 410, 730];
  // const totalDiesel = dailyDieselVolumes.reduce((sum, val) => sum + val, 0); // ผลรวมทั้งหมด
  // const totalGasoline = dailyGasolineVolumes.reduce((sum, val) => sum + val, 0); // ผลรวมทั้งหมด
  // const totalFuelOil = dailyFuelOilVolumes.reduce((sum, val) => sum + val, 0); // ผลรวมทั้งหมด
  // const last7Days = totalDiesel + totalGasoline + totalFuelOil

  // const progressGroupExample1 = [
  //   { title: t('Monday'), valueDiesel: `${dailyDieselVolumes[0].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[0].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[0].toLocaleString()} L` },
  //   { title: 'Tuesday', valueDiesel: `${dailyDieselVolumes[1].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[1].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[1].toLocaleString()} L` },
  //   { title: 'Wednesday', valueDiesel: `${dailyDieselVolumes[2].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[2].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[2].toLocaleString()} L` },
  //   { title: 'Thursday', valueDiesel: `${dailyDieselVolumes[3].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[3].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[3].toLocaleString()} L` },
  //   { title: t('Friday'), valueDiesel: `${dailyDieselVolumes[4].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[4].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[4].toLocaleString()} L` },
  //   { title: 'Saturday', valueDiesel: `${dailyDieselVolumes[5].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[5].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[5].toLocaleString()} L` },
  //   { title: 'Sunday', valueDiesel: `${dailyDieselVolumes[6].toLocaleString()} L`, valueGasoline: `${dailyGasolineVolumes[6].toLocaleString()} L`, valueFuelOil: `${dailyFuelOilVolumes[6].toLocaleString()} L` },
  // ]

  /*const progressGroupExample2 = [
    { title: t('male'), icon: cilUser, value: 53 },
    { title: t('female'), icon: cilUserFemale, value: 43 },
  ]
  */
  const allTruck = 120;
  const useTruck = 82;
  // const monthlyVolumes = [12, 24, 6, 32, 41, 33, 32, 8, 14, 24, 16, 27];
  // const progressGroupExample3 = [
  //   { title: t('January'), value: `${monthlyVolumes[0].toLocaleString()}` },
  //   { title: 'February', value: `${monthlyVolumes[1].toLocaleString()}` },
  //   { title: 'March', value: `${monthlyVolumes[2].toLocaleString()}` },
  //   { title: 'April', value: `${monthlyVolumes[3].toLocaleString()}` },
  //   { title: t('May'), value: `${monthlyVolumes[4].toLocaleString()}` },
  //   { title: 'June', value: `${monthlyVolumes[5].toLocaleString()}` },
  //   { title: 'July', value: `${monthlyVolumes[6].toLocaleString()}` },
  //   { title: 'August', value: `${monthlyVolumes[7].toLocaleString()}` },
  //   { title: t('September'), value: `${monthlyVolumes[8].toLocaleString()}` },
  //   { title: 'October', value: `${monthlyVolumes[9].toLocaleString()}` },
  //   { title: 'November', value: `${monthlyVolumes[10].toLocaleString()}` },
  //   { title: 'December', value: `${monthlyVolumes[11].toLocaleString()}` },
  // ].map((item, index) => ({
  //   ...item,
  //   percent: parseInt((monthlyVolumes[index] / totalTrucks) * 100),
  // }));
  const monthNames = [
    t('January'), t('February'), t('March'), t('April'), t('May'), t('June'),
    t('July'), t('August'), t('September'), t('October'), t('November'), t('December')
  ];

  const progressGroupExample3 = monthNames.map((monthName, index) => {
    const monthKey = `${currentYear}-${String(index + 1).padStart(2, '0')}`;
    const volume = monthlyUniqueTrucks[monthKey] || 0;

    return {
      title: monthName,
      value: volume.toLocaleString(),
      percent: totalTrucks ? Math.floor((volume / totalTrucks) * 100) : 0,
    };
  });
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
  // const truckPieConfig = generatePieChartConfig(truckRawChartData, isDarkMode, sortedTruckColors, currentView)
  // const employeePieConfig = generatePieChartConfig(employeeRawChartData, isDarkMode, sortedEmployeeColors, currentView)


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
    console.log("formattedNozzles", formattedNozzles)
    console.log("branchOptions", branchOptions)
    console.log("selectedBranch", selectedBranch)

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
      <WidgetsDropdown
        className="mb-4"
        selectedBranch={selectedBranch}
        currentYear={currentYear}
        fuelData={fuelData}
      />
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
                  date: new Date(currentYear, 0, 1),
                  formatParams: {
                    date: {
                      month: 'long', year: 'numeric'
                    },
                  },
                })}
                {' '}-{' '}
                {t('date', {
                  //date: maxDate, เอาไว้ใช้ตอนทำ Dynamic
                  date: new Date(currentYear, new Date().getMonth(), 1),
                  formatParams: {
                    date: {
                      month: 'long', year: 'numeric',
                    },
                  },
                })}
              </div>
            </CCol>
          </CRow>
          <MainChart
            selectedBranch={selectedBranch}
            dailyFuelVolumes={dailyFuelVolumes}
            fuelTypeColors={fuelTypeColors}
            monthlyAvgFuelVolumes={monthlyAvgFuelVolumes}
            fuelData={fuelData}
          />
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
                      <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
                        <CTooltip
                          content={
                            <>
                              {monthlyTotals &&
                                Object.entries(monthlyTotals).map(([type, total]) => {
                                  const fuelName =
                                    type === null || type === 'null' || type === '' ? 'External_Branch' : type
                                  return (
                                    <div key={fuelName}>
                                      <strong>{fuelName} : </strong>{total.toLocaleString()} L
                                    </div>
                                  )
                                })}
                            </>
                          }
                          placement="top"
                        >
                          <div>
                            <div className="text-body-secondary text-truncate small">
                              {t('Month To Date')}
                            </div>
                            <div className="fs-5 fw-semibold">
                              {Object.values(monthlyTotals)
                                .reduce((sum, total) => sum + total, 0)
                                .toLocaleString()} L
                            </div>
                          </div>
                        </CTooltip>
                      </div>
                    </CCol>

                    {/* <CCol xs={6}>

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
                              {t('Est. This Month')}
                            </div>
                            <div className="fs-5 fw-semibold">{(last7Days * 4).toLocaleString()} L</div>
                          </div>
                        </CTooltip>
                      </div>

                    </CCol> */}
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-primary py-1 px-3 mb-3">
                        <CTooltip
                          content={
                            <>
                              {Object.entries(monthlyAvgFuelVolumes).map(([type, avgVolume]) => {
                                const daysInMonth = new Date(currentYear, new Date().getMonth() + 1, 0).getDate();
                                const estVolume = avgVolume * daysInMonth;
                                const fuelName =
                                  type === null || type === 'null' || type === '' ? 'External_Branch' : type
                                return (
                                  <div key={fuelName}>
                                    <strong>{fuelName} : </strong>{estVolume.toLocaleString()} L
                                  </div>
                                )
                              })}
                            </>
                          }
                          placement="top"
                        >
                          <div>
                            <div className="text-body-secondary text-truncate small">
                              {t('Est. This Month')}
                            </div>
                            <div className="fs-5 fw-semibold">
                              {Object.values(monthlyAvgFuelVolumes)
                                .reduce((sum, avg) => {
                                  const daysInMonth = new Date(currentYear, new Date().getMonth() + 1, 0).getDate();
                                  return sum + avg * daysInMonth;
                                }, 0)
                                .toLocaleString()} L
                            </div>
                          </div>
                        </CTooltip>
                      </div>
                    </CCol>

                  </CRow>
                  <hr className="mt-0" />
                  {/* Legend คำอธิบายสี */}

                  {/* {progressGroupExample1.map((item, index) => (
                    <div className="progress-group" key={index}>
                      <div className="progress-group-header d-flex justify-content-between align-items-center">
                        <span>{item.title}</span>

                        <div className="d-flex gap-1 ms-auto">
                          <span className="d-inline-block border-start border-start-4 border-start-info px-1 text-nowrap" style={{ minWidth: '100px' }}>
                            <strong>{item.valueDiesel}</strong>
                          </span>
                          <span className="d-inline-block border-start border-start-4 border-start-danger px-1 text-nowrap" style={{ minWidth: '100px' }}>
                            <strong>{item.valueGasoline}</strong>
                          </span>
                          <span className="d-inline-block border-start border-start-4 border-start-success px-1 text-nowrap" style={{ minWidth: '100px' }}>
                            <strong>{item.valueFuelOil}</strong>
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
                   */}

                  {progressGroupExample1.map((item, index) => (
                    <div className="progress-group" key={index}>
                      {/* Header: วัน + volume แยกตาม fuel type */}
                      <div className="progress-group-header d-flex justify-content-between align-items-center">
                        <span>{item.title}</span>
                        <div className="d-flex gap-1 ms-auto">
                          {Object.keys(fuelTypeColors).map(type => (
                            <span
                              key={type}
                              className="d-inline-block px-1 text-nowrap"
                              style={{
                                minWidth: '100px',
                                borderLeft: `4px solid ${fuelTypeColors[type]}`, // <<< แก้ตรงนี้
                                fontWeight: '600'
                              }}
                            >
                              {item[`value_${type}`].toLocaleString()} L
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Progress bar แนวนอน (ไม่มีสี) */}
                      <div className="progress-group-bars">
                        <CProgress thin>
                          {Object.keys(fuelTypeColors).map(type => (
                            <CProgressBar
                              key={type}
                              value={item[`percent_${type}`]}       // ใช้ percent ของแต่ละ fuel type
                              color={fuelBarColors[type]}         // ใช้สีตาม legend
                            />
                          ))}
                        </CProgress>
                      </div>

                      {/* Legend แสดงเฉพาะวันสุดท้าย */}
                      {index === progressGroupExample1.length - 1 && (
                        <div className="d-flex gap-3 mb-2 mt-1">
                          {Object.keys(fuelTypeColors).map(type => (
                            <span key={type} className="d-flex align-items-center gap-1">
                              <span style={{
                                width: '12px',
                                height: '12px',
                                background: fuelTypeColors[type],
                                borderRadius: '50%'
                              }}></span>
                              {type}
                            </span>
                          ))}
                        </div>
                      )}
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
                        <div className="fs-5 fw-semibold">{(yearUniqueCount).toLocaleString()} <span className="text-body-secondary" style={{ fontSize: '15px' }}>({parseInt(yearUniqueCount / totalTrucks * 100)}%)</span></div>
                      </div>
                    </CCol>
                    <CCol xs={6}>
                      <div className="border-start border-start-4 border-start-success py-1 px-3 mb-3">
                        <div className="text-body-secondary text-truncate small">
                          {t('All Trucks')}
                        </div>
                        <div className="fs-5 fw-semibold">{totalTrucks}</div>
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
                        <div className="fs-5 fw-semibold">
                          {selectedBranch === 'ALL'
                            ? 'ALL'
                            : (branchOptions.find(item => item.value === selectedBranch)?.label || selectedBranch)
                          }
                        </div>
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
                          {t('Maintenance Warning (>=80%)')}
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
                {formattedNozzles
                  .filter(item => selectedBranch === 'ALL' || item.branch === selectedBranch)
                  .map((item, index, items) => (
                    <CCol
                      className={classNames({
                        'd-none d-xl-block': index + 1 === items.length,
                      })}
                      key={index}
                    >
                      <div className="text-body-secondary">{item.branchName}</div>
                      <div className="fw-semibold text-truncate">
                        Nozzle {item.nozzleName} (Dispenser {item.dispenserName})
                      </div>

                      <div className="text-truncate">
                        {item.totalVolume.toLocaleString()} L ({item.percent.toFixed(0)}%)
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
                <CCol style={{ width: '40%' }} className="text-center">
                  <div style={{ marginLeft: '40px', marginTop: '40px', position: 'relative', height: '350px', width: '80%' }}>
                    {truckPieConfig.data?.datasets?.[0]?.data?.length > 0 ? (
                      <CChartPie
                        data={truckPieConfig.data}
                        options={truckPieConfig.options}
                        style={{ height: '100%', width: '100%' }} // <- ให้เท่ากัน
                      />
                    ) : (
                      <div className="text-muted" style={{ paddingTop: '200px' }}>
                        No Data
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'center', marginTop: '40px', fontWeight: 600 }}>
                    {currentView === 'AMOUNT' ? 'Top 5 Trucks by Amount (฿)– Year to Date' : 'Top 5 Trucks by Volume (L)– Year to Date'}
                  </div>

                </CCol>

                <CCol style={{ width: '40%' }} className="text-center">
                  {/* <div style={{ position: 'relative', height: '550px', width: '100%' }}> */}
                  <div style={{ marginLeft: '40px', marginTop: '40px', position: 'relative', height: '350px', width: '80%' }}>
                    {employeePieConfig.data?.datasets?.[0]?.data?.length > 0 ? (
                      <CChartPie
                        data={employeePieConfig.data}
                        options={employeePieConfig.options}
                        style={{ height: '100%', width: '100%' }} // <- ให้เท่ากัน
                      />
                    ) : (
                      <div className="text-muted" style={{ paddingTop: '200px' }}>
                        No Data
                      </div>
                    )}
                  </div>
                  {/* <div style={{
                    position: 'absolute',
                    bottom: -35,
                    left: '50%', // ปรับเป็น 50% จะตรงกลาง
                    transform: 'translateX(-50%)',
                    fontWeight: 600,
                    marginBottom: '0px',
                  }}></div> */}
                  <div style={{ textAlign: 'center', marginTop: '40px', fontWeight: 600 }}>
                    {currentView === 'AMOUNT' ? 'Top 5 Employees by Amount (฿)– Year to Date' : 'Top 5 Employees by Volume (L)– Year to Date'}
                  </div>
                </CCol>
              </CRow>

              <br />
              <CRow className="mt-4">

                <CCol md={6}>
                  <p className="fw-bold text-dark fs-6 mb-3 mt-3 text-body">Top 10 Trucks by Fuel Consumption (L) – Month to Date</p>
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
                      {topTrucks.map((row, index) => (
                        <CTableRow key={index} style={{ fontSize: '15px' }}>
                          <CTableDataCell className="text-center fw-semibold">{index + 1}.</CTableDataCell>
                          <CTableDataCell><div>{row.Truck_Name}</div></CTableDataCell>
                          <CTableDataCell><div>{row.TruckType_Name}</div></CTableDataCell>
                          <CTableDataCell>
                            <div className="d-flex justify-content-between align-items-baseline text-nowrap">
                              <div className="fw-semibold">{row.percent.toFixed(1)}%</div>
                              <div className="text-body-secondary small ms-3">{row.totalVolume.toLocaleString()} L</div>
                            </div>
                            <CProgress thin color={getRankColor(index)} value={row.percent} />
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div>{row.totalAmount.toLocaleString()}</div>
                          </CTableDataCell>
                        </CTableRow>
                      ))}
                    </CTableBody>
                  </CTable>

                </CCol>

                <CCol md={6}>
                  <p className="fw-bold text-dark fs-6 mb-3 mt-3 text-body">Top 10 Employees by Fuel Consumption (L) – Month to Date</p>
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
                      {topEmployees.map((row, index) => (
                        <CTableRow key={index} style={{ fontSize: '15px' }}>
                          <CTableDataCell className="text-center fw-semibold">{index + 1}.</CTableDataCell>
                          <CTableDataCell><div>{row.Emp_Name}</div></CTableDataCell>
                          <CTableDataCell><div>{row.Dep_Name}</div></CTableDataCell>
                          <CTableDataCell>
                            <div className="d-flex justify-content-between align-items-baseline text-nowrap">
                              <div className="fw-semibold">{row.percent.toFixed(1)}%</div>
                              <div className="text-body-secondary small ms-3">{row.totalVolume.toLocaleString()} L</div>
                            </div>
                            <CProgress thin color={getRankColor(index)} value={row.percent} />
                          </CTableDataCell>
                          <CTableDataCell className="text-center">
                            <div>{row.totalAmount.toLocaleString()}</div>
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