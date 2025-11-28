// // export default AppHeaderDropdownNotif
// import React, { useEffect, useState } from 'react'
// import axiosInstance from '../../utils/axiosInstance'
// import { useSelector } from 'react-redux'
// import { useTranslation } from 'react-i18next'
// import {
//     CBadge,
//     CDropdown,
//     CDropdownHeader,
//     CDropdownItem,
//     CDropdownMenu,
//     CDropdownToggle,
//     CModal,
//     CModalHeader,
//     CModalTitle,
//     CModalBody,
//     CModalFooter,
//     CButton,
//     CForm,
//     CFormInput,
//     CFormLabel
// } from '@coreui/react-pro'
// import CIcon from '@coreui/icons-react'
// import { cilBell, cilX } from '@coreui/icons'

// // ดึงข้อมูลจำลอง
// import usersData from './_data'

// const AppHeaderDropdownNotif = () => {

//     const { t } = useTranslation()
//     const [alerts, setAlerts] = useState([])



//     const ApiAlerts = useSelector((state) => state.Alerts)

//     const checkAlerts = (data) => {
//         if (!data || data.length === 0) {
//             setAlerts([])
//             return
//         }
//         // ApiAlerts
//         const newAlerts = data
//             .map(item => {
//                 if (item.alert === 'Tank') {
//                     const alertMessages = []

//                     if (item.StatusOilwarn === 4) {
//                         alertMessages.push('- Low Alert (Oil)')
//                     } else if (item.StatusOilwarn === 3) {
//                         alertMessages.push('- High Alert (Oil)')
//                     } else if (item.StatusOilwarn === 2) {
//                         alertMessages.push('- High Alarm (Oil)')
//                     }

//                     if (item.StatusWaterwarn === 2) {
//                         alertMessages.push('- High Alarm (Water)')
//                     }

//                     return {
//                         alert: 'Tank',
//                         BRANCH: item.Branch_Name || 'Branch not specified',
//                         TANK: ['OFFLINE', 'NO CONTROLLER CONNECTION', 'NO Probe'].includes(item.ProbeStatus)
//                             ? ['OFFLINE', 'NO CONTROLLER CONNECTION'].includes(item.ProbeStatus)
//                                 ? 'TANK: ' + (item.Tank_Name || 'Tank not specified') + ' (' + 'OFFLINE' + ')'
//                                 : 'TANK: ' + (item.Tank_Name || 'Tank not specified') + ' (' + 'MANUAL' + ')'
//                             : 'TANK: ' + (item.Tank_Name || 'Tank not specified'),
//                         alertMessages: alertMessages,
//                         StatusOilwarn: item.StatusOilwarn,
//                         StatusWaterwarn: item.StatusWaterwarn,
//                         OILL: item.ProbeStatus === "NO Probe" ? item.SystemVolume : item.OilL || '',
//                         WATERL: item.WaterL || '',
//                     }
//                 } else {
//                     return {
//                         alert: 'Approve',
//                         BRANCH: 'Branch: ' + item.Branch_Name,
//                         emp: 'Driver: ' + item.Emp_Name,
//                         truck: 'TruckNum: ' + item.Truck_Name,
//                         alertMessages: [],
//                         Emp_Name: item.Emp_Name,
//                         Truck_Name: item.Truck_Name,
//                         ProbeStatus: item.ProbeStatus,
//                         OilL: item.OilL || '',
//                         SystemVolume: item.SystemVolume,
//                         Miles: item.Miles,
//                         Tank_Name: item.Tank_Name,
//                         FuelGrade_Name: item.FuelGrade_Name,
//                         Dispenser_Name: item.Dispenser_Name,
//                         Nozzles_Name: item.Nozzles_Name,
//                         OperationMode: item.OperationMode,
//                         Price: item.Price,
//                         Dose: item.Dose,
//                         ID: item.ID
//                     }
//                 }

//             })
//             .filter(item => item !== null)


//         setAlerts(newAlerts.slice(0, 20))
//     }

//     useEffect(() => {
//         checkAlerts(ApiAlerts)
//     }, [ApiAlerts])

//     const addOrUpdateData = async () => {
//         console.log(' Save button clicked'); // ตรวจว่า function ถูกเรียกหรือไม่*/
//         try {
//             const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
//             const response = await axiosInstance.patch(
//                 `/api/JobFueling/AdminConfirm`,
//                 {
//                     ID: selectedAlert?.ID,
//                     Confirm: "true"
//                 },
//                 {
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                         'Content-Type': 'application/json'
//                     },
//                     withCredentials: true
//                 }
//             );
//             setVisibleModal(false);
//         } catch (error) {
//             console.log("ID", selectedAlert?.ID)
//             console.error("Comfirm Error:", error);
//             alert("An error occurred while confirming the job");
//         }
//     };

