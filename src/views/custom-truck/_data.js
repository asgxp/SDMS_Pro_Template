/* eslint-disable prettier/prettier */
const usersData = [
  {id: 0, CODE: '001', NAME: 'กด5498', TYPE: 'รถบรรทุก10ล้อ', LIMIT: '50',UNIT: 'L/DAY', FUEL: 'เบนซิน', BRANCH: 'สาขาปตท.สุขุมวิท', EDIT: 'Pending' ,MILES: '7000', DISTANCE: '11', ID_CARD: '654FD4C6' , PIN: '2568', FUEL_BRANCH: ['สาขาปตท.สุขุมวิท','สาขาบางจาก เพลินจิต']},
  {id: 1, CODE: '002', NAME: '87ปห6548', TYPE: 'รถปิคอัพ', LIMIT: '60',UNIT: 'L/DAY', FUEL: 'ดีเซล', BRANCH: 'สาขาบางจาก เพลินจิต', EDIT: 'Active' ,MILES: '5000', DISTANCE: '10', ID_CARD: '789CD012', PIN: '5678', FUEL_BRANCH: ['สาขาบางจาก เพลินจิต']},
  {id: 2, CODE: '003', NAME: 'บป9451', TYPE: 'รถบรรทุก8ล้อ', LIMIT: '900',UNIT: 'L/MONTH', FUEL: 'ดีเซล', BRANCH: 'สาขาเชลล์ สีลม', EDIT: 'Banned' ,MILES: '20000', DISTANCE: '9', ID_CARD: '345EF678', PIN: '9012', FUEL_BRANCH: ['สาขาเชลล์ สีลม','สาขาปตท.สุขุมวิท']},
  {id: 3, CODE: '004', NAME: '32หก3297', TYPE: 'รถบรรทุก10ล้อ', LIMIT: '1000',UNIT: 'L/MONTH', FUEL: 'ดีเซล', BRANCH: 'สาขาเอสโซ่ พระราม9', EDIT: 'Inactive' ,MILES: '10000', DISTANCE: '11', ID_CARD: '901GH234', PIN: '3456', FUEL_BRANCH: ['สาขาเอสโซ่ พระราม9']},
  {id: 4, CODE: '005', NAME: '12กก1234', TYPE: 'รถกระบะ', LIMIT: '55',UNIT: 'L/DAY', FUEL: 'เบนซิน', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง', EDIT: 'Pending' ,MILES: '5000', DISTANCE: '12', ID_CARD: '567IJ890', PIN: '7890', FUEL_BRANCH: ['สาขาคาลเท็กซ์ เจริญกรุง']},
  {id: 5, CODE: '006', NAME: 'ขข5678', TYPE: 'รถบรรทุก10ล้อ', LIMIT: '12000',UNIT: 'L/YEAR', FUEL: 'เบนซิน', BRANCH: 'สาขาปตท.สุขุมวิท', EDIT: 'Active' ,MILES: '4000', DISTANCE: '7', ID_CARD: '234KL567', PIN: '1122', FUEL_BRANCH: ['สาขาปตท.สุขุมวิท']},
  {id: 6, CODE: '007', NAME: 'คค9012', TYPE: 'รถบรรทุก6ล้อ', LIMIT: '45',UNIT: 'L/DAY', FUEL: 'ดีเซล', BRANCH: 'สาขาบางจาก เพลินจิต', EDIT: 'Active' ,MILES: '10000', DISTANCE: '5', ID_CARD: '890MN123', PIN: '3344', FUEL_BRANCH: ['สาขาบางจาก เพลินจิต']},
  {id: 7, CODE: '008', NAME: '46งง3456', TYPE: 'รถบรรทุก6ล้อ', LIMIT: '11000',UNIT: 'L/YEAR', FUEL: 'เบนซิน', BRANCH: 'สาขาเชลล์ สีลม', EDIT: 'Banned' ,MILES: '15000', DISTANCE: '8', ID_CARD: '456OP789', PIN: '5566', FUEL_BRANCH: ['สาขาเชลล์ สีลม','สาขาปตท.สุขุมวิท','สาขาบางจาก เพลินจิต']},
  {id: 8, CODE: '009', NAME: '95จจ7890', TYPE: 'รถกระบะ', LIMIT: '850',UNIT: 'L/MONTH', FUEL: 'เบนซิน', BRANCH: 'สาขาเอสโซ่ พระราม9', EDIT: 'Inactive' ,MILES: '12000', DISTANCE: '8', ID_CARD: '012QR345', PIN: '7788', FUEL_BRANCH: ['สาขาเอสโซ่ พระราม9','สาขาปตท.สุขุมวิท']},
  {id: 9, CODE: '010', NAME: '12ฉฉ1357', TYPE: 'รถบรรทุก8ล้อ', LIMIT: '70',UNIT: 'L/DAY', FUEL: 'ดีเซล', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง', EDIT: 'Pending' ,MILES: '10000', DISTANCE: '10', ID_CARD: '678ST901', PIN: '9900', FUEL_BRANCH: ['สาขาคาลเท็กซ์ เจริญกรุง']},
  {id: 10, CODE: '011', NAME: 'ชช2468', TYPE: 'รถบรรทุก10ล้อ', LIMIT: '14000',UNIT: 'L/YEAR', FUEL: 'เบนซิน', BRANCH: 'สาขาปตท.สุขุมวิท', EDIT: 'Active' ,MILES: '1000', DISTANCE: '9', ID_CARD: '345UV678', PIN: '2121', FUEL_BRANCH: ['สาขาปตท.สุขุมวิท']},
  {id: 11, CODE: '012', NAME: 'ซซ9135', TYPE: 'รถปิคอัพ', LIMIT: '10000',UNIT: 'L/YEAR', FUEL: 'ดีเซล', BRANCH: 'สาขาบางจาก เพลินจิต', EDIT: 'Active' ,MILES: '7000', DISTANCE: '9', ID_CARD: '901WX234', PIN: '4343', FUEL_BRANCH: ['สาขาบางจาก เพลินจิต']},
  {id: 12, CODE: '013', NAME: '49ฌฌ4680', TYPE: 'รถกระบะ', LIMIT: '70',UNIT: 'L/DAY', FUEL: 'เบนซิน', BRANCH: 'สาขาเชลล์ สีลม', EDIT: 'Banned' ,MILES: '6000', DISTANCE: '10', ID_CARD: '567YZ890', PIN: '6565', FUEL_BRANCH: ['สาขาเชลล์ สีลม']},
  {id: 13, CODE: '014', NAME: '10ญญ2579', TYPE: 'รถปิคอัพ', LIMIT: '50',UNIT: 'L/DAY', FUEL: 'ดีเซล', BRANCH: 'สาขาเอสโซ่ พระราม9', EDIT: 'Inactive' ,MILES: '3000', DISTANCE: '9', ID_CARD: '123AB456', PIN: '8787', FUEL_BRANCH: ['สาขาเอสโซ่ พระราม9','สาขาปตท.สุขุมวิท']},
  {id: 14, CODE: '015', NAME: '19ฎฎ1470', TYPE: 'รถบรรทุก8ล้อ', LIMIT: '1200',UNIT: 'L/MONTH', FUEL: 'เบนซิน', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง', EDIT: 'Pending' ,MILES: '7500', DISTANCE: '10', ID_CARD: '789CD012', PIN: '0909', FUEL_BRANCH: ['สาขาคาลเท็กซ์ เจริญกรุง,','สาขาปตท.สุขุมวิท','สาขาบางจาก เพลินจิต']},
  {id: 15, CODE: '016', NAME: 'ฏฏ3692', TYPE: 'รถบรรทุก10ล้อ', LIMIT: '750',UNIT: 'L/MONTH', FUEL: 'เบนซิน', BRANCH: 'สาขาปตท.สุขุมวิท', EDIT: 'Active' ,MILES: '10000', DISTANCE: '8', ID_CARD: '456EF789', PIN: '1357', FUEL_BRANCH: ['สาขาปตท.สุขุมวิท']},
  {id: 16, CODE: '017', NAME: 'ฐฐ5814', TYPE: 'รถบรรทุก6ล้อ', LIMIT: '40',UNIT: 'L/DAY', FUEL: 'ดีเซล', BRANCH: 'สาขาบางจาก เพลินจิต', EDIT: 'Active' ,MILES: '12500', DISTANCE: '9', ID_CARD: '012GH345', PIN: '2468', FUEL_BRANCH: ['สาขาบางจาก เพลินจิต']},
  {id: 17, CODE: '018', NAME: '14ฑฑ7036', TYPE: 'รถบรรทุก10ล้อ', LIMIT: '9500',UNIT: 'L/YEAR', FUEL: 'ดีเซล', BRANCH: 'สาขาเชลล์ สีลม', EDIT: 'Banned' ,MILES: '18000', DISTANCE: '10', ID_CARD: '678IJ901', PIN: '3690', FUEL_BRANCH: ['สาขาเชลล์ สีลม']},
  {id: 18, CODE: '019', NAME: 'ฒฒ9258', TYPE: 'รถบรรทุก8ล้อ', LIMIT: '800',UNIT: 'L/MONTH', FUEL: 'เบนซิน', BRANCH: 'สาขาเอสโซ่ พระราม9', EDIT: 'Inactive' ,MILES: '20000', DISTANCE: '10', ID_CARD: '234KL567', PIN: '1597', FUEL_BRANCH: ['สาขาเอสโซ่ พระราม9','สาขาปตท.สุขุมวิท']},
  {id: 19, CODE: '020', NAME: '16ณณ1369', TYPE: 'รถบรรทุก10ล้อ', LIMIT: '75',UNIT: 'L/DAY', FUEL: 'ดีเซล', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง', EDIT: 'Pending' ,MILES: '15000', DISTANCE: '11', ID_CARD: '54FC54S4' , PIN: '9145', FUEL_BRANCH: ['สาขาคาลเท็กซ์ เจริญกรุง']},
]


export default usersData

