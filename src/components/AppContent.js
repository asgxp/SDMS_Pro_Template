import React, { Suspense, useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react-pro'
import { useSelector, useDispatch } from 'react-redux'
import axiosInstance from '../utils/axiosInstance'

// routes config
import routes from '../routes'

const AppContent = () => {

  const dispatch = useDispatch()
  // const asideShow = useSelector((state) => state.asideShow)

  //โค้ด Fetch Branch เพื่อโหลดแค่ครั้งเดียวตอน AppContent ถูก mount และไม่ต้องโหลดซ้ำทุกครั้งที่เปลี่ยนหน้า
  useEffect(() => {
    const fetchBranchOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      try {
        const response = await axiosInstance.get("/api/Branch/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });

        const options = response.data.data.map(branch => ({
          label: branch.Name,
          value: branch.Code
        }));

        dispatch({ type: 'set', ApiBranch: options })

      } catch (err) {
        console.error("Unable to retrieve Branch data", err);
      }
    };

    fetchBranchOptions(); // เรียกแค่ถ้ายังไม่เคยโหลด

  }, []);

  return (
    // <CContainer lg className="px-4" ></CContainer>
    <div className="px-4" >
      <Suspense fallback={<CSpinner color="primary" />}>
        <Routes>
          {routes.map((route, idx) => {
            return (
              route.element && (
                <Route
                  key={idx}
                  path={route.path}
                  exact={route.exact}
                  name={route.name}
                  element={route.element}
                />
              )
            )
          })}
          <Route path="/" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default React.memo(AppContent)