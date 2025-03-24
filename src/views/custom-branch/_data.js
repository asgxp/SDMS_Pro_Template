/* eslint-disable prettier/prettier */
const usersData = [
  {id: 0, CODE: '001', NAME: 'สาขาปตท.สุขุมวิท', DESCRIPTION: 'ปั๊มน้ำมัน A...' , ADDRESS: '123 ถ.สุขุมวิท,กรุงเทพฯ', RECEIPT_HEAD: 'ใบเสร็จ A', RECEIPT_END: 'ใช้ใบเสร็จนี้เป็นส่วนลด 10 บาท สำหรับครั้งถัดไป' , SYSTEM: 'SDMS', NOZZLE: 'อนุญาตแก้ไข' , RESET: 'ไม่อนุญาต', CONTINUE: 'ไม่อนุญาต', NEWJOB: 'สั่งผ่าน Kiosk ได้', CONFIRM: 'รถ', CANCEL: 'ห้ามยกเลิกการเติม', MILES: 'ไม่จำเป็น', EXPIRE: '300' , EDIT: 'Pending' },
  {id: 1, CODE: '002', NAME: 'สาขาบางจาก เพลินจิต', DESCRIPTION: 'ปั๊มน้ำมัน B...' , ADDRESS: '456 ถ.เพลินจิต,กรุงเทพฯ', RECEIPT_HEAD: 'ใบเสร็จ B',RECEIPT_END: 'สะสม 10 ใบเสร็จ รับของแถมฟรี' , SYSTEM: 'POS', NOZZLE: 'อนุญาตแก้ไข' , RESET: 'ไม่อนุญาต',CONTINUE: 'อนุญาตเติมต่อ', NEWJOB: 'Admin เท่านั้น', CONFIRM: 'คนขับ', CANCEL: 'อนุญาตให้ยกเลิก', MILES: 'Admin', EXPIRE: '300' , EDIT: 'Active' },
  {id: 2, CODE: '003', NAME: 'สาขาเชลล์ สีลม', DESCRIPTION: 'ปั๊มน้ำมัน C...' , ADDRESS: '789 ถ.สีลม,กรุงเทพ', RECEIPT_HEAD: 'ใบเสร็จ C',RECEIPT_END: 'ขอให้เดินทางปลอดภัย' , SYSTEM: 'SDMS', NOZZLE: 'อนุญาตแก้ไข' , RESET: 'แตะบัตรเติมใหม่ได้',CONTINUE: 'อนุญาตเติมต่อ', NEWJOB: 'สั่งผ่าน Kiosk ได้', CONFIRM: 'รถ-คนขับ', CANCEL: 'อนุญาตให้ยกเลิก', MILES: 'ไม่จำเป็น', EXPIRE: '300' , EDIT: 'Banned' },
  {id: 3, CODE: '004', NAME: 'สาขาเอสโซ่ พระราม9', DESCRIPTION: 'ปั๊มน้ำมัน D...' , ADDRESS: '159 ถ.พระราม9,กรุงเทพฯ', RECEIPT_HEAD: 'ใบเสร็จ D',RECEIPT_END: 'กรุณาดับเครื่องยนต์ขณะเติมน้ำมัน' , SYSTEM: 'POS', NOZZLE: 'ไม่อนุญาต' , RESET: 'ไม่อนุญาต',CONTINUE: 'อนุญาตเติมต่อ', NEWJOB: 'Admin เท่านั้น', CONFIRM: 'คนขับ-รถ', CANCEL: 'ห้ามยกเลิกการเติม', MILES: 'คนขับ', EXPIRE: '300' , EDIT: 'Inactive' },
  {id: 4, CODE: '005', NAME: 'สาขาคาลเท็กซ์ เจริญกรุง', DESCRIPTION: 'ปั๊มน้ำมัน E...' , ADDRESS: '753 ถ.เจริญกรุง,กรุงเทพฯ', RECEIPT_HEAD: 'ใบเสร็จ E',RECEIPT_END: 'ห้ามใช้โทรศัพท์มือถือในพื้นที่เติมน้ำมัน' , SYSTEM: 'SDMS', NOZZLE: 'อนุญาตแก้ไข' , RESET: 'แตะบัตรเติมใหม่ได้',CONTINUE: 'ไม่อนุญาต', NEWJOB: 'สั่งผ่าน Kiosk ได้', CONFIRM: 'คนขับ', CANCEL: 'อนุญาตให้ยกเลิก', MILES: 'ไม่จำเป็น', EXPIRE: '300' , EDIT: 'Pending' },
]


export default usersData