//     const cancelData = async () => {
//         console.log(' Cancel button clicked'); // ตรวจว่า function ถูกเรียกหรือไม่*/
//         try {
//             const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
//             const response = await axiosInstance.patch(
//                 `/api/JobFueling/AdminConfirm`,
//                 {
//                     ID: selectedAlert?.ID,
//                     Confirm: "false"
//                 },
//                 {
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                         'Content-Type': 'application/json'
//                     },
//                     withCredentials: true
//                 }
//             );
//             setVisibleModal(false);
//         } catch (error) {
//             console.log("ID", selectedAlert?.ID)
//             console.error("Cancel Error:", error);
//             alert("An error occurred while cancelling the job");
//         }
//     };

//     const [visibleModal, setVisibleModal] = useState(false)
//     const [selectedAlert, setSelectedAlert] = useState(null)


//     return (
//         <>
//             <CDropdown variant="nav-item" alignment="end">
//                 <CDropdownToggle caret={false}>
//                     <CIcon icon={cilBell} size="lg" className="my-1 mx-2" />
//                     {alerts.length > 0 && (
//                         <CBadge
//                             shape="rounded-pill"
//                             color="danger-gradient"
//                             className="position-absolute top-0 end-0"
//                         >
//                             {alerts.length}
//                         </CBadge>
//                     )}
//                 </CDropdownToggle>
//                 <CDropdownMenu className="pt-0" placement="bottom-end" style={{ minWidth: '300px', maxHeight: '400px', overflowY: 'auto' }}>
//                     <CDropdownHeader className="bg-body-secondary text-body-secondary fw-semibold rounded-top mb-2">
//                         {t('notificationsCounter', { counter: alerts.length })}
//                     </CDropdownHeader>
//                     {alerts.map((item, index) => (
//                         <CDropdownItem
//                             key={index}
//                             onClick={() => {
//                                 console.log("Clicked alert:", item)
//                                 if (item.alert === 'Approve') {

//                                     setSelectedAlert(item)
//                                     setVisibleModal(true)
//                                 }
//                             }}
//                         >
//                             {item.alert === 'Approve' ? '🚨' : '⚠️'}{item.BRANCH}
//                             {item.emp && <div >{item.emp}</div>}
//                             {item.truck && <div >{item.truck}</div>}
//                             {item.TANK && <div >{item.TANK}</div>}

//                             {item.alertMessages.map((Messagesitem, Messagesindex) => {
//                                 return <div key={Messagesindex}>{Messagesitem}</div>
//                             })}
//                             {item.StatusOilwarn > 1 ? <div>{`(OIL: ${item.OILL}L)`}</div> : ''}
//                             {item.StatusWaterwarn > 1 ? <div>{` (WATER: ${item.WATERL}L)`}</div> : ''}
//                             <hr />
//                         </CDropdownItem>
//                     ))}

//                 </CDropdownMenu>
//             </CDropdown>

//             <CModal visible={visibleModal} onClose={() => setVisibleModal(false)} size='lg'>
//                 <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
//                     <CModalTitle style={{ fontSize: '17px', flex: 1 }}>FUELING APPROVE</CModalTitle>
//                     <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={() => setVisibleModal(false)}>
//                         <CIcon icon={cilX} style={{ fontSize: '17px' }} />
//                     </CButton>
//                 </CModalHeader>
//                 <CModalBody>
//                     <CForm>
//                         <div className="row row-cols-1 row-cols-lg-2 g-3">
//                             {/* NAME */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>NAME :</CFormLabel>
//                                     <CFormInput value={selectedAlert?.Emp_Name || ''} readOnly className="w-100" />
//                                 </div>
//                             </div>

//                             {/* TRUCK */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>TRUCK :</CFormLabel>
//                                     <CFormInput value={selectedAlert?.Truck_Name || ''} readOnly className="w-100" />
//                                 </div>
//                             </div>

//                             {/* ORDER VOLUME */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>ORDER VOL(L) :</CFormLabel>
//                                     <CFormInput
//                                         value={selectedAlert?.OperationMode !== 'FullTank'
//                                             ? selectedAlert?.OperationMode === 'Volume'
//                                                 ? selectedAlert?.Dose ?? ''
//                                                 : (selectedAlert?.Dose ?? 0) / (selectedAlert?.Price ?? 1).toFixed(2)
//                                             : "FullTank"
//                                         }
//                                         // value={selectedAlert?.Dose ?? ''}
//                                         readOnly
//                                         className="w-100"
//                                     />
//                                 </div>
//                             </div>

