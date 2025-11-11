import React, { useRef, useEffect, useContext } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { AppContent, AppSidebar, AppFooter, AppHeader } from '../components/index'
import { BranchProvider } from '../contexts/BranchContext';
import { LoadingProvider } from '../contexts/LoadingContext'
import { useNavigate } from 'react-router-dom'
import { el } from 'date-fns/locale';
const wsURL = window._env_?.VITE_WS_BASE_URL || import.meta.env.VITE_WS_BASE_URL;

const DefaultLayout = () => {

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const socketRef = useRef(null)
  const heartbeatRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)
  //  ตรวจจับ inactivity (ไม่มีการขยับเมาส์/คีย์บอร์ด)
  const inactivityTimerRef = useRef(null)
  const startTimeRef = useRef(Date.now())

  useEffect(() => {
    const INACTIVITY_LIMIT = 10 * 60 * 1000 // 10 นาที
    let isActive = true

    //เอาใว้ดูเท่านั้น
    const interval = setInterval(() => {
      console.log(`⏱ Time since last activity: ${((Date.now() - startTimeRef.current) / 1000).toFixed(1)} seconds`)
    }, 1000);

    const resetTimer = () => {
      if (!isActive) return
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current)
      startTimeRef.current = Date.now()

      inactivityTimerRef.current = setTimeout(() => {
        console.log('User inactive for 10 minutes — logging out...')
        cleanupAndRedirect();
      }, INACTIVITY_LIMIT)
    }

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart']
    events.forEach(e => window.addEventListener(e, resetTimer))

    resetTimer() // เริ่มนับครั้งแรก

    return () => {
      // เมื่อ component unmount หรือ navigate ให้หยุดทุกอย่าง
      isActive = false
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current)
      clearInterval(interval)
      events.forEach(e => window.removeEventListener(e, resetTimer))

      // cleanupAndRedirect();
    }
  }, [navigate])


  // ฟังก์ชันสำหรับเชื่อมต่อ WebSocket
  function ClientWebSocket() {
    // ถ้ามี WebSocket อยู่แล้วและยังเปิดอยู่ ไม่ต้องสร้างใหม่
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      console.log("WebSocket already connected, skipping...");
      return;
    }

    const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
    if (!token) {
      console.log('No token, not reconnecting')
      cleanupAndRedirect();
      return
    }

    // สร้าง WebSocket
    socketRef.current = new WebSocket(`${wsURL}/WebSocket/SDMS`)

    socketRef.current.onopen = () => {
      console.log("Connected to server")
      socketRef.current.send(JSON.stringify({
        Protocol: "webAdmin",
        Packets: { Type: "token", token: `Bearer ${token}` }
      }));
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

              if (PumpsValue.JobFueling?.id && PumpsValue.JobFueling?.JobStatus === 'WC') {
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
        // console.log("Nozzles: ", Nozzles);
        // console.log("Tank: ", Tank);
        // console.log("Alerts: ", Alerts);

        dispatch({ type: 'set', Nozzles: Nozzles })
        dispatch({ type: 'set', Tank: Tank })
        dispatch({ type: 'set', Alerts: Alerts })
      }
    }

    socketRef.current.onclose = (event) => {
      console.log(`WebSocket closed: code=${event.code}, reason=${event.reason}`);

      const reason = event.reason?.toLowerCase() || "";

      if (
        reason.includes("unauthorized") ||
        reason.includes("invalid authorization") ||
        event.code === 1008 ||
        event.code === 401
      ) {
        console.warn("⚠️ Authentication error detected — redirecting to login...");
        cleanupAndRedirect();
      } else {
        console.log("ℹ️ WebSocket closed normally or lost connection (code:", event.code, ") — reconnecting...");
        reconnectTimeoutRef.current = setTimeout(() => {
          ClientWebSocket();
        }, 3000);
      }
    };

    socketRef.current.onerror = (err) => {
      console.error(err)
      if (heartbeatRef.current) clearInterval(heartbeatRef.current)
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current)
      socketRef.current.close() // trigger onclose
    }

    return () => {
      cleanupAndRedirect();
    }
  }

  // 🔹 ฟังก์ชันจัดการ logout และ cleanup
  function cleanupAndRedirect() {
    if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    // if (socketRef.current) socketRef.current.close();
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.close(1000, "Page changed / user navigate"); // ✅ ปิดด้วย code=1000 (normal)
    }
    localStorage.removeItem('auth_token');
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setTimeout(() => navigate("/login", { replace: true }), 300);
  }

  useEffect(() => {
    ClientWebSocket()

    // return () => {
    //   cleanupAndRedirect();
    // }
  }, [])

  return (
    <LoadingProvider>
      <BranchProvider>
        <AppSidebar />
        <div className="wrapper d-flex flex-column min-vh-100">
          <AppHeader />
          <div className="body flex-grow-1">
            <AppContent />
          </div>
          <AppFooter />
        </div>
        {/* <AppAside /> */}
      </BranchProvider>
    </LoadingProvider>
  )
}

export default DefaultLayout