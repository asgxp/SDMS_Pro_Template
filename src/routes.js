import React from 'react'
import { Translation } from 'react-i18next'
import ProtectedRoute from './components/ProtectedRoute'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))

const CUS_Department = React.lazy(() => import('./views/custom-department/SmartTable'))
const CUS_Dispenser = React.lazy(() => import('./views/custom-dispenser/SmartTable'))
const CUS_Employee = React.lazy(() => import('./views/custom-employee/SmartTable'))
const CUS_Route = React.lazy(() => import('./views/custom-route/SmartTable'))
const CUS_Supplier = React.lazy(() => import('./views/custom-supplier/SmartTable'))
const CUS_TruckType = React.lazy(() => import('./views/custom-trucktype/SmartTable'))
const CUS_Truck = React.lazy(() => import('./views/custom-truck/SmartTable'))
const CUS_TruckTail = React.lazy(() => import('./views/custom-trucktail/SmartTable'))
const CUS_ASGCTL = React.lazy(() => import('./views/custom-asgctl/SmartTable'))
const CUS_FuelType = React.lazy(() => import('./views/custom-fueltype/SmartTable'))
const CUS_FuelName = React.lazy(() => import('./views/custom-fuelname/SmartTable'))
const CUS_Tank = React.lazy(() => import('./views/custom-tank/SmartTable'))
const CUS_Nozzle = React.lazy(() => import('./views/custom-nozzle/SmartTable'))
const CUS_User = React.lazy(() => import('./views/custom-user/SmartTable'))
const CUS_Branch = React.lazy(() => import('./views/custom-branch/SmartTable'))
const CUS_Price = React.lazy(() => import('./views/custom-price/SmartTable'))
const CUS_StockAdjustment = React.lazy(() => import('./views/custom-stockadjustment/SmartTable'))
const CUS_StockReport = React.lazy(() => import('./views/custom-stockreport/SmartTable'))
const CUS_Consumption = React.lazy(() => import('./views/custom-consumption/SmartTable'))
const CUS_Fuelloading = React.lazy(() => import('./views/custom-fuelloading/SmartTable'))
const CUS_Fuelreport = React.lazy(() => import('./views/custom-fuelreport/SmartTable'))
const CUS_Manual = React.lazy(() => import('./views/custom-manual/SmartTable'))
const CUS_Setting = React.lazy(() => import('./views/custom-setting/SmartTable'))
const CUS_JobAssignment = React.lazy(() => import('./views/custom-jobassignment/SmartTable'))
const CUS_Level = React.lazy(() => import('./views/custom-level/SmartTable'))
const CUS_FuelLevel = React.lazy(() => import('./views/custom-fuellevel/SmartTable'))
const CUS_Realtime = React.lazy(() => import('./views/custom-realtime/SmartTable'))
const CUS_Profile = React.lazy(() => import('./views/custom-profile/SmartTable'))