//                             {/* MILEAGE */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>MILEAGE :</CFormLabel>
//                                     <CFormInput value={selectedAlert?.Miles || ''} readOnly className="w-100" />

//                                 </div>
//                             </div>

//                             {/* TANK */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>TANK :</CFormLabel>
//                                     <CFormInput value={selectedAlert?.Tank_Name || ''} readOnly className="w-100" />
//                                     {/* "TANK 1: ดีเซล" */}
//                                 </div>
//                             </div>

//                             {/* FUEL */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>FUEL :</CFormLabel>
//                                     <CFormInput value={selectedAlert?.FuelGrade_Name || ''} readOnly className="w-100" />
//                                 </div>
//                             </div>

//                             {/* DISP./NOZZ. */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>DISP./NOZZ. :</CFormLabel>
//                                     <CFormInput value={selectedAlert?.Dispenser_Name + '/' + selectedAlert?.Nozzles_Name || ''} readOnly className="w-100" />
//                                 </div>
//                             </div>

//                             {/* OIL LEVEL */}
//                             <div className="col">
//                                 <div className="d-flex align-items-center mb-2">
//                                     <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>OIL LEVEL(L) :</CFormLabel>
//                                     <CFormInput
//                                         value={(selectedAlert?.ProbeStatus === 'NO Probe' ? selectedAlert?.SystemVolume : selectedAlert?.OilL)
//                                         }
//                                         readOnly
//                                         className="w-100"
//                                     />

//                                 </div>
//                             </div>
//                         </div>
//                     </CForm>

//                 </CModalBody>
//                 <CModalFooter>
//                     <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={cancelData}>Cancel</CButton>
//                     <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>Confirm</CButton>
//                 </CModalFooter>
//             </CModal >
//         </>
//     )
// }

// export default AppHeaderDropdownNotif

import React, { useEffect, useState } from 'react'
import axiosInstance from '../../utils/axiosInstance'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import {
    CBadge,
    CDropdown,
    CDropdownHeader,
    CDropdownItem,
    CDropdownMenu,
    CDropdownToggle,
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CForm,
    CFormInput,
    CFormLabel
} from '@coreui/react-pro'
import CIcon from '@coreui/icons-react'
import { cilBell, cilX } from '@coreui/icons'

// ดึงข้อมูลจำลอง
import usersData from './_data'

