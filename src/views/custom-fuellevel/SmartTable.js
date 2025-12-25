import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import { useSelector, useDispatch } from 'react-redux'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import {
    CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
    CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
    CFormTextarea, CDateRangePicker, CTimePicker, CToaster, CToast, CToastHeader, CToastBody, CProgress, CProgressBar, CSpinner
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilCheckAlt, cilPaintBucket, cilBarChart, cilPrint, cilClipboard } from '@coreui/icons';
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { faLessThanEqual } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import MainChart from './MainChart'
import { format, parse } from 'date-fns';
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { v4 as uuidv4 } from 'uuid';
import { el } from 'date-fns/locale';
import { useTranslation } from 'react-i18next'


const baseURL = window._env_?.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE_URL;


const SmartTable = () => {
    const { t } = useTranslation()
    const todayNow = new Date();
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0)
    const { user } = useAuth();
    const [visible, setVisible] = useState(false);
    const [fuelLevelId, setFuelLevelId] = useState('');
    const [branchOptions, setBranchOptions] = useState([]);
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [tankOptions, setTankOptions] = useState([]);
    const [tankMax, setTankMax] = useState(50000);
    const [selectedTank, setSelectedTank] = useState(null);
    const [selectedFuel, setSelectedFuel] = useState(null);
    const [dateStart, setDateStart] = useState('');
    const [dateEnd, setDateEnd] = useState('');
    const [exportStart, setExportStart] = useState(todayMidnight);
    const [exportEnd, setExportEnd] = useState(todayNow);
    const [now, setNow] = useState('');
    const [oilL, setOilL] = useState('');
    const [oilP, setOilP] = useState('')
    const [waterL, setWaterL] = useState('')
    const [waterP, setWaterP] = useState('')
    const [temp, setTemp] = useState('');
    const [highAlarm, setHighAlarm] = useState('');
    const [highAlert, setHighAlert] = useState('');
    const [lowAlarm, setLowAlarm] = useState('');
    const [wHighAlarm, setWHighAlarm] = useState('');
    const [chartGranularity, setChartGranularity] = useState('hour');
    const [generateTrigger, setGenerateTrigger] = useState(false);
    const [users, setUsers] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const ApiBranch = useSelector((state) => state.ApiBranch)
    const controllerRef = useRef(null); // ref เก็บ AbortController
    const [filteredItems, setFilteredItems] = useState([]);

    useEffect(() => {

        setBranchOptions(ApiBranch)

    }, [ApiBranch])

    const handleBranchChange = async (branch) => {
        setSelectedBranch(branch);
        setSelectedTank(null);
        const token = localStorage.getItem("auth_token")?.replace(/"/g, '');

        try {
            const tankRes = await axiosInstance.get("/api/Tank/page", {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true,
            });

            const filteredTank = tankRes.data.data.filter(tank => tank.Branch_Code === branch.value);

            // map dropdown
            const tankOptions = filteredTank.map(tank => ({
                label: tank.Name,
                value: tank.Code,
                capacity: tank.Capacity
            }));
            setTankMax(filteredTank.length > 0 ? filteredTank[0].Capacity : 50000);
            setTankOptions(tankOptions);
        } catch (error) {
            console.error("Error loading tanks", error);
        }
    };

    const handleTankChange = (e) => {

        const selectedTankCode = e.target.value;
        const selected = tankOptions.find(t => t.value === selectedTankCode);
        setSelectedTank(selected || null); // เก็บ object ทั้งก้อน เช่น { label, value, capacity 

        if (selected) {
            setSelectedFuel({
                label: selected.FuelGrade_Name,
                value: selected.FuelGrade_Code,
            });
        } else {
            setSelectedFuel(null);
        }
    };

    // const handleGenerateData = async (page = 1) => {
    //     console.log("handleGenerateData page:", page);

    //     try {
    //         const timeStartUTC = new Date(exportStart.getTime() - exportStart.getTimezoneOffset() * 60000).toISOString();
    //         const timeEndUTC = new Date(exportEnd.getTime() - exportEnd.getTimezoneOffset() * 60000).toISOString();

    //         const config = {
    //             method: 'get',
    //             url: `/api/Probe/page?page=${page}&limit=1000&TimeStart=${timeStartUTC}&TimeEnd=${timeEndUTC}&interval=1`,
    //             headers: { 'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '') },
    //         };
    //         const response = await axiosInstance.request(config);
    //         const apiData = response.data?.data || [];
    //         console.log('URL:', config.url);
    //         console.log("response:", response);

    //         //console.log(exportStart, exportEnd.toISOString());

    //         const formatted = apiData.map((item) => ({
    //             id: item.id || '',
    //             Branch_Code: item.Branch_Code || '',
    //             Branch_Name: item.Branch_Name || '',
    //             Tank_Code: item.Tank_Code || '',
    //             Tank_Name: item.Tank_Name || '',
    //             Time: item.Time || '',
    //             OilL: item.OilL || '',
    //             OilP: item.OilP || '',
    //             WaterL: item.WaterL || '',
    //             WaterP: item.WaterP || '',
    //             Temp1: item.Temp1 || '',
    //             Price: item.Price || '',
    //             HeightAlarm: item.HeightAlarm || '',
    //             HeightAlert: item.HeightAlert || '',
    //             LowAlarm: item.LowAlarm || '',
    //             WaterAlarm: item.WaterAlarm || '',
    //             EDIT: '',
    //         }));

    //         return formatted;
    //     } catch (error) {
    //         console.error('Error loading paged data:', error);
    //     }
    // };

    let totalDuration = 0; // ตัวแปรเก็บเวลาสะสม
    const formatTimeLocal = (timeString) => {
        const userDate = new Date(timeString)
        //const localUserDate = new Date(userDate.getTime() + userDate.getTimezoneOffset() * 60000);
        const yyyy = userDate.getFullYear()
        const mm = String(userDate.getMonth() + 1).padStart(2, '0')
        const dd = String(userDate.getDate()).padStart(2, '0')
        const hh = String(userDate.getHours()).padStart(2, '0')
        const min = String(userDate.getMinutes()).padStart(2, '0')
        const ss = String(userDate.getSeconds()).padStart(2, '0')
        return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`
    }

    const [loading, setLoading] = useState(false);
    const [total, setTotal] = useState(null);   // จำนวนทั้งหมด
    const [loaded, setLoaded] = useState(0);    // จำนวนที่โหลดแล้ว
    const handleGenerateData1 = async (StartUTC = null) => {
        const startTime = performance.now(); // ⏱ เริ่มจับเวลา
        const data = [];
        setLoading(true);
        setTotal(null);
        setLoaded(0);
        if (StartUTC === null) {
            setUsers([]);
        }
        // const controller = new AbortController();
        // controllerRef.current = controller; // เก็บไว้เผื่อ cancel ทีหลัง
        StartUTC = StartUTC || exportStart;

        const timeStartUTC = StartUTC.toISOString();
        const timeEndUTC = exportEnd.toISOString();

        console.log("StartUTC:", StartUTC);
        console.log("exportEnd:", exportEnd);
        console.log("StartUTC ISO:", timeStartUTC);
        console.log("exportEnd ISO:", timeEndUTC);

        // หาเดือนถัดไป (วันที่ 1 ของเดือนใหม่)
        let nextMonth = new Date(StartUTC.getFullYear(), StartUTC.getMonth() + 1, 1)
        nextMonth.setMilliseconds(nextMonth.getMilliseconds() - 1); // ลบ 1 ms เพื่อให้ได้วันสุดท้ายของเดือนเดิม
        const timeEndUTC1 = new Date(nextMonth.getTime() - nextMonth.getTimezoneOffset() * 60000).toISOString();

        let timeEnd = timeEndUTC1 > timeEndUTC ? timeEndUTC : timeEndUTC1
        console.log({ timeStartUTC, timeEndUTC1, timeEndUTC, timeEnd });

        try {

            // const interval = (60 * 60 * 24)
            const interval = (IntervalSet(new Date(timeStartUTC), new Date(timeEnd))) // นาที
            const branchCode = selectedBranch?.value || '';
            const tankCode = selectedTank?.value || '';
            const res = await fetch(`${baseURL}/api/Probe?interval=${interval}&TimeStart=${timeStartUTC}&TimeEnd=${timeEnd}` +
                `&Branch_Code=${encodeURIComponent(branchCode)}&Tank_Code=${encodeURIComponent(tankCode)}`, {
                method: "GET",
                headers: {
                    // "Content-Type": "application/json",
                    "Authorization": 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
                },
                // credentials: "include" // สำคัญ ถ้า backend ต้องการ cookie
                // signal: controller.signal, // ⭐ บอก fetch ให้ cancel ได้
            });
            console.log("baseURL:", baseURL, "timeEnd", timeEnd);
            console.log("interval:", interval);
            console.log("branchcode:", encodeURIComponent(branchCode));
            console.log("tankcode:", encodeURIComponent(tankCode));
            console.log("timeStartUTC:", timeStartUTC)
            console.log("timeEnd:", timeEnd)

            if (!res.body) throw new Error("ไม่มี response body");

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });

                // แยกตาม delimiter
                const parts = buffer.split("\n--ASG--\n");

                for (let i = 0; i < parts.length - 1; i++) {
                    try {
                        const json = JSON.parse(parts[i]);

                        // ตั้งค่า total ครั้งแรกที่เจอ
                        if (total === null && json.total !== undefined) {
                            setTotal(json.total);
                        }
                        // console.log("json:", json);

                        const formatted = json.data.map((item) => {
                            // หา tank ที่ตรงกับ Probe record นี้
                            const tankInfo = tankOptions.find(t => t.value === item.Tank_Code)

                            const capacity = tankInfo?.capacity || 1
                            const oilL = Number(item.OilL) || 0
                            const waterL = Number(item.WaterL) || 0

                            return {
                                id: item.id || '',
                                Branch_Code: item.Branch_Code || '',
                                Branch_Name: item.Branch_Name || '',
                                Tank_Code: item.Tank_Code || '',
                                Tank_Name: item.Tank_Name || '',
                                Time: formatTimeLocal(item.Time) || '',
                                OilL: oilL,
                                Capacity: capacity,
                                OilP: (capacity > 0 ? (oilL / capacity) * 100 : 0).toFixed(2),
                                WaterL: waterL,
                                WaterP: (capacity > 0 ? (waterL / capacity) * 100 : 0).toFixed(2),
                                Temp1: item.Temp1 || '',
                                Price: item.Price || '',
                                HeightAlarm: item.HeightAlarm || '',
                                HeightAlert: item.HeightAlert || '',
                                LowAlarm: item.LowAlarm || '',
                                WaterAlarm: item.WaterAlarm || '',
                                EDIT: '',
                            }
                        })
                        // append ข้อมูลใหม่
                        // setUsers((prev) => [...prev, ...formatted]);
                        data.push(...formatted);

                        // อัปเดตจำนวนที่โหลดแล้ว
                        setLoaded((prev) => prev + json.data.length);
                    } catch (e) {
                        console.error("JSON parse error:", e);
                    }
                }

                buffer = parts[parts.length - 1]; // เก็บ chunk ที่ยังไม่ complete
            }

            // เผื่อ buffer เหลือ JSON สุดท้าย
            if (buffer.trim() !== "") {
                try {
                    const json = JSON.parse(buffer);

                    if (total === null && json.total !== undefined) {
                        setTotal(json.total);
                    }
                    setLoaded((prev) => prev + json.data.length);
                } catch (e) {
                    console.error("Final JSON parse error:", e);
                }
            }

        } catch (error) {
            console.error('Error loading paged data:', error);
        } finally {
            console.log("โหลดข้อมูลเสร็จสิ้น");
            setUsers((prev) => [...prev, ...data]);

            const endTime = performance.now();
            const duration = (endTime - startTime) / 1000; // sec
            totalDuration += duration; // รวมเวลาสะสม

            // แปลงเป็น นาที:วินาที
            const formatMinSec = (sec) => {
                const m = Math.floor(sec / 60);
                const s = Math.floor(sec % 60);
                return `${m}m ${s}s`;
            };
            console.log(`⏱ ใช้เวลา ${formatMinSec(duration)} (รอบนี้)`);
            console.log(`⏱ รวมทั้งหมด ${formatMinSec(totalDuration)}`);

            setLoading(false);
            setGenerateTrigger(prev => !prev);
            if (timeEndUTC1 < timeEndUTC) {
                setTimeout(() => {
                    handleGenerateData1(new Date(StartUTC.getFullYear(), StartUTC.getMonth() + 1, 1));
                }, 0);
            }
        }
    };

    // const handleTankChange = (e) => {
    //     const selectedTankCode = e.target.value;
    //     setSelectedTank(selectedTankCode);

    //     const selected = tankOptions.find(t => t.value === selectedTankCode);
    //     if (selected) {
    //         setSelectedFuel({
    //             label: selected.FuelGrade_Name,
    //             value: selected.FuelGrade_Code,
    //         });
    //     } else {
    //         setSelectedFuel(null);
    //     }
    // };

    const columns = [
        { header: 'id', key: 'id', width: 25 },
        { header: 'BRANCH', key: 'Branch_Name', width: 30 },
        { header: 'TANK', key: 'Tank_Name', width: 30 },
        { header: 'TIME', key: 'Time', width: 25 },
        { header: 'OIL(L)', key: 'OilL', width: 10 },
        { header: 'OIL(%)', key: 'OilP', width: 10 },
        { header: 'WATER(L)', key: 'WaterL', width: 13 },
        { header: 'WATER(%)', key: 'WaterP', width: 13 },
        { header: 'TEMP(C)', key: 'Temp1', width: 12 },
        { header: 'HIGH ALARM(L)', key: 'HeightAlarm', width: 18 },
        { header: 'HIGH ALERT(L)', key: 'HeightAlert', width: 17 },
        { header: 'LOW ALARM(L)', key: 'LowAlarm', width: 18 },
        { header: 'WATER HIGH ALARM(L)', key: 'WaterAlarm', width: 25 },
    ]
    const handleExport = async () => {
        if (!selectedBranch) {
            alert(t("Please select a branch before exporting."));
            return;
        }
        // ตรวจสอบ Tank
        if (!selectedTank) {
            alert(t("Please select a tank before exporting."));
            return;
        }
        const fileName = document.querySelector('strong').innerText.trim() + '.xlsx';
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(document.querySelector('strong').innerText.trim());

        // แถวว่างบนสุด
        worksheet.addRow([
            `BRANCH: ${selectedBranch ? selectedBranch.label : ''}`,
            // `TANK: ${selectedTank ? tankOptions.find(t => t.value === selectedTank)?.label : ''}`,
            `TANK: ${selectedTank ? selectedTank.label : ''}`,
            `Start: ${exportStart ? format(new Date(exportStart), 'yyyy/MM/dd HH:mm:ss') : ''}`,
            `End: ${exportEnd ? format(new Date(exportEnd), 'yyyy/MM/dd HH:mm:ss') : ''}`,
        ]);

        // เพิ่มหัวตารางด้วย manual row
        const headerRow = worksheet.addRow(columns.map(col => col.header));
        worksheet.columns = columns.map(col => ({
            key: col.key,
            width: col.width
        }));

        const dataToExport =
            filteredItems && filteredItems.length > 0
                ? filteredItems
                : users;

        const start = exportStart ? new Date(exportStart) : null;
        const end = exportEnd ? new Date(exportEnd) : null;

        const finalExportData = dataToExport.filter(user => {
            if (!start || !end) return true;
            const nowTime = new Date(user.Time);
            return nowTime >= start && nowTime <= end;
        });

        //ฟิลเตอร์ข้อมูลตามช่วงเวลา ถ้าไม่ได้เลือกให้ดึงทั้งหมด
        // const filteredUsers = users.filter(user => {
        //     if (!start || !end) return true;

        //     // const startTime = new Date(user.START);
        //     // const endTime = new Date(user.END);
        //     const nowTime = new Date(user.Time);

        //     return (
        //         /*(startTime >= start && startTime <= end) ||
        //         (endTime >= start && endTime <= end) ||*/
        //         (nowTime >= start && nowTime <= end)
        //     );
        // });

        finalExportData.reverse().forEach(user => {
            const highAlarm = parseFloat(user.HeightAlarm) || 0;
            const highAlert = parseFloat(user.HeightAlert) || 0;
            const lowAlarm = parseFloat(user.LowAlarm) || 0;
            const waterHighAlarm = parseFloat(user.WaterAlarm) || 0;
            const oilL = parseFloat(user.OilL) || 0;
            const waterL = parseFloat(user.WaterL) || 0;

            const isHighAlarm = oilL >= highAlarm;
            const isHighAlert = oilL >= highAlert;
            const isLowAlarm = oilL <= lowAlarm;
            const isWHighAlarm = waterL >= waterHighAlarm;

            const row = worksheet.addRow([
                user.id,
                user.Branch_Name,
                user.Tank_Name,
                user.Time,
                user.OilL,
                user.OilP,
                user.WaterL,
                user.WaterP,
                user.Temp1,
                user.HeightAlarm,
                user.HeightAlert,
                user.LowAlarm,
                user.WaterAlarm,
            ]);

            row.getCell(10).font = { color: { argb: isHighAlarm ? 'FFFF0000' : 'FF000000' } };
            row.getCell(11).font = { color: { argb: isHighAlert ? 'FFFFA500' : 'FF000000' } };
            row.getCell(12).font = { color: { argb: isLowAlarm ? 'FFFF0000' : 'FF000000' } };
            row.getCell(13).font = { color: { argb: isWHighAlarm ? 'FFFF0000' : 'FF000000' } };
        });

        worksheet.getRow(2).eachCell((cell) => {
            cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF225EC4' } };
            cell.alignment = { horizontal: 'center' };
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' },
            };
        });

        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber <= 2) return;
            row.eachCell((cell) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' },
                };
                cell.alignment = { vertical: 'middle', horizontal: 'left' };
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), fileName);
    };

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

            labels.push(label)
        }

        return labels
    }

    const handleGenerateClick = async () => {
        // ตรวจสอบ Branch
        if (!selectedBranch) {
            alert(t("Please select a branch before generating."));
            return;
        }

        // ตรวจสอบ Tank
        if (!selectedTank) {
            alert(t("Please select a tank before generating."));
            return;
        }

        // ตรวจสอบช่วงเวลา
        if (!exportStart || !exportEnd) {
            alert(t("Please select both start and end dates."));
            setUsers([]); // เคลียร์ข้อมูลเฉพาะกรณีนี้
            return;
        }

        const start = new Date(exportStart);
        const end = new Date(exportEnd);
        if (start > end) {
            alert(t("Start date must not be later than end date"));
            return;
        }

        // ดึงข้อมูลจาก API
        await handleGenerateData1();

        // ตั้งค่าความละเอียดของกราฟ
        const granularity = getChartGranularity(start, end);
        setChartGranularity(granularity);
    };

    const IntervalSet = (startDate, endDate) => {
        const diffMs = endDate - startDate;
        if (diffMs <= 1000 * 60 * 60 * 24) {
            return 1;
        } else if (diffMs >= 1000 * 60 * 60 * 24) {
            return 60;
        }
    }



    const getChartGranularity = (startDate, endDate) => {
        {
            const diffMs = endDate - startDate;
            const diffMinutes = diffMs / (1000 * 60);
            const diffHours = diffMs / (1000 * 60 * 60); // ชั่วโมง
            const diffDays = diffMs / (1000 * 60 * 60 * 24); // วัน

            if (diffHours <= 12) {
                return 'minute-1'; // ทุก 1 นาที
            } else if (diffHours <= 24) {
                return 'minute-5'; // ทุก 5 นาที
            } else if (diffDays <= 7) {
                return 'hour';     // รายชั่วโมง
            } else if (diffDays <= 30) {
                return 'day';      // รายวัน
            } else if (diffDays <= 183) { // 6 เดือน ≈ 183 วัน
                return 'day-7';     // รายสัปดาห์ (ช่วงละ 7 วัน)
            } else {
                return 'month';    // รายเดือน
            }
        };
    };

    const progress = total ? Math.round((loaded / total) * 100) : 0;

    return (
        <CRow>
            <CCol xs={12}>
                <CCard className="mb-4" style={{ width: '1650px', margin: 'auto' }}>
                    <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <CIcon icon={cilBarChart} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
                        <strong>{t('FUEL LEVEL REPORT')}</strong>
                    </CCardHeader>

                    <CCardBody>
                        <CForm style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', marginTop: '30px' }}>
                                <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('BRANCH :')}</CFormLabel>
                                <CFormSelect
                                    style={{ width: '220px', marginRight: '0px' }}
                                    value={selectedBranch?.value || ''}
                                    onChange={(e) => {
                                        const selectedBranch = branchOptions.find(opt => opt.value === e.target.value);
                                        if (selectedBranch) {
                                            handleBranchChange(selectedBranch); // ดึง dispenser ตาม CTL
                                        }
                                    }}
                                >
                                    <option value="" disabled>{t('Select Branch')}</option>
                                    {branchOptions.map((branch) => (
                                        <option key={branch.value} value={branch.value}>{branch.label}</option>
                                    ))}
                                </CFormSelect>
                                <CFormLabel style={{ width: '88px', marginBottom: '0', textAlign: 'right', marginRight: '10px', fontWeight: '500' }}>{t('TANK :')}</CFormLabel>
                                <CFormSelect value={selectedTank?.value || ''} onChange={handleTankChange} style={{ width: '235px', marginRight: '-20px' }} disabled={!selectedBranch} placeholder={t('Select Tank')}>
                                    <option value="" disabled={true}>{t('Select Tank')}</option>
                                    {tankOptions.map((tank) => (
                                        <option key={tank.value} value={tank.value}>
                                            {tank.label}
                                        </option>
                                    ))}
                                </CFormSelect>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
                                <CFormLabel style={{ width: '120px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '30px', fontWeight: '500' }}>{t('DATE RANGE :')}</CFormLabel>
                                <CDateRangePicker
                                    startDate={exportStart}
                                    endDate={exportEnd}
                                    onStartDateChange={(date) => setExportStart(date)}
                                    onEndDateChange={(date) => setExportEnd(date)}
                                    timepicker={true}
                                    portal={false}
                                    inputDateParse={(date) => parse(date, 'yyyy/MM/dd HH:mm:ss', new Date())}
                                    inputDateFormat={(date) => format(new Date(date), 'yyyy/MM/dd HH:mm:ss')}
                                    locale="th-TH"
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                                <CButton disabled={loading} style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white', marginLeft: '40px' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />{t('Export')}</CButton>
                                <CButton
                                    disabled={loading}
                                    onClick={handleGenerateClick}
                                    style={{ backgroundColor: '#198754', width: '120px', marginLeft: '10px', color: 'white' }}
                                >
                                    <CIcon icon={cilClipboard} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />
                                    <span className="always-white-text">{t('Generate')}</span>
                                </CButton>
                            </div>

                            <MainChart
                                startDate={exportStart}
                                endDate={exportEnd}
                                granularity={chartGranularity}
                                trigger={generateTrigger}
                                tankMax={tankMax}
                                data={users}
                            />
                        </CForm>

                        {/* ตำแหน่งแสดง Toast*/}
                        {/* <CToaster className="p-3" placement="top-end" push={toast} /> */}

                        <CToaster className="p-3" placement="top-center">
                            <CToast autohide={false} visible={loading}>
                                <CToastHeader >
                                    <span className="me-2" style={{ fontSize: '20px' }}>🚨</span>
                                    <div className="fw-bold me-auto">📡 loading data... {loaded}/{total ?? "?"} rows</div>
                                </CToastHeader>

                                <CToastBody>
                                    <CProgress className="mb-3">
                                        <CProgressBar value={progress}>{progress}%</CProgressBar>
                                    </CProgress>
                                </CToastBody>

                            </CToast>
                        </CToaster>

                        <SmartTableSelectableExample
                            usersData={users}
                            setUsersData={setUsers}
                            setFilteredItemsParent={setFilteredItems}
                        //openEditModal={openEditModal}
                        //onDelete={deleteUser}
                        />
                    </CCardBody>
                </CCard>
            </CCol>
        </CRow>
    );
};

export default SmartTable;