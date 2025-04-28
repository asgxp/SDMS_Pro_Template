/* eslint-disable prettier/prettier */
const usersData = [
  {id: 0, CODE: '001', USERNAME: 'admin', PASSWORD: '112233' , NAME: 'หนึ่ง สกุลหนึ่ง', BRANCH: 'สาขาบางจาก เพลินจิต', EMAIL: 'admin@aspetroleum.co.th' , PHONE: '081-234-5678', DEPARTMENT: 'Admin' , LEVEL: 'Admin', EDIT: 'Pending' },
  {id: 1, CODE: '002', USERNAME: 'somchai.jaidee', PASSWORD: 'apple123' , NAME: 'สมชาย ใจดี', BRANCH: 'สาขาปตท.สุขุมวิท',EMAIL: 'somchai.jaidee@email.com' , PHONE: '082-345-6789', DEPARTMENT: 'คลังสินค้า' , LEVEL: 'User', EDIT: 'Active' },
  {id: 2, CODE: '003', USERNAME: 'somying.jingjai', PASSWORD: 'banana456' , NAME: 'สมหญิง จริงใจ', BRANCH: 'สาขาเชลล์ สีลม',EMAIL: 'somying.jingjai@email.com' , PHONE: '083-456-7890', DEPARTMENT: 'ขนส่ง' , LEVEL: 'User', EDIT: 'Banned' },
  {id: 3, CODE: '004', USERNAME: 'wichai.mankong', PASSWORD: 'cherry789' , NAME: 'วิชัย มั่นคง', BRANCH: 'สาขาเอสโซ่ พระราม9',EMAIL: 'wichai.mankong@email.com' , PHONE: '084-567-8901', DEPARTMENT: 'ซ่อมบำรุง' , LEVEL: 'User', EDIT: 'Inactive' },
  {id: 4, CODE: '005', USERNAME: 'suda.suayngam', PASSWORD: 'doggy000' , NAME: 'สุดา สวยงาม', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง',EMAIL: 'suda.suayngam@email.com' , PHONE: '085-678-9012', DEPARTMENT: 'ลานตู้' , LEVEL: 'Technician', EDIT: 'Pending' },
  {id: 5, CODE: '006', USERNAME: 'chatri.meechai', PASSWORD: 'elephant111' , NAME: 'ชาตรี มีชัย', BRANCH: 'สาขาปตท.สุขุมวิท',EMAIL: 'chatri.meechai@email.com' , PHONE: '091-123-4567', DEPARTMENT: 'ความปลอดภัย' , LEVEL: 'Technician', EDIT: 'Active' },
  {id: 6, CODE: '007', USERNAME: 'jitra.paplearn', PASSWORD: 'flower222' , NAME: 'จิตรา พาเพลิน', BRANCH: 'สาขาบางจาก เพลินจิต',EMAIL: 'jitra.paplearn@email.com' , PHONE: '092-234-5678', DEPARTMENT: 'โลจิสติกส์' , LEVEL: 'User', EDIT: 'Active' },
  {id: 7, CODE: '008', USERNAME: 'decha.glahaan', PASSWORD: 'guitar333' , NAME: 'เดชา กล้าหาญ', BRANCH: 'สาขาเชลล์ สีลม',EMAIL: 'decha.glahaan@email.com' , PHONE: '093-345-6789', DEPARTMENT: 'โลจิสติกส์' , LEVEL: 'User', EDIT: 'Banned' },
  {id: 8, CODE: '009', USERNAME: 'daranee.meesuk', PASSWORD: 'honey444' , NAME: 'ดารณี มีสุข', BRANCH: 'สาขาเอสโซ่ พระราม9',EMAIL: 'daranee.meesuk@email.com' , PHONE: '094-456-7890', DEPARTMENT: 'ความปลอดภัย' , LEVEL: 'SuperUser', EDIT: 'Inactive' },
  {id: 9, CODE: '010', USERNAME: 'tanakorn.ramruay', PASSWORD: 'island555' , NAME: 'ธนากร ร่ำรวย', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง',EMAIL: 'tanakorn.ramruay@email.com' , PHONE: '095-567-8901', DEPARTMENT: 'ซ่อมบำรุง' , LEVEL: 'Technician', EDIT: 'Pending' },
  {id: 10, CODE: '011', USERNAME: 'naree.jaiyen', PASSWORD: 'jungle666' , NAME: 'นารี ใจเย็น', BRANCH: 'สาขาปตท.สุขุมวิท',EMAIL: 'naree.jaiyen@email.com' , PHONE: '096-678-9012', DEPARTMENT: 'คลังสินค้า' , LEVEL: 'SuperUser', EDIT: 'Active' },
  {id: 11, CODE: '012', USERNAME: 'bancha.kenggla', PASSWORD: 'kitten777' , NAME: 'บัญชา เก่งกล้า', BRANCH: 'สาขาบางจาก เพลินจิต',EMAIL: 'bancha.kenggla@email.com' , PHONE: '097-789-0123', DEPARTMENT: 'ซ่อมบำรุง' , LEVEL: 'SuperUser', EDIT: 'Active' },
  {id: 12, CODE: '013', USERNAME: 'buthaba.wanchan', PASSWORD: 'lemon888' , NAME: 'บุษบา หวานฉ่ำ', BRANCH: 'สาขาเชลล์ สีลม',EMAIL: 'buthaba.wanchan@email.com' , PHONE: '098-890-1234', DEPARTMENT: 'ขนส่ง' , LEVEL: 'User', EDIT: 'Banned' },
  {id: 13, CODE: '014', USERNAME: 'prawit.chaladlum', PASSWORD: 'monkey999' , NAME: 'ประวิทย์ ฉลาดล้ำ', BRANCH: 'สาขาเอสโซ่ พระราม9',EMAIL: 'prawit.chaladlum@email.com' , PHONE: '099-901-2345', DEPARTMENT: 'ขนส่ง' , LEVEL: 'Technician', EDIT: 'Inactive' },
  {id: 14, CODE: '015', USERNAME: 'preeya.aree', PASSWORD: 'orange1010' , NAME: 'ปรียา อารี', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง',EMAIL: 'preeya.aree@email.com' , PHONE: '086-123-4567', DEPARTMENT: 'คลังสินค้า' , LEVEL: 'User', EDIT: 'Pending' },
  {id: 15, CODE: '016', USERNAME: 'pongsatorn.jaikwang', PASSWORD: 'parrot1212' , NAME: 'พงศธร ใจกว้าง', BRANCH: 'สาขาปตท.สุขุมวิท',EMAIL: 'pongsatorn.jaikwang@email.com' , PHONE: '087-234-5678', DEPARTMENT: 'ความปลอดภัย' , LEVEL: '1', EDIT: 'Active' },
  {id: 16, CODE: '017', USERNAME: 'pimjai.sukjai', PASSWORD: 'rabbit1313' , NAME: 'พิมพ์ใจ สุขใจ', BRANCH: 'สาขาบางจาก เพลินจิต',EMAIL: 'pimjai.sukjai@email.com' , PHONE: '088-345-6789', DEPARTMENT: 'ลานตู้' , LEVEL: 'Technician', EDIT: 'Active' },
  {id: 17, CODE: '018', USERNAME: 'manas.chanalert', PASSWORD: 'sunset1414' , NAME: 'มนัส ชนะเลิศ', BRANCH: 'สาขาเชลล์ สีลม',EMAIL: 'manas.chanalert@email.com' , PHONE: '089-456-7890', DEPARTMENT: 'ซ่อมบำรุง' , LEVEL: 'Technician', EDIT: 'Banned' },
  {id: 18, CODE: '019', USERNAME: 'maneerat.ngampit', PASSWORD: 'turtle1515' , NAME: 'มณีรัตน์ งามพิศ', BRANCH: 'สาขาเอสโซ่ พระราม9',EMAIL: 'maneerat.ngampit@email.com' , PHONE: '080-567-8901', DEPARTMENT: 'ลานตู้' , LEVEL: 'SuperUser', EDIT: 'Inactive' },
  {id: 19, CODE: '020', USERNAME: 'yongyut.kreangkrai', PASSWORD: 'violet1616' , NAME: 'ยงยุทธ เกรียงไกร', BRANCH: 'สาขาคาลเท็กซ์ เจริญกรุง',EMAIL: 'yongyut.kreangkrai@email.com' , PHONE: '091-678-9012', DEPARTMENT: 'ขนส่ง' , LEVEL: 'User', EDIT: 'Pending' },
]


export default usersData

