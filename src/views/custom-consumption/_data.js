/* eslint-disable prettier/prettier */
const usersData = [
  {id: 0, CODE: '001', DATE: '2024/02/01, 12:05:06', BRANCH: 'สาขาปตท.สุขุมวิท', EMPLOYEE: 'สมชาย ใจดี', DEPARTMENT: 'คลังสินค้า', TRUCK: 'หก5461',TYPE: 'รถบรรทุก10ล้อ',MILES: '7000',CONS_RATE: '12' , ROUTE: 'ไม่กำหนดเส้นทาง', PRICE: '42.50', VOLUME: '50.00', AMOUNT: '2125.00', TOTAL_AMOUNT: '10625.00' },
  {id: 1, CODE: '002', DATE: '2024/02/01, 14:16:56', BRANCH: 'สาขาบางจาก เพลินจิต', EMPLOYEE: 'สุภาพร มั่นคง', DEPARTMENT: 'ขนส่ง', TRUCK: 'ฟห6546',TYPE: 'รถปิคอัพ',MILES: '5000',CONS_RATE: '9' , ROUTE: 'กรุงเทพมหานคร-นครพนม', PRICE: '44.00', VOLUME: '45.45', AMOUNT: '2000.00', TOTAL_AMOUNT: '19599.80'},
  {id: 2, CODE: '003', DATE: '2024/02/01, 16:23:34', BRANCH: 'สาขาเชลล์ สีลม', EMPLOYEE: 'วิชัย ศรีสุข', DEPARTMENT: 'ซ่อมบำรุง', TRUCK: '32ปป4687',TYPE: 'รถบรรทุก8ล้อ',MILES: '20000',CONS_RATE: '11' , ROUTE: 'ไม่กำหนดเส้นทาง', PRICE: '34.80', VOLUME: '80.00', AMOUNT: '2784.00', TOTAL_AMOUNT: '18444.00'},
  {id: 3, CODE: '004', DATE: '2024/02/15, 12:25:16', BRANCH: 'สาขาเอสโซ่ พระราม9', EMPLOYEE: 'จันทิมา พรหมมา', DEPARTMENT: 'ลานตู้', TRUCK: '44ปด9874',TYPE: 'รถบรรทุก10ล้อ',MILES: '10000',CONS_RATE: '8' , ROUTE: 'นนทบุรี-สงขลา', PRICE: '38.50', VOLUME: '60.00', AMOUNT: '2310.00', TOTAL_AMOUNT: '13860.00' },
  {id: 4, CODE: '005', DATE: '2024/02/15, 13:46:26', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง', EMPLOYEE: 'เดชา กล้าหาญ', DEPARTMENT: 'ความปลอดภัย', TRUCK: 'หท4621',TYPE: 'รถกระบะ',MILES: '5000',CONS_RATE: '10' , ROUTE: 'ปทุมธานี-ราชบุรี', PRICE: '38.00', VOLUME: '65.78', AMOUNT: '2500.00', TOTAL_AMOUNT: '15799.64' },
  {id: 5, CODE: '006', DATE: '2024/02/15, 14:50:54', BRANCH: 'สาขาปตท.สุขุมวิท', EMPLOYEE: 'นารีรัตน์ รุ่งเรือง', DEPARTMENT: 'โลจิสติกส์', TRUCK: 'สท1354',TYPE: 'รถบรรทุก10ล้อ',MILES: '4000',CONS_RATE: '9' , ROUTE: 'สมุทรปราการ-แม่ฮ่องสอน', PRICE: '38.52', VOLUME: '53.32', AMOUNT: '2053.88', TOTAL_AMOUNT: '18732.26' },
  {id: 6, CODE: '007', DATE: '2024/02/15, 16:13:06', BRANCH: 'สาขาบางจาก เพลินจิต', EMPLOYEE: 'เอกชัย ชัยชนะ', DEPARTMENT: 'โลจิสติกส์', TRUCK: 'ทส4873',TYPE: 'รถบรรทุก6ล้อ',MILES: '10000',CONS_RATE: '10' , ROUTE: 'นครปฐม-กระบี่', PRICE: '40.20', VOLUME: '69.18', AMOUNT: '2781.03', TOTAL_AMOUNT: '15248.64'},
  {id: 7, CODE: '008', DATE: '2024/03/17, 12:34:06', BRANCH: 'สาขาเชลล์ สีลม', EMPLOYEE: 'บุษบา มาลี', DEPARTMENT: 'ความปลอดภัย', TRUCK: '98อป3487',TYPE: 'รถบรรทุก6ล้อ',MILES: '15000',CONS_RATE: '12' , ROUTE: 'สมุทรสาคร-ระยอง', PRICE: '41.50', VOLUME: '57.19', AMOUNT: '2373.38', TOTAL_AMOUNT: '9846.68'},
  {id: 8, CODE: '009', DATE: '2024/03/17, 19:05:06', BRANCH: 'สาขาเอสโซ่ พระราม9', EMPLOYEE: 'ประวิทย์ สุขเกษม', DEPARTMENT: 'ลานตู้', TRUCK: 'หก4798',TYPE: 'รถกระบะ',MILES: '12000',CONS_RATE: '9' , ROUTE: 'ไม่กำหนดเส้นทาง', PRICE: '37.87', VOLUME: '63.73', AMOUNT: '2413.45', TOTAL_AMOUNT: '8451.55'},
  {id: 9, CODE: '010', DATE: '2024/04/01, 17:05:07', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง', EMPLOYEE: 'อรัญญา จันทร์เพ็ญ', DEPARTMENT: 'ซ่อมบำรุง', TRUCK: 'ผป4687',TYPE: 'รถบรรทุก8ล้อ',MILES: '10000',CONS_RATE: '8' , ROUTE: 'กรุงเทพมหานคร-ศรีสะเกษ', PRICE: '40.22', VOLUME: '58.24', AMOUNT: '2342.41', TOTAL_AMOUNT: '10025.22'},
  {id: 11, CODE: '012', DATE: '2024/06/12, 15:05:09', BRANCH: 'สาขาบางจาก เพลินจิต', EMPLOYEE: 'สุรชัย พลอยงาม', DEPARTMENT: 'ขนส่ง', TRUCK: '98ผป9845',TYPE: 'รถบรรทุก10ล้อ',MILES: '1000',CONS_RATE: '11' , ROUTE: 'นนทบุรี-ชุมพร', PRICE: '35.60', VOLUME: '43.26' , AMOUNT: '1540.05' , TOTAL_AMOUNT: '6500.05'},
]


export default usersData