const routes = [
  { path: '/', exact: true, name: <Translation>{(t) => t('home')}</Translation> },
  {
    path: '/dashboard',
    name: <Translation>{(t) => t('dashboard')}</Translation>,
    element: <Dashboard />,
  },

  // Custom path
  { path: '/custom-department', name: 'Department Smart Table', element: <ProtectedRoute element={CUS_Department} permissionCode="VIPM_Department" /> },
  { path: '/custom-dispenser', name: 'Dispenser Smart Table', element: <ProtectedRoute element={CUS_Dispenser} permissionCode="VIPS_Dispenser" /> },
  { path: '/custom-employee', name: 'Employee Smart Table', element: <ProtectedRoute element={CUS_Employee} permissionCode="VIPM_Employee" /> },
  { path: '/custom-route', name: 'Route Smart Table', element: <ProtectedRoute element={CUS_Route} permissionCode="VIPM_Route" /> },
  { path: '/custom-supplier', name: 'Supplier Smart Table', element: <ProtectedRoute element={CUS_Supplier} permissionCode="VIPM_Supplier" /> },
  { path: '/custom-trucktype', name: 'TruckType Smart Table', element: <ProtectedRoute element={CUS_TruckType} permissionCode="VIPM_TruckType" /> },
  { path: '/custom-truck', name: 'Truck Smart Table', element: <ProtectedRoute element={CUS_Truck} permissionCode="VIPM_Truck" /> },
  { path: '/custom-trucktail', name: 'TruckTail Smart Table', element: <ProtectedRoute element={CUS_TruckTail} permissionCode="VIPM_TruckTail" /> },
  { path: '/custom-asgctl', name: 'ASGCTL Smart Table', element: <ProtectedRoute element={CUS_ASGCTL} permissionCode="VIPS_Ctrl" /> },
  { path: '/custom-fueltype', name: 'FuelType Smart Table', element: <ProtectedRoute element={CUS_FuelType} permissionCode="VIPS_FuelGradeType" /> },
  { path: '/custom-fuelname', name: 'FuelName Smart Table', element: <ProtectedRoute element={CUS_FuelName} permissionCode="VIPS_FuelGrade" /> },
  { path: '/custom-tank', name: 'Tank Smart Table', element: <ProtectedRoute element={CUS_Tank} permissionCode="VIPS_Tank" /> },
  { path: '/custom-nozzle', name: 'Nozzle Smart Table', element: <ProtectedRoute element={CUS_Nozzle} permissionCode="VIPS_Nozzle" /> },
  { path: '/custom-user', name: 'User Smart Table', element: <ProtectedRoute element={CUS_User} permissionCode="MA_USER" /> },
  { path: '/custom-branch', name: 'Branch Smart Table', element: <ProtectedRoute element={CUS_Branch} permissionCode="VIPM_Branch" /> },
  { path: '/custom-price', name: 'Price Smart Table', element: <ProtectedRoute element={CUS_Price} permissionCode="VIPT_UnitPrice" /> },
  { path: '/custom-stockadjustment', name: 'StockAdjustment Smart Table', element: <ProtectedRoute element={CUS_StockAdjustment} permissionCode="VIPT_AdjustOil" /> },
  { path: '/custom-stockreport', name: 'StockReport Smart Table', element: <ProtectedRoute element={CUS_StockReport} permissionCode="VIPT_AdjustOil" /> },
  { path: '/custom-consumption', name: 'Consumption Smart Table', element: <ProtectedRoute element={CUS_Consumption} permissionCode="VIPT_JobFueling" /> },
  { path: '/custom-fuelloading', name: 'Fuelloading Smart Table', element: <ProtectedRoute element={CUS_Fuelloading} permissionCode="VIPT_ReceivingOil" /> },
  { path: '/custom-fuelreport', name: 'Fuelreport Smart Table', element: <ProtectedRoute element={CUS_Fuelreport} permissionCode="VIPT_ReceivingOil" /> },
  { path: '/custom-manual', name: 'Manual Smart Table', element: <ProtectedRoute element={CUS_Manual} permissionCode="VIPT_JobFueling_Manual" /> },
  { path: '/custom-setting', name: 'Setting Smart Table', element: <ProtectedRoute element={CUS_Setting} permissionCode="Setting_System" /> },
  { path: '/custom-jobassignment', name: 'JobAssignment Smart Table', element: <ProtectedRoute element={CUS_JobAssignment} permissionCode="VIPT_JobAssignment" /> },
  { path: '/custom-level', name: 'Level Smart Table', element: <ProtectedRoute element={CUS_Level} permissionCode="MA_LEVEL" /> },
  { path: '/custom-fuellevel', name: 'FuelLevel Smart Table', element: <ProtectedRoute element={CUS_FuelLevel} permissionCode="VIPT_Probe" /> },
  { path: '/custom-realtime', name: 'Realtime Smart Table', element: <CUS_Realtime /> },
  { path: '/custom-profile', name: 'Profile Smart Table', element: <CUS_Profile /> },
]

export default routes
