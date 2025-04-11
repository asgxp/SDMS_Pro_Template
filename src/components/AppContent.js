import React, { useEffect, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react-pro'
import { useNavigate, useLocation } from 'react-router-dom'

// routes config
import routes from '../routes'

const AppContent = () => {
  const navigate = useNavigate()
  
    const storedUser = localStorage.getItem("token");
    const currentLocation = useLocation().pathname

    const getRouteName = (pathname, routes) => {
      const currentRoute = routes.find((route) => route.path === pathname)      
      return currentRoute ? currentRoute : false
    }

    const getBreadcrumbs = (location) => {
      const breadcrumbs = []
      location.split('/').reduce((prev, curr, index, array) => {
        const currentPathname = `${prev}/${curr}`
        const routeName = getRouteName(currentPathname, routes)
        routeName && breadcrumbs.push({
            pathname: currentPathname,
            name: routeName.name,
            L:routeName.L,
            active: index + 1 === array.length ? true : false,
          })
        return currentPathname
      })

      
      const aa  = breadcrumbs.find((breadcrumb) => breadcrumb.active) || null
      if (storedUser) {    
        const user = JSON.parse(storedUser);        
        if (user.LEVEL[aa.L] && user.LEVEL[aa.L].charAt(0) !== "R") {  
          navigate('/dashboard')
        }
      }
      
      return breadcrumbs
    }

  useEffect(() => {
    getBreadcrumbs(currentLocation)
  })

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
                    element={<route.element />}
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
