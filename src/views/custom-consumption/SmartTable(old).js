import React, { useState, useEffect } from 'react';
import axiosInstance from '../../utils/axiosInstance'
import {
    CRow, CCol, CCard, CCardBody, CCardHeader, CButton, CModal, CModalHeader,
    CModalTitle, CModalBody, CModalFooter, CForm, CFormLabel, CFormInput, CFormSelect,
    CFormTextarea,
    CDateRangePicker
} from '@coreui/react-pro';
import SmartTableSelectableExample from './SmartTableSelectableExample';
import CIcon from '@coreui/icons-react';
import { cilX, cilIndustry, cilCheckAlt, cilBeaker, cilFilter, cilPrint } from '@coreui/icons';
//import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js
import { useAuth } from '../../hooks/useAuth.js'; // นำเข้า useAuth hook
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import { exportStyledExcel } from '../../utils/exportExcel'
import { format } from 'date-fns';
import { useSelector, useDispatch } from 'react-redux'

const SmartTable = () => {
    const todayNow = new Date();
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0)

    const [exportStart, setExportStart] = useState(todayMidnight);
    const [exportEnd, setExportEnd] = useState(todayNow);
    const [users, setUsers] = useState([]);

    const itemsPerPage = 10; // กำหนดจำนวนรายการต่อหน้า

    const handleGenerate = async () => {

        try {
            const config = {
                method: 'get',
                maxBodyLength: Infinity,
                url: `/api/JobFueling/page?page=1&limit=1000&TimeStart=${exportStart.toISOString()}&TimeEnd=${exportEnd.toISOString()}`,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + localStorage.getItem('auth_token')?.replace(/"/g, '')
                },
                withCredentials: true
            };



            const response = await axiosInstance.request(config);
            const apiData = response.data?.data || [];
            console.log(response.data)
            console.log("API Data:", apiData);
            // แปลงข้อมูลให้อยู่ในรูปแบบเดียวกับ usersData
            const formatted = apiData.map((item, index) => ({
                id: item.id,
                Branch_Name: item.Branch_Name || '',
                Emp_Name: item.Emp_Name || '',
                Truck_Name: item.Truck_Name || '',
                //Route_Name: item.Route_Name || '',
                StatusNew_Time: item.StatusNew_Time || '',
                //Dep_Name: item.Dep_Name || '',
                //TruckType_Name: item.TruckType_Name || '',
                Dose: item.Dose, //  เพิ่มตรงนี้
                OperationMode: item.OperationMode, //  เพิ่มตรงนี้
                Route_Name: item.Route_Name || '',
                Price: item.Price,
                Volume: item.Volume,
                Amount: item.Amount,
                MilesBefore: item.MilesBefore,
                Truck_KMPerLIT: item.Truck_KMPerLIT,
                EDIT: '',
            }));
            console.log(apiData);


            console.log("formatted:", formatted);
            setUsers(formatted);
        } catch (error) {
            console.error('API fetch error:', error);
        }
    }

    useEffect(() => {

        handleGenerate();
    }, []);
    const columns = [
        { header: 'id', key: 'id', width: 25 },
        { header: 'DATE', key: 'StatusNew_Time', width: 25 },
        { header: 'STATION', key: 'Branch_Name', width: 30 },
        { header: 'EMPLOYEE', key: 'Emp_Name', width: 25 },
        //{ header: 'DEPARTMENT', key: 'Dep_Name', width: 20 },
        { header: 'TRUCK', key: 'Truck_Name', width: 15 },
        //{ header: 'TYPE', key: 'TruckType_Name', width: 25 },
        { header: 'MILES(KM)', key: 'MilesBefore', width: 15 },
        { header: 'RATE(KM/L)', key: 'Truck_KMPerLIT', width: 15 },
        // { header: 'ROUTE', key: 'Route_Name', width: 35 },
        { header: 'PRICE(BAHT/L)', key: 'Price', width: 20 },
        { header: 'VOLUME(L)', key: 'Volume', width: 15 },
        { header: 'AMOUNT(BAHT)', key: 'Amount', width: 20 },
    ]
    const handleExport = async () => {
        const fileName = document.querySelector('strong').innerText.trim() + '.xlsx';
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(document.querySelector('strong').innerText.trim());

        // แถวว่างบนสุด
        worksheet.addRow([
            `Start: ${exportStart ? format(new Date(exportStart), 'yyyy/MM/dd HH:mm:ss') : ''}`,
            `End: ${exportEnd ? format(new Date(exportEnd), 'yyyy/MM/dd HH:mm:ss') : ''}`,
        ]);

        // เพิ่มหัวตารางด้วย manual row
        const headerRow = worksheet.addRow(columns.map(col => col.header));
        worksheet.columns = columns.map(col => ({
            key: col.key,
            width: col.width
        }));

        const start = exportStart ? new Date(exportStart) : null;
        const end = exportEnd ? new Date(exportEnd) : null;

        // ฟิลเตอร์ข้อมูลตามช่วงเวลา ถ้าไม่ได้เลือกให้ดึงทั้งหมด
        const filteredUsers = users.filter(user => {
            if (!start || !end) return true;

            const nowTime = new Date(user.StatusNew_Time);

            return (
                (nowTime >= start && nowTime <= end)
            );
        });

        [...filteredUsers].forEach(user => {
            const price = Number(user.Price) || 0;
            const volume = Number(user.Volume) || 0;
            const amount = price * volume; // คำนวณ AMOUNT

            const row = worksheet.addRow([
                user.id,
                user.StatusNew_Time,
                user.Branch_Name,
                user.Emp_Name,
                //user.Dep_Name,
                user.Truck_Name,
                //user.TruckType_Name,
                user.MilesBefore,
                user.Truck_KMPerLIT,
                // user.Route_Name,
                user.Price,
                user.Volume,
                amount.toFixed(2) // แสดง AMOUNT เป็นทศนิยม 2 ตำแหน่ง,
            ]);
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

    // ฟังก์ชันลบข้อมูล
    const deleteUser = (userId) => {
        setUsers(prevUsers => {
            const filteredUsers = prevUsers.filter(user => user.id !== userId);

            // คำนวณจำนวนหน้าหลังลบ
            const totalPagesAfterDelete = Math.ceil(filteredUsers.length / itemsPerPage);

            // ถ้าหน้าปัจจุบันเกินหน้าสูงสุด ให้ลด currentPage ลง 1
            setCurrentPage((prevPage) => {
                if (prevPage > totalPagesAfterDelete && prevPage > 1) {
                    return prevPage - 1;
                }
                return prevPage;
            });

            return filteredUsers;
        });
    };


    return (
        <CRow>
            <CCol xs={12}>
                <CCard className="mb-4" style={{ width: '1650px', margin: 'auto' }}>
                    <CCardHeader style={{ backgroundColor: '#225ec4', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <CIcon icon={cilFilter} customClassName="nav-icon" style={{ fontSize: '20px', width: '20px', height: '20px' }} />
                        <strong>FUEL COMSUMPTION REPORT</strong>
                    </CCardHeader>

                    <CCardBody>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px', marginTop: '10px', marginLeft: '-15px' }}>
                            <CFormLabel style={{ width: '140px', marginBottom: '0', textAlign: 'right', marginRight: '10px', marginLeft: '30px', fontWeight: '500' }}>DATE RANGE :</CFormLabel>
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
                        <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginLeft: '40px' }}>
                            <CButton style={{ width: "110px", backgroundColor: '#6e6e6e', color: 'white' }} onClick={handleExport}><CIcon icon={cilPrint} style={{ marginRight: '8px', fontSize: '20px', width: '20px', height: '20px' }} />Export</CButton>
                            <CButton onClick={handleGenerate} style={{ backgroundColor: '#5856D6', width: '120px', marginLeft: '10px' }}
                            >
                                <span style={{ color: '#FF7F00' }}>✚</span>
                                <span className="always-white-text">Generate</span>
                            </CButton>

                            {/*<CButton onClick={() => setVisible(true) }style={{ backgroundColor: '#5856D6'}}><span style={{ color: '#FF7F00' }}>✚</span> <span className="always-white-text">เพิ่มข้อมูล</span></CButton>*/}
                        </div>
                        <SmartTableSelectableExample
                            usersData={users}
                            setUsersData={setUsers}
                            //openEditModal={openEditModal}
                            onDelete={deleteUser}
                        />
                    </CCardBody>
                </CCard>
            </CCol>


        </CRow>
    );
};

export default SmartTable;