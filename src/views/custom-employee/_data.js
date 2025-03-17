/* eslint-disable prettier/prettier */
const usersData = [
  {id: 0, CODE: '001', NAME: 'สมชาย ใจดี', DEPARTMENT: 'คลังสินค้า', TRUCK_NUM: 'หก5461', ID_CARD: '873D3213S', PIN: '314567', USERNAME: 'somchai', PASSWORD: 'Som234', EDIT: 'Pending'},
  {id: 1, CODE: '002', NAME: 'สุภาพร มั่นคง', DEPARTMENT: 'ขนส่ง', TRUCK_NUM: 'ฟห6546', ID_CARD: '5D6G44C78', PIN: '123456', USERNAME: 'supaporn', PASSWORD: 'Sup123', EDIT: 'Active'},
  {id: 2, CODE: '003', NAME: 'วิชัย ศรีสุข', DEPARTMENT: 'ซ่อมบำรุง', TRUCK_NUM: '32ปป4687', ID_CARD: 'BD68P2641', PIN: '654321', USERNAME: 'wichai', PASSWORD: 'Vic654', EDIT: 'Banned'},
  {id: 3, CODE: '004', NAME: 'จันทิมา พรหมมา', DEPARTMENT: 'ลานตู้', TRUCK_NUM: '44ปด9874', ID_CARD: 'DFC87DS89', PIN: '987654', USERNAME: 'chantima', PASSWORD: 'Cha987', EDIT: 'Inactive'},
  {id: 4, CODE: '005', NAME: 'เดชา กล้าหาญ', DEPARTMENT: 'ความปลอดภัย', TRUCK_NUM: 'หท4621', ID_CARD: '023OLA098', PIN: '456789', USERNAME: 'decha', PASSWORD: 'Dec456', EDIT: 'Pending'},
  {id: 5, CODE: '006', NAME: 'นารีรัตน์ รุ่งเรือง', DEPARTMENT: 'โลจิสติกส์', TRUCK_NUM: 'สท1354', ID_CARD: 'US30CU86V', PIN: '789456', USERNAME: 'nareerat', PASSWORD: 'Nar789', EDIT: 'Active'},
  {id: 6, CODE: '007', NAME: 'เอกชัย ชัยชนะ', DEPARTMENT: 'โลจิสติกส์', TRUCK_NUM: 'ทส4873', ID_CARD: '347KIG93C', PIN: '369258', USERNAME: 'ekachai', PASSWORD: 'Eka369', EDIT: 'Active'},
  {id: 7, CODE: '008', NAME: 'บุษบา มาลี', DEPARTMENT: 'ความปลอดภัย', TRUCK_NUM: '98อป3487', ID_CARD: 'CHD732CC7', PIN: '258369', USERNAME: 'butsaba', PASSWORD: 'But258', EDIT: 'Banned'},
  {id: 8, CODE: '009', NAME: 'ประวิทย์ สุขเกษม', DEPARTMENT: 'ลานตู้', TRUCK_NUM: 'หก4798', ID_CARD: 'XCZ974654', PIN: '159753', USERNAME: 'prawit', PASSWORD: 'Pra159', EDIT: 'Inactive'},
  {id: 9, CODE: '010', NAME: 'อรัญญา จันทร์เพ็ญ', DEPARTMENT: 'ซ่อมบำรุง', TRUCK_NUM: 'ผป4687', ID_CARD: '8VB7946CV', PIN: '357951', USERNAME: 'aranya', PASSWORD: 'Ara357', EDIT: 'Pending'},
  {id: 10, CODE: '011', NAME: 'สุรชัย พลอยงาม', DEPARTMENT: 'ขนส่ง', TRUCK_NUM: '98ผป9845', ID_CARD: 'NKL56UH46', PIN: '753159', USERNAME: 'surachai', PASSWORD: 'Sur753', EDIT: 'Active'},
  {id: 11, CODE: '012', NAME: 'วาสนา รัตนโกสินทร์', DEPARTMENT: 'คลังสินค้า', TRUCK_NUM: '21ปท3246', ID_CARD: '87SS79XJL', PIN: '951357', USERNAME: 'watsana', PASSWORD: 'Wat951', EDIT: 'Active'},
  {id: 12, CODE: '013', NAME: 'เกรียงไกร ไชโย', DEPARTMENT: 'ลานตู้', TRUCK_NUM: '97กห3215', ID_CARD: '21CXZ4654', PIN: '147258', USERNAME: 'kreangkrai', PASSWORD: 'Kre147', EDIT: 'Banned'},
  {id: 13, CODE: '014', NAME: 'พัชราภา เลิศล้ำ', DEPARTMENT: 'คลังสินค้า', TRUCK_NUM: '43อพ3487', ID_CARD: 'XC78941XC', PIN: '852963', USERNAME: 'patchrapa', PASSWORD: 'Pat852', EDIT: 'Inactive'},
  {id: 14, CODE: '015', NAME: 'ธนากร ทองดี', DEPARTMENT: 'ขนส่ง', TRUCK_NUM: 'ดร1346', ID_CARD: '67SDZX879', PIN: '369147', USERNAME: 'thanakorn', PASSWORD: 'Tha369', EDIT: 'Pending'},
  {id: 15, CODE: '016', NAME: 'สุมาลี มีทรัพย์', DEPARTMENT: 'ซ่อมบำรุง', TRUCK_NUM: 'ดก3246', ID_CARD: 'JNG792GF4', PIN: '741852', USERNAME: 'sumalee', PASSWORD: 'Sum741', EDIT: 'Active'},
  {id: 16, CODE: '017', NAME: 'สมเกียรติ ยิ่งยง', DEPARTMENT: 'ลานตู้', TRUCK_NUM: '87หก9431', ID_CARD: '8987BVGH9', PIN: '963258', USERNAME: 'somkiat', PASSWORD: 'Som963', EDIT: 'Active'},
  {id: 17, CODE: '018', NAME: 'อัจฉรา วงศ์วานิช', DEPARTMENT: 'คลังสินค้า', TRUCK_NUM: '97ปฟ1344', ID_CARD: '12BVGH4FG', PIN: '258147', USERNAME: 'atchara', PASSWORD: 'Atc258', EDIT: 'Banned'},
  {id: 18, CODE: '019', NAME: 'ชาญชัย ศรีเมือง', DEPARTMENT: 'คลังสินค้า', TRUCK_NUM: 'สว1354', ID_CARD: 'DFB78C987', PIN: '852369', USERNAME: 'chanchai', PASSWORD: 'Cha852', EDIT: 'Inactive'},
  {id: 19, CODE: '020', NAME: 'นงลักษณ์ สุขใจง', DEPARTMENT: 'ซ่อมบำรุง', TRUCK_NUM: 'มฝ3246', ID_CARD: '5CS5X6CV7', PIN: '369741', USERNAME: 'nonglak', PASSWORD: 'Non369', EDIT: 'Pending'},
  {id: 20, CODE: '021', NAME: 'พงษ์ศักดิ์ บุญช่วย', DEPARTMENT: 'ลานตู้', TRUCK_NUM: '57ดอ4675', ID_CARD: 'RT75463CV', PIN: '741963', USERNAME: 'pongsak', PASSWORD: 'Pon741', EDIT: 'Active'},
  {id: 21, CODE: '022', NAME: 'รัตนาภรณ์ เพชรน้ำงาม', DEPARTMENT: 'คลังสินค้า', TRUCK_NUM: '91ออ2465', ID_CARD: 'SD7CV9XD7', PIN: '147369', USERNAME: 'rattanaporn', PASSWORD: 'Rat147', EDIT: 'Active'},
  {id: 22, CODE: '023', NAME: 'สมบูรณ์ ทวีผล', DEPARTMENT: 'ขนส่ง', TRUCK_NUM: '95อป2346', ID_CARD: '9874XCV6X', PIN: '258741', USERNAME: 'somboon', PASSWORD: 'Som258', EDIT: 'Banned'},
  {id: 23, CODE: '024', NAME: 'อรุณี สว่างจิต', DEPARTMENT: 'ซ่อมบำรุง', TRUCK_NUM: 'ผป5462', ID_CARD: 'SDF456XCV', PIN: '369852', USERNAME: 'arunee', PASSWORD: 'Aru369', EDIT: 'Pending'},
  {id: 42, CODE: '043', NAME: 'วิโรจน์ เจริญศรี', DEPARTMENT: 'คลังสินค้า', TRUCK_NUM: 'ผฟ7898', ID_CARD: '98CVXD7FS', PIN: '987321', USERNAME: 'wirot', PASSWORD: 'Wir987', EDIT: 'Don\'t panic!'}
]


export default usersData

