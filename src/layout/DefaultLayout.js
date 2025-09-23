import React, { useRef, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'
import { BranchProvider } from '../contexts/BranchContext';
import { el } from 'date-fns/locale';


const DefaultLayout = () => {

  const dispatch = useDispatch()

  const socketRef = useRef(null)
  const heartbeatRef = useRef(null)
  // checkAlerts

  // ฟังก์ชันสำหรับเชื่อมต่อ WebSocket
  function ClientWebSocket() {
    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
    // สร้าง WebSocket
    socketRef.current = new WebSocket("ws://192.168.1.3:3000/WebSocket/SDMS")

    socketRef.current.onopen = () => {
      console.log("Connected to server")
      if (socketRef.current.readyState === WebSocket.OPEN) {
        const heartbeat = {
          Protocol: "webAdmin",
          Packets: { Type: "token", token: `Bearer ${token}` }
        }
        socketRef.current.send(JSON.stringify(heartbeat))
        console.log("Sent heartbeat")
      }
    }

    socketRef.current.onmessage = (event) => {
      const message = JSON.parse(event.data)
      console.log("Received message: ", message);

      if (message.Protocol === "jsonUpdate") {
        const Nozzles = []
        const Tank = []
        const Alerts = []
        Object.entries(message.data).forEach(([BranchKey, BranchValue]) => {

          Object.entries(BranchValue.Controller).forEach(([CTLKey, CTLValue]) => {
            Object.entries(CTLValue.Pumps).forEach(([PumpsKey, PumpsValue]) => {

              Nozzles.push({
                Controller_Status: CTLValue.Status,
                Nozzle_Status: PumpsValue.Status,

                Branch_Code: BranchValue.Code,
                Branch_Name: BranchValue.Name,
                Controller_Code: CTLValue.Code,
                Controller_Name: CTLValue.Name,
                Controller_Address: CTLValue.Address,

                Dispenser_Code: PumpsValue.Dispenser_Code,
                Dispenser_Name: PumpsValue.Dispenser_Name,
                Nozzles_Code: PumpsValue.Code,
                Nozzles_Name: PumpsValue.Name,

                Tank_Code: PumpsValue.Tank_Code,
                Tank_Name: PumpsValue.Tank_Name,
                FuelGrade_Code: PumpsValue.FuelGrade_Code,
                FuelGrade_Name: PumpsValue.FuelGrade_Name,
                FuelGrade_Abbreviation: PumpsValue.FuelGrade_Abbreviation,

                Price: PumpsValue.Price,
                Volume: PumpsValue.Volumes,
                Amount: PumpsValue.Amounts,

                TotalVolume: PumpsValue.TotalVolume,
                TotalAmount: PumpsValue.TotalAmount,
                Code: PumpsValue.Code,
                Ids: PumpsValue.Ids,
                ID: PumpsValue.JobFueling.id,


                JobFueling: PumpsValue.JobFueling || {},
              })

              if (PumpsValue.JobFueling?.id && PumpsValue.JobFueling?.StatusConfirm === 'WC') {
                const matchingTank = BranchValue.Tank && typeof BranchValue.Tank === 'object'
                  ? Object.values(BranchValue.Tank).find(t => t.Code === PumpsValue.Tank_Code)
                  : null;
                const SystemVolume = matchingTank ? parseFloat(matchingTank.SystemVolume) : 0;
                const probeStatus = matchingTank?.Probe?.Status
                //const probeStatus = matchingTank?.Probe?.Status || "NO Probe"

                let OilL = 0
                if (probeStatus === "NO Probe") {
                  OilL = parseFloat(matchingTank.SystemVolume) || 0
                } else if (["OFFLINE", "NO CONTROLLER CONNECTION"].includes(probeStatus)) {
                  OilL = parseFloat(matchingTank.Probe?.OilL) || 0   // ใช้ OilL ถ้ามี
                } else {
                  OilL = parseFloat(matchingTank.Probe?.OilL) || 0   // กรณีปกติ
                }
                console.log("DEBUG JobFueling PumpsValue:", PumpsValue)
                console.log("DEBUG JobFueling probeStatus:", probeStatus)
                console.log("DEBUG JobFueling SystemVolume:", SystemVolume)
                console.log("DEBUG JobFueling OilL:", OilL)
                // console.log("DEBUG Emp_Code:", PumpsValue.JobFueling.Emp_Code)
                const Approve = {
                  alert: 'Approve',
                  Branch_Code: BranchValue.Code,
                  Branch_Name: BranchValue.Name,
                  ID: PumpsValue.JobFueling.id,
                  Emp_Code: PumpsValue.JobFueling.Emp_Code,
                  Emp_Name: PumpsValue.JobFueling.Emp_Name,
                  Truck_Code: PumpsValue.JobFueling.Truck_Code,
                  Truck_Name: PumpsValue.JobFueling.Truck_Name,
                  Miles: PumpsValue.JobFueling.Miles || 0,
                  Tank_Name: PumpsValue.Tank_Name,
                  FuelGrade_Name: PumpsValue.FuelGrade_Name,
                  Dispenser_Name: PumpsValue.Dispenser_Name,
                  Nozzles_Name: PumpsValue.Name,
                  OperationMode: PumpsValue.JobFueling.OperationMode,
                  Dose: PumpsValue.JobFueling.Dose,
                  Price: PumpsValue.Price,
                  SystemVolume: SystemVolume,
                  OilL: OilL,
                  ProbeStatus: probeStatus,
                }
                Alerts.push(Approve)
              }

            });
          });

          Object.entries(BranchValue.Tank).forEach(([TankKey, TankValue]) => {
            const SystemVolume = parseFloat(TankValue.SystemVolume)
            const HeightAlarm = parseFloat(TankValue.HeightAlarm)
            const HeightAlert = parseFloat(TankValue.HeightAlert)
            const LowAlarm = parseFloat(TankValue.LowAlarm)

            // เลือกค่าที่จะใช้เปรียบเทียบ
            const oilForCompare = TankValue.Probe.Status === "NO Probe"
              ? parseFloat(TankValue.SystemVolume)     // ใช้ SystemVolume ถ้า No Probe
              : parseFloat(TankValue.Probe.OilL) || 0; // ใช้ OilL ถ้าเป็นเคสอื่น

            // คำนวณเคส (1–4) ตาม oilForCompare
            const StatusOilwarn = oilForCompare < LowAlarm ? 4
              : oilForCompare > HeightAlarm ? 2
                : oilForCompare > HeightAlert ? 3
                  : 1;



            Tank.push({
              id: `${BranchValue.Code}-${TankValue.Code}`,
              Branch_Code: BranchValue.Code,
              Branch_Name: BranchValue.Name,
              Tank_Code: TankValue.Code,
              Tank_Name: TankValue.Name,
              FuelGrade_Code: TankValue.FuelGrade_Code,
              FuelGrade_Name: TankValue.FuelGrade_Name,
              FuelGrade_Abbreviation: TankValue.FuelGrade_Abbreviation,
              OilMM: parseFloat(TankValue.Probe.OilMM) || 0,
              WaterMM: parseFloat(TankValue.Probe.WaterMM) || 0,

              Capacity: parseFloat(TankValue.Capacity),
              SystemVolume: TankValue.SystemVolume,

              ProbeStatus: TankValue.Probe.Status || "NO Probe",
              OilL: TankValue.Probe.OilL || null,
              WaterL: TankValue.Probe.WaterL || null,
              Temp: TankValue.Probe.Temp1 || null,

              StatusOilwarn: TankValue.Probe.StatusOilwarn || StatusOilwarn,
              StatusWaterwarn: TankValue.Probe.StatusWaterwarn || 0,
            })


            if (["NO CONTROLLER CONNECTION", "OFFLINE"].includes(TankValue?.Probe?.Status) ||
              StatusOilwarn > 1 || TankValue.Probe.StatusOilwarn > 1 || TankValue.Probe.StatusWaterwarn > 1) {

              let TankAlerts = {
                alert: 'Tank',
                Branch_Code: TankValue.Branch_Code,
                Branch_Name: TankValue.Branch_Name,
                Tank_Code: TankValue.Code,
                Tank_Name: TankValue.Name,
                FuelGrade_Code: TankValue.FuelGrade_Code,
                FuelGrade_Name: TankValue.FuelGrade_Name,
                FuelGrade_Abbreviation: TankValue.FuelGrade_Abbreviation,
                ProbeStatus: TankValue.Probe.Status || "NO Probe",

                SystemVolume: TankValue.SystemVolume,
              }
              if (TankValue.Probe.Status === "NO Probe") {
                TankAlerts = {
                  ...TankAlerts,
                  OilL: 0,
                  WaterL: 0,
                  Temp: 0,

                  StatusOilwarn: StatusOilwarn,
                  StatusWaterwarn: 0,
                }
              } else {
                TankAlerts = {
                  ...TankAlerts,

                  OilL: TankValue.Probe.OilL,
                  WaterL: TankValue.Probe.WaterL,
                  Temp: TankValue.Probe.Temp,

                  StatusOilwarn: TankValue.Probe.StatusOilwarn,
                  StatusWaterwarn: TankValue.Probe.StatusWaterwarn,
                }
              }

              Alerts.push(TankAlerts)
            }

          });

        });
        console.log("Nozzles: ", Nozzles);
        console.log("Tank: ", Tank);
        console.log("Alerts: ", Alerts);

        dispatch({ type: 'set', Nozzles: Nozzles })
        dispatch({ type: 'set', Tank: Tank })
        dispatch({ type: 'set', Alerts: Alerts })
      }
    }

    socketRef.current.onclose = (event) => {
      console.log(`Disconnected from the server: code=${event.code}, reason=${event.reason}`);
      if (heartbeatRef.current) clearInterval(heartbeatRef.current)
    }

    socketRef.current.onerror = (err) => {
      console.error(err)
      if (heartbeatRef.current) clearInterval(heartbeatRef.current)
    }

    return () => {
      // Cleanup ตอน unmount
      if (heartbeatRef.current) clearInterval(heartbeatRef.current)
      if (socketRef.current) socketRef.current.close()
    }
  }

  useEffect(() => {
    ClientWebSocket()
  }, [])

  return (
    <BranchProvider>
      <>
        <AppSidebar />
        <div className="wrapper d-flex flex-column min-vh-100">
          <AppHeader />
          <div className="body flex-grow-1">
            <AppContent />
          </div>
          <AppFooter />
        </div>
        {/* <AppAside /> */}
      </>
    </BranchProvider>
  )
}

export default DefaultLayout
