import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'

export const exportStyledExcel = async (data, columns, filename = 'export.xlsx', sheetName = 'Sheet 1') => {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet(sheetName)

  // กำหนดหัวตารางแบบ dynamic
  worksheet.columns = columns
  /*
worksheet.columns = columns.map(col => {
  // ใส่ฟอร์แมตตัวเลขเฉพาะคอลัมน์ที่ต้องการ (คุณสามารถปรับชื่อคอลัมน์ตรงนี้ได้)
  const numericKeys = ['CAPACITY', 'COMP_OIL', 'COMP_WATER', 'VOLUME', 'CALC_CAPACITY'];

  if (numericKeys.includes(col.key)) {
    return {
      ...col,
      style: { numFmt: '#,##0.00' },
    };
  }

  return col;
});*/

  // ใส่ข้อมูล
  data.forEach(item => {
    worksheet.addRow(item)
  })

  // สไตล์หัวตาราง
  worksheet.getRow(1).eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF225EC4' },
    }
    cell.alignment = { horizontal: 'center' }
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    }
  })

  // สไตล์ข้อมูล
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      }
      cell.alignment = { vertical: 'middle', horizontal: 'left' }
    })
  })

  // ดาวน์โหลดไฟล์
  const buffer = await workbook.xlsx.writeBuffer()
  saveAs(new Blob([buffer]), filename)
}