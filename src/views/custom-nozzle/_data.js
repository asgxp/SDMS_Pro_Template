/* eslint-disable prettier/prettier */
const usersData = [
  {id: 0, CODE: '001', NAME: 'ปั๊มน้ำมันเบนซิน 95 หัวจ่าย1', TANK: 'แทงค์น้ำมันเบนซิน 95', DISPENSER: 'DISPENSER#1' , CTL_CODE: 'CTL01', FILL_MODE: 'VOLUME' , AUTHORIZE_MODE: 'AUTO' , PUMP: '8', NOZZLE_AT: '1', EDIT: 'Pending'},
  {id: 1, CODE: '002', NAME: 'ปั๊มน้ำมันดีเซล หัวจ่าย2', TANK: 'แทงค์น้ำมันดีเซล', DISPENSER: 'DISPENSER#2' , CTL_CODE: 'CTL01', FILL_MODE: 'AMOUNT' , AUTHORIZE_MODE: 'NOZZLE' , PUMP: '3', NOZZLE_AT: '2', EDIT: 'Active'},
  {id: 2, CODE: '003', NAME: 'ปั๊มน้ำมันแก๊สโซฮอล์ 91 หัวจ่าย3', TANK: 'แทงค์น้ำมันแก๊สโซฮอล์ 91', DISPENSER: 'DISPENSER#3' , CTL_CODE: 'CTL02', FILL_MODE: 'VOLUME' , AUTHORIZE_MODE: 'IDLE' , PUMP: '9', NOZZLE_AT: '3', EDIT: 'Banned'},
  {id: 3, CODE: '004', NAME: 'ปั๊มน้ำมันเบนซิน 91 หัวจ่าย4', TANK: 'แทงค์น้ำมันเบนซิน 91', DISPENSER: 'DISPENSER#4' , CTL_CODE: 'CTL02', FILL_MODE: 'SYSTEM' , AUTHORIZE_MODE: 'IDLE' , PUMP: '10', NOZZLE_AT: '4', EDIT: 'Inactive'},
  {id: 4, CODE: '005', NAME: 'ปั๊มน้ำมัน E85 หัวจ่าย5', TANK: 'แทงค์น้ำมัน E85', DISPENSER: 'DISPENSER#5' , CTL_CODE: 'CTL03', FILL_MODE: 'SYSTEM' , AUTHORIZE_MODE: 'NOZZLE' , PUMP: '7', NOZZLE_AT: '5', EDIT: 'Pending'},
  {id: 5, CODE: '006', NAME: 'ปั๊มน้ำมันแก๊สโซฮอล์ E20 หัวจ่าย6', TANK: 'แทงค์น้ำมันแก๊สโซฮอล์ E20', DISPENSER: 'DISPENSER#6' , CTL_CODE: 'CTL03', FILL_MODE: 'VOLUME' , AUTHORIZE_MODE: 'AUTO' , PUMP: '1', NOZZLE_AT: '6', EDIT: 'Active'},
  {id: 6, CODE: '007', NAME: 'ปั๊มน้ำมันเบนซิน 95 สำรอง หัวจ่าย7', TANK: 'แทงค์น้ำมันเบนซิน 95 สำรอง', DISPENSER: 'DISPENSER#7' , CTL_CODE: 'CTL04', FILL_MODE: 'AMOUNT' , AUTHORIZE_MODE: 'IDLE' , PUMP: '11', NOZZLE_AT: '1', EDIT: 'Banned'},
  {id: 7, CODE: '008', NAME: 'ปั๊มน้ำมันเบนซิน 91 หัวจ่าย8', TANK: 'แทงค์น้ำมันเบนซิน 91', DISPENSER: 'DISPENSER#4' , CTL_CODE: 'CTL04', FILL_MODE: 'SYSTEM' , AUTHORIZE_MODE: 'NOZZLE' , PUMP: '4', NOZZLE_AT: '2', EDIT: 'Inactive'},
  {id: 8, CODE: '009', NAME: 'ปั๊มน้ำมันแก๊สโซฮอล์ 95 หัวจ่าย9', TANK: 'แทงค์น้ำมันแก๊สโซฮอล์ 95', DISPENSER: 'DISPENSER#8' , CTL_CODE: 'CTL05', FILL_MODE: 'AMOUNT' , AUTHORIZE_MODE: 'IDLE' , PUMP: '12', NOZZLE_AT: '3', EDIT: 'Pending'},
  {id: 9, CODE: '010', NAME: 'ปั๊มน้ำมันแก๊สโซฮอล์ 95 หัวจ่าย10', TANK: 'แทงค์น้ำมันแก๊สโซฮอล์ 95', DISPENSER: 'DISPENSER#8' , CTL_CODE: 'CTL05', FILL_MODE: 'VOLUME' , AUTHORIZE_MODE: 'NOZZLE' , PUMP: '2', NOZZLE_AT: '4', EDIT: 'Active'},
  {id: 10, CODE: '011', NAME: 'ปั๊มน้ำมันเบนซิน 95 หัวจ่าย11', TANK: 'แทงค์น้ำมันเบนซิน 95', DISPENSER: 'DISPENSER#1' , CTL_CODE: 'CTL06', FILL_MODE: 'SYSTEM' , AUTHORIZE_MODE: 'IDLE' , PUMP: '13', NOZZLE_AT: '5', EDIT: 'Banned'},
  {id: 11, CODE: '012', NAME: 'ปั๊มน้ำมันดีเซล หัวจ่าย12', TANK: 'แทงค์น้ำมันดีเซล', DISPENSER: 'DISPENSER#2' , CTL_CODE: 'CTL06', FILL_MODE: 'AMOUNT' , AUTHORIZE_MODE: 'AUTO' , PUMP: '5', NOZZLE_AT: '6', EDIT: 'Inactive'},
  
];

export default usersData;