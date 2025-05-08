import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CBadge,
  CDropdown,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilBell } from '@coreui/icons'

// ดึงข้อมูลจำลอง
import usersData from './_data';  // นำเข้า data จากไฟล์ _data.js

const AppHeaderDropdownNotif = () => {
  const { t } = useTranslation()
  const [alerts, setAlerts] = useState([])

  // ฟังก์ชันเช็กว่ามี Alert หรือ Alarm
  const checkAlerts = () => {
    const newAlerts = usersData.filter(item => {
      const oilLevel = parseFloat(item.OILL)
      const waterLevel = parseFloat(item.WATERL)
      const highAlarm = parseFloat(item.HIGHALARM)
      const highAlert = parseFloat(item.HIGHALERT)
      const lowAlarm = parseFloat(item.LOWALARM)
      const waterHighAlarm = parseFloat(item.WHIGHALARM)

      // กรองเฉพาะกรณีที่มีการเตือน
      return (
        oilLevel >= highAlarm || // น้ำมันถึง High Alarm
        oilLevel >= highAlert || // น้ำมันถึง High Alert
        oilLevel <= lowAlarm ||  // น้ำมันต่ำกว่า Low Alarm
        waterLevel >= waterHighAlarm // น้ำสูงถึง Water High Alarm
      )
    }).map(item => {
      const oilLevel = parseFloat(item.OILL)
      const waterLevel = parseFloat(item.WATERL)
      const highAlarm = parseFloat(item.HIGHALARM)
      const highAlert = parseFloat(item.HIGHALERT)
      const lowAlarm = parseFloat(item.LOWALARM)
      const waterHighAlarm = parseFloat(item.WHIGHALARM)

      const alertMessages = []
      const showOil = oilLevel >= highAlarm || oilLevel >= highAlert || oilLevel <= lowAlarm 
      const showWater = waterLevel >= waterHighAlarm

      // แสดงข้อความเตือนเฉพาะน้ำมันถ้ามี
      if (showOil) {
        if (oilLevel >= highAlarm) {
          alertMessages.push('High Alarm (Oil)');
        } else if (oilLevel >= highAlert) {
          alertMessages.push('High Alert (Oil)');
        }
      
        if (oilLevel <= lowAlarm) {
          alertMessages.push('Low Alarm (Oil)');
        }
      }

      // แสดงข้อความเตือนเฉพาะน้ำถ้ามี
      if (showWater) {
        if (waterLevel >= waterHighAlarm) alertMessages.push('High Alarm (Water)')
      }

      // กำหนดให้แสดงผลเฉพาะค่าว่ามีการเตือนหรือไม่
      if (alertMessages.length > 0) {
        return { 
          ...item, 
          alertMessages: alertMessages.join(', ')  // แสดงสถานะที่เตือน
        }
      }
      return null
    }).filter(item => item !== null) // กรองเอาเฉพาะที่มีการเตือน
    setAlerts(newAlerts.slice(0, 20))
  }

  useEffect(() => {
    checkAlerts() // เรียกทันทีรอบแรก

    const interval = setInterval(() => {
      checkAlerts()
    }, 60000) // 60,000ms = 1 นาที

    return () => clearInterval(interval) // ล้าง interval ตอน unmount
  }, [])

  return (
    <CDropdown variant="nav-item" alignment="end">
      <CDropdownToggle caret={false}>
        <CIcon icon={cilBell} size="lg" className="my-1 mx-2" />
        {alerts.length > 0 && (
          <CBadge
            shape="rounded-pill"
            color="danger-gradient"
            className="position-absolute top-0 end-0"
          >
            {alerts.length}
          </CBadge>
        )}
      </CDropdownToggle>
      <CDropdownMenu className="pt-0"  style={{ maxHeight: '300px', overflowY: 'auto' }}>
        <CDropdownHeader className="bg-body-secondary text-body-secondary fw-semibold rounded-top mb-2">
          {t('notificationsCounter', { counter: alerts.length })}
        </CDropdownHeader>
        {alerts.length > 0 ? (
          alerts.map((item, index) => (
            <CDropdownItem key={index}>
              🚨 {item.BRANCH} - {item.TANK} 
              {item.alertMessages && (
                <div>{item.alertMessages}</div> // แสดงข้อความเตือนที่กรองมาแล้ว
              )}
              {item.alertMessages.includes('Oil') && ` (OIL: ${item.OILL}L)`} {/* แสดงน้ำมันถ้ามีเตือน */}
              {item.alertMessages.includes('Water') && ` (WATER: ${item.WATERL}L)`} {/* แสดงน้ำถ้ามีเตือน */}
            </CDropdownItem>
          ))
        ) : (
          <CDropdownItem className="text-center text-muted">
            {t('noNewNotifications')}
          </CDropdownItem>
        )}
      </CDropdownMenu>
    </CDropdown>
  )
}

export default AppHeaderDropdownNotif
