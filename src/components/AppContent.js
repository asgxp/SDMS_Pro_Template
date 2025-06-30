import React, { Suspense,useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react-pro'
import { useSelector, useDispatch } from 'react-redux'
import axios from 'axios'

// routes config
import routes from '../routes'

const AppContent = () => {

  const dispatch = useDispatch()
  // const asideShow = useSelector((state) => state.asideShow)

  useEffect(() => {
    const fetchBranchOptions = async () => {
      const token = localStorage.getItem("auth_token")?.replace(/"/g, '');
      try {
        const response = await axios.get("http://192.168.1.14:3000/api/Branch/page", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        
        const options = response.data.data.map(branch => ({
          label: branch.Name,
          value: branch.Code
        }));
  
        dispatch({ type: 'set', ApiBranch: options })
  
      } catch (err) {
        console.error("ไม่สามารถดึงข้อมูลสาขาได้", err);
      }
    };
  
    fetchBranchOptions(); // เรียกแค่ถ้ายังไม่เคยโหลด
    
  }, []);

  return (
    <CContainer lg className="px-4">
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
    </CContainer>
  )
}

export default React.memo(AppContent)