const AppHeaderDropdownNotif = () => {

    const { t } = useTranslation()
    const [alerts, setAlerts] = useState([])
    const ApiAlerts = useSelector((state) => state.Alerts)
    const [cloudAlert, setCloudAlert] = useState(null)
    const dayEnd = useSelector(state => state.dayEnd)


    useEffect(() => {
        if (dayEnd) {
            const today = new Date()
            const expireDate = new Date(dayEnd)
            const diffTime = expireDate - today
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
            const expireDateStr = expireDate.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            })

            if (diffDays <= 30 && diffDays >= 0) {
                setCloudAlert({
                    alert: t('Cloud'),
                    BRANCH: t('Cloud License'),
                    message: `${t('Cloud license will expire in')} ${diffDays} ${t('day')} \n (${'Expiration date:'} ${expireDateStr})`,
                    alertMessages: [],
                })
            } else {
                setCloudAlert(null)
            }
        }
    }, [dayEnd])

    useEffect(() => {
        if (cloudAlert) {
            setAlerts(prev => {
                const hasCloud = prev.some(a => a.alert === 'Cloud')
                if (hasCloud) {
                    return prev.map(a => a.alert === 'Cloud' ? cloudAlert : a)
                } else {
                    return [cloudAlert, ...prev]
                }
            })
        } else {
            setAlerts(prev => prev.filter(a => a.alert !== 'Cloud'))
        }
    }, [cloudAlert])


    const checkAlerts = (data) => {
        if (!data || data.length === 0) {
            setAlerts([])
            return
        }
        // ApiAlerts
        const newAlerts = data
            .map(item => {
                if (item.alert === 'Tank') {
                    const alertMessages = []

                    if (item.StatusOilwarn === 4) {
                        alertMessages.push(`- ${t('Low Alert (Oil)')}`)
                    } else if (item.StatusOilwarn === 3) {
                        alertMessages.push(`- ${t('High Alert (Oil)')}`)
                    } else if (item.StatusOilwarn === 2) {
                        alertMessages.push(`- ${t('High Alarm (Oil)')}`)
                    }

                    if (item.StatusWaterwarn === 2) {
                        alertMessages.push(`- ${t('High Alarm (Water)')}`)
                    }

                    return {
                        alert: 'Tank',
                        BRANCH: item.Branch_Name || 'Branch not specified',
                        TANK: ['OFFLINE', 'NO CONTROLLER CONNECTION', 'NO Probe'].includes(item.ProbeStatus)
                            ? ['OFFLINE', 'NO CONTROLLER CONNECTION'].includes(item.ProbeStatus)
                                ? t('TANK: ') + (item.Tank_Name || t('Tank not specified')) + ' (' + t('OFFLINE') + ')'
                                : t('TANK: ') + (item.Tank_Name || t('Tank not specified')) + ' (' + t('MANUAL') + ')'
                            : 'TANK: ' + (item.Tank_Name || t('Tank not specified')),
                        alertMessages: alertMessages,
                        StatusOilwarn: item.StatusOilwarn,
                        StatusWaterwarn: item.StatusWaterwarn,
                        OILL: item.ProbeStatus === "NO Probe" ? item.SystemVolume : item.OilL || '',
                        WATERL: item.WaterL || '',
                    }
                } else {
                    return {
                        alert: 'Approve',
                        BRANCH: 'Branch: ' + item.Branch_Name,
                        emp: 'Driver: ' + item.Emp_Name,
                        truck: 'TruckNum: ' + item.Truck_Name,
                        alertMessages: [],
                        Emp_Name: item.Emp_Name,
                        Truck_Name: item.Truck_Name,
                        ProbeStatus: item.ProbeStatus,
                        OilL: item.OilL || '',
                        SystemVolume: item.SystemVolume,
                        Miles: item.Miles,
                        Tank_Name: item.Tank_Name,
                        FuelGrade_Name: item.FuelGrade_Name,
                        Dispenser_Name: item.Dispenser_Name,
                        Nozzles_Name: item.Nozzles_Name,
                        OperationMode: item.OperationMode,
                        Price: item.Price,
                        Dose: item.Dose,
                        ID: item.ID
                    }
                }

            })
            .filter(item => item !== null)


        setAlerts(prev => {
            const keepCloud = prev.filter(a => a.alert === 'Cloud')
            return [...keepCloud, ...newAlerts.slice(0, 20)]
        })
    }

    useEffect(() => {
        checkAlerts(ApiAlerts)
    }, [ApiAlerts])

    const [visibleModal, setVisibleModal] = useState(false)
    const [selectedAlert, setSelectedAlert] = useState(null)

    const addOrUpdateData = async () => {
        console.log(' Save button clicked'); // ตรวจว่า function ถูกเรียกหรือไม่*/
        try {
            const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
            const response = await axiosInstance.patch(
                `/api/JobFueling/AdminConfirm`,
                {
                    ID: selectedAlert?.ID,
                    Confirm: "true"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true
                }
            );
            setVisibleModal(false);
        } catch (error) {
            console.log("ID", selectedAlert?.ID)
            console.error("Comfirm Error:", error);
            alert("An error occurred while confirming the job");
        }
    };

    const cancelData = async () => {
        console.log(' Cancel button clicked'); // ตรวจว่า function ถูกเรียกหรือไม่*/
        try {
            const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
            const response = await axiosInstance.patch(
                `/api/JobFueling/AdminConfirm`,
                {
                    ID: selectedAlert?.ID,
                    Confirm: "false"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    withCredentials: true
                }
            );
            setVisibleModal(false);
        } catch (error) {
            console.log("ID", selectedAlert?.ID)
            console.error("Cancel Error:", error);
            alert("An error occurred while cancelling the job");
        }
    };

    return (
        <>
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
                <CDropdownMenu className="pt-0" placement="bottom-end" style={{ minWidth: '300px', maxHeight: '400px', overflowY: 'auto' }}>
                    <CDropdownHeader className="bg-body-secondary text-body-secondary fw-semibold rounded-top mb-2">
                        {t('notificationsCounter', { counter: alerts.length })}
                    </CDropdownHeader>
                    {alerts.map((item, index) => (
                        <CDropdownItem
                            key={index}
                            onClick={() => {
                                console.log("Clicked alert:", item)
                                if (item.alert === 'Approve') {

                                    setSelectedAlert(item)
                                    setVisibleModal(true)
                                }
                            }}
                        >
                            {item.alert === 'Cloud' && <div style={{ whiteSpace: 'pre-line' }}>☁️ {item.message}</div>}
                            {item.alert === 'Approve' && <>🚨 {item.BRANCH}</>}
                            {item.alert === 'Tank' && <>⚠️ {item.BRANCH}</>}
                            {item.emp && <div>{item.emp}</div>}
                            {item.truck && <div>{item.truck}</div>}
                            {item.TANK && <div>{item.TANK}</div>}
                            {item.alertMessages.map((m, i) => (
                                <div key={i}>{m}</div>
                            ))}
                            {(item.StatusOilwarn > 1 || item.StatusWaterwarn > 1) && (
                                <div>
                                    {item.StatusOilwarn > 1 && `(${t('OIL')}: ${item.OILL}${t('L')}) `}
                                    {item.StatusWaterwarn > 1 && `(${t('WATER')}: ${item.WATERL}${t('L')})`}
                                </div>
                            )}
                            <hr />
                        </CDropdownItem>
                    ))}

                </CDropdownMenu>
            </CDropdown>

            <CModal visible={visibleModal} onClose={() => setVisibleModal(false)} size='lg'>
                <CModalHeader closeButton={false} style={{ backgroundColor: '#225ec4', color: 'white', padding: '10px 10px', display: 'flex', alignItems: 'center' }} className="position-relative">
                    <CModalTitle style={{ fontSize: '17px', flex: 1 }}>FUELING APPROVE</CModalTitle>
                    <CButton style={{ backgroundColor: '#dc3545', color: 'white', borderRadius: '5px', padding: '2px 8px', border: 'none', position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)' }} onClick={() => setVisibleModal(false)}>
                        <CIcon icon={cilX} style={{ fontSize: '17px' }} />
                    </CButton>
                </CModalHeader>
                <CModalBody>
                    <CForm>
                        <div className="row row-cols-1 row-cols-lg-2 g-3">
                            {/* NAME */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>NAME :</CFormLabel>
                                    <CFormInput value={selectedAlert?.Emp_Name || ''} readOnly className="w-100" />
                                </div>
                            </div>

                            {/* TRUCK */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>TRUCK :</CFormLabel>
                                    <CFormInput value={selectedAlert?.Truck_Name || ''} readOnly className="w-100" />
                                </div>
                            </div>

                            {/* ORDER VOLUME */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>ORDER VOL(L) :</CFormLabel>
                                    <CFormInput
                                        value={selectedAlert?.OperationMode !== 'FullTank'
                                            ? selectedAlert?.OperationMode === 'Volume'
                                                ? selectedAlert?.Dose ?? ''
                                                : (selectedAlert?.Dose ?? 0) / (selectedAlert?.Price ?? 1).toFixed(2)
                                            : "FullTank"
                                        }
                                        // value={selectedAlert?.Dose ?? ''}
                                        readOnly
                                        className="w-100"
                                    />
                                </div>
                            </div>

                            {/* MILEAGE */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>MILEAGE :</CFormLabel>
                                    <CFormInput value={selectedAlert?.Miles || ''} readOnly className="w-100" />

                                </div>
                            </div>

                            {/* TANK */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>TANK :</CFormLabel>
                                    <CFormInput value={selectedAlert?.Tank_Name || ''} readOnly className="w-100" />
                                    {/* "TANK 1: ดีเซล" */}
                                </div>
                            </div>

                            {/* FUEL */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>FUEL :</CFormLabel>
                                    <CFormInput value={selectedAlert?.FuelGrade_Name || ''} readOnly className="w-100" />
                                </div>
                            </div>

                            {/* DISP./NOZZ. */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>DISP./NOZZ. :</CFormLabel>
                                    <CFormInput value={selectedAlert?.Dispenser_Name + '/' + selectedAlert?.Nozzles_Name || ''} readOnly className="w-100" />
                                </div>
                            </div>

                            {/* OIL LEVEL */}
                            <div className="col">
                                <div className="d-flex align-items-center mb-2">
                                    <CFormLabel style={{ width: '180px', fontWeight: 500, marginBottom: 0 }}>OIL LEVEL(L) :</CFormLabel>
                                    <CFormInput
                                        value={(selectedAlert?.ProbeStatus === 'NO Probe' ? selectedAlert?.SystemVolume : selectedAlert?.OilL)
                                        }
                                        readOnly
                                        className="w-100"
                                    />

                                </div>
                            </div>
                        </div>
                    </CForm>

                </CModalBody>
                <CModalFooter>
                    <CButton style={{ backgroundColor: '#dc3545', color: 'white' }} onClick={cancelData}>Cancel</CButton>
                    <CButton style={{ backgroundColor: '#007bff', color: 'white' }} onClick={addOrUpdateData}>Confirm</CButton>
                </CModalFooter>
            </CModal >
        </>
    )
}

export default AppHeaderDropdownNotif




