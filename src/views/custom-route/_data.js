/* eslint-disable prettier/prettier */
const usersData = [
  {id: 0, CODE: '001', ROUTE: 'ไม่กำหนดเส้นทาง', DISTANCE: '0', EDIT: 'Pending' },
  {id: 1, CODE: '002', ROUTE: 'กรุงเทพมหานคร-นครพนม', DISTANCE: '730', EDIT: 'Active' },
  {id: 2, CODE: '003', ROUTE: 'นนทบุรี-สงขลา', DISTANCE: '960', EDIT: 'Banned' },
  {id: 3, CODE: '004', ROUTE: 'ปทุมธานี-ราชบุรี', DISTANCE: '120', EDIT: 'Inactive' },
  {id: 4, CODE: '005', ROUTE: 'สมุทรปราการ-แม่ฮ่องสอน', DISTANCE: '350', EDIT: 'Pending' },
  {id: 5, CODE: '006', ROUTE: 'นครปฐม-กระบี่', DISTANCE: '80', EDIT: 'Active' },
  {id: 6, CODE: '007', ROUTE: 'สมุทรสาคร-ระยอง', DISTANCE: '100', EDIT: 'Active' },
  {id: 7, CODE: '008', ROUTE: 'กรุงเทพมหานคร-ศรีสะเกษ', DISTANCE: '60', EDIT: 'Banned' },
  {id: 8, CODE: '009', ROUTE: 'นนทบุรี-ชุมพร', DISTANCE: '200', EDIT: 'Inactive' },
  {id: 9, CODE: '010', ROUTE: 'ปทุมธานี-พิษณุโลก', DISTANCE: '150', EDIT: 'Pending' },
  {id: 10, CODE: '011', ROUTE: 'สมุทรปราการ-สุพรรณบุรี', DISTANCE: '180', EDIT: 'Active' },
  {id: 11, CODE: '012', ROUTE: 'นครปฐม-หนองคาย', DISTANCE: '250', EDIT: 'Active' },
  {id: 12, CODE: '013', ROUTE: 'สมุทรสาคร-พัทลุง', DISTANCE: '90', EDIT: 'Banned' },
  {id: 13, CODE: '014', ROUTE: 'กรุงเทพมหานคร-ลพบุรี', DISTANCE: '50', EDIT: 'Inactive' },
  {id: 14, CODE: '015', ROUTE: 'นนทบุรี-สระแก้ว', DISTANCE: '130', EDIT: 'Pending' },
  {id: 15, CODE: '016', ROUTE: 'ปทุมธานี-บุรีรัมย์', DISTANCE: '160', EDIT: 'Active' },
  {id: 16, CODE: '017', ROUTE: 'สมุทรปราการ-ประจวบคีรีขันธ์', DISTANCE: '110', EDIT: 'Active' },
  {id: 17, CODE: '018', ROUTE: 'นครปฐม-แพร่', DISTANCE: '140', EDIT: 'Banned' },
  {id: 18, CODE: '019', ROUTE: 'สมุทรสาคร-พังงา', DISTANCE: '170', EDIT: 'Inactive' },
  {id: 19, CODE: '020', ROUTE: 'กรุงเทพมหานคร-สกลนคร', DISTANCE: '190', EDIT: 'Pending' },
  {id: 20, CODE: '021', ROUTE: 'นนทบุรี-ตราด', DISTANCE: '210', EDIT: 'Active' },
  {id: 21, CODE: '022', ROUTE: 'ปทุมธานี-พะเยา', DISTANCE: '230', EDIT: 'Active' },
  {id: 22, CODE: '023', ROUTE: 'สมุทรปราการ-สงขลา', DISTANCE: '260', EDIT: 'Banned' },
  {id: 23, CODE: '024', ROUTE: 'นครปฐม-ยโสธร', DISTANCE: '280', EDIT: 'Pending' },
  {id: 42, CODE: '043', ROUTE: 'สมุทรสาคร-เชียงราย', DISTANCE: '800', EDIT: 'Don\'t panic!' }
]


export default usersData;