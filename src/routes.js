import React from 'react'
import { Translation } from 'react-i18next'
import ProtectedRoute from './components/ProtectedRoute'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Colors = React.lazy(() => import('./views/theme/colors/Colors'))
const Typography = React.lazy(() => import('./views/theme/typography/Typography'))

// Base
const Accordion = React.lazy(() => import('./views/base/accordion/Accordion'))
const Breadcrumbs = React.lazy(() => import('./views/base/breadcrumbs/Breadcrumbs'))
const Cards = React.lazy(() => import('./views/base/cards/Cards'))
const Calendar = React.lazy(() => import('./views/base/calendar/Calendar'))
const Carousels = React.lazy(() => import('./views/base/carousels/Carousels'))
const Collapses = React.lazy(() => import('./views/base/collapses/Collapses'))
const ListGroups = React.lazy(() => import('./views/base/list-groups/ListGroups'))
const Navs = React.lazy(() => import('./views/base/navs/Navs'))
const Paginations = React.lazy(() => import('./views/base/paginations/Paginations'))
const Placeholders = React.lazy(() => import('./views/base/placeholders/Placeholders'))
const Popovers = React.lazy(() => import('./views/base/popovers/Popovers'))
const Progress = React.lazy(() => import('./views/base/progress/Progress'))
const Spinners = React.lazy(() => import('./views/base/spinners/Spinners'))
const Tables = React.lazy(() => import('./views/base/tables/Tables'))
const Tabs = React.lazy(() => import('./views/base/tabs/Tabs'))
const Tooltips = React.lazy(() => import('./views/base/tooltips/Tooltips'))
const VirtualScroller = React.lazy(() => import('./views/base/virtual-scroller/VirtualScroller'))

// Buttons
const Buttons = React.lazy(() => import('./views/buttons/buttons/Buttons'))
const ButtonGroups = React.lazy(() => import('./views/buttons/button-groups/ButtonGroups'))
const LoadingButtons = React.lazy(() => import('./views/buttons/loading-buttons/LoadingButtons'))
const Dropdowns = React.lazy(() => import('./views/buttons/dropdowns/Dropdowns'))

//Forms
const ChecksRadios = React.lazy(() => import('./views/forms/checks-radios/ChecksRadios'))
const DatePicker = React.lazy(() => import('./views/forms/date-picker/DatePicker'))
const DateRangePicker = React.lazy(() => import('./views/forms/date-range-picker/DateRangePicker'))
const FloatingLabels = React.lazy(() => import('./views/forms/floating-labels/FloatingLabels'))
const FormControl = React.lazy(() => import('./views/forms/form-control/FormControl'))
const InputGroup = React.lazy(() => import('./views/forms/input-group/InputGroup'))
const Layout = React.lazy(() => import('./views/forms/layout/Layout'))
const MultiSelect = React.lazy(() => import('./views/forms/multi-select/MultiSelect'))
const Range = React.lazy(() => import('./views/forms/range/Range'))
const RangeSlider = React.lazy(() => import('./views/forms/range-slider/RangeSlider'))
const Rating = React.lazy(() => import('./views/forms/rating/Rating'))
const Select = React.lazy(() => import('./views/forms/select/Select'))
const TimePicker = React.lazy(() => import('./views/forms/time-picker/TimePicker'))
const Validation = React.lazy(() => import('./views/forms/validation/Validation'))

// Icons
const CoreUIIcons = React.lazy(() => import('./views/icons/coreui-icons/CoreUIIcons'))
const Flags = React.lazy(() => import('./views/icons/flags/Flags'))
const Brands = React.lazy(() => import('./views/icons/brands/Brands'))

// Notifications
const Alerts = React.lazy(() => import('./views/notifications/alerts/Alerts'))
const Badges = React.lazy(() => import('./views/notifications/badges/Badges'))
const Modals = React.lazy(() => import('./views/notifications/modals/Modals'))
const Toasts = React.lazy(() => import('./views/notifications/toasts/Toasts'))

const SmartTable = React.lazy(() => import('./views/smart-table/SmartTable'))

// Plugins
const FullCalendar = React.lazy(() => import('./views/plugins/full-calendar/FullCalendar'))
const Charts = React.lazy(() => import('./views/plugins/charts/Charts'))
const GoogleMaps = React.lazy(() => import('./views/plugins/google-maps/GoogleMaps'))

const Widgets = React.lazy(() => import('./views/widgets/Widgets'))

const Invoice = React.lazy(() => import('./views/apps/invoicing/Invoice'))
// Custom const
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
  {
    path: '/theme',
    name: <Translation>{(t) => t('theme')}</Translation>,
    element: <Colors />,
    exact: true,
  },
  { path: '/theme/colors', name: <Translation>{(t) => t('colors')}</Translation>, element: Colors },
  {
    path: '/theme/typography',
    name: <Translation>{(t) => t('typography')}</Translation>,
    element: <Typography />,
  },
  {
    path: '/base',
    name: <Translation>{(t) => t('base')}</Translation>,
    element: <Cards />,
    exact: true,
  },
  { path: '/base/accordion', name: 'Accordion', element: Accordion },
  { path: '/base/breadcrumbs', name: 'Breadcrumbs', element: Breadcrumbs },
  { path: '/base/calendar', name: 'Calendar', element: Calendar },
  { path: '/base/cards', name: 'Cards', element: Cards },
  { path: '/base/carousels', name: 'Carousel', element: Carousels },
  { path: '/base/collapses', name: 'Collapse', element: Collapses },
  { path: '/base/list-groups', name: 'List Groups', element: ListGroups },
  { path: '/base/navs', name: 'Navs', element: Navs },
  { path: '/base/paginations', name: 'Paginations', element: Paginations },
  { path: '/base/placeholders', name: 'Placeholders', element: Placeholders },
  { path: '/base/popovers', name: 'Popovers', element: Popovers },
  { path: '/base/progress', name: 'Progress', element: Progress },
  { path: '/base/spinners', name: 'Spinners', element: Spinners },
  { path: '/base/tables', name: 'Tables', element: Tables },
  { path: '/base/tabs', name: 'Tabs', element: Tabs },
  { path: '/base/tooltips', name: 'Tooltips', element: Tooltips },
  { path: '/base/virtual-scroller', name: 'VirtualScroller', element: VirtualScroller },
  {
    path: '/buttons',
    name: <Translation>{(t) => t('buttons')}</Translation>,
    element: Buttons,
    exact: true,
  },
  { path: '/buttons/buttons', name: 'Buttons', element: Buttons },
  { path: '/buttons/button-groups', name: 'Button Groups', element: ButtonGroups },
  { path: '/buttons/loading-buttons', name: 'Loading Buttons', element: LoadingButtons },
  { path: '/buttons/dropdowns', name: 'Dropdowns', element: Dropdowns },
  {
    path: '/forms',
    name: <Translation>{(t) => t('forms')}</Translation>,
    element: FormControl,
    exact: true,
  },
  { path: '/forms/date-picker', name: 'Date Picker', element: DatePicker },
  { path: '/forms/date-range-picker', name: 'Date Range Picker', element: DateRangePicker },
  { path: '/forms/checks-radios', name: 'Checks & Radios', element: ChecksRadios },
  { path: '/forms/floating-labels', name: 'Floating Labels', element: FloatingLabels },
  { path: '/forms/form-control', name: 'Form Control', element: FormControl },
  { path: '/forms/input-group', name: 'Input Group', element: InputGroup },
  { path: '/forms/layout', name: 'Layout', element: Layout },
  { path: '/forms/multi-select', name: 'Multi Select', element: MultiSelect },
  { path: '/forms/select', name: 'Select', element: Select },
  { path: '/forms/range', name: 'Range', element: Range },
  { path: '/forms/range-slider', name: 'RangeSlider', element: RangeSlider },
  { path: '/forms/rating', name: 'Rating', element: Rating },
  { path: '/forms/time-picker', name: 'Time Picker', element: TimePicker },
  { path: '/forms/validation', name: 'Validation', element: Validation },
  {
    path: '/icons',
    exact: true,
    name: <Translation>{(t) => t('icons')}</Translation>,
    element: CoreUIIcons,
  },
  { path: '/icons/coreui-icons', name: 'CoreUI Icons', element: CoreUIIcons },
  { path: '/icons/flags', name: 'Flags', element: Flags },
  { path: '/icons/brands', name: 'Brands', element: Brands },
  {
    path: '/notifications',
    name: <Translation>{(t) => t('notifications')}</Translation>,
    element: Alerts,
    exact: true,
  },
  { path: '/notifications/alerts', name: 'Alerts', element: Alerts },
  { path: '/notifications/badges', name: 'Badges', element: Badges },
  { path: '/notifications/modals', name: 'Modals', element: Modals },
  { path: '/notifications/toasts', name: 'Toasts', element: Toasts },
  {
    path: '/plugins',
    name: <Translation>{(t) => t('plugins')}</Translation>,
    element: FullCalendar,
    exact: true,
  },
  {
    path: '/plugins/full-calendar',
    name: 'FullCalendar',
    element: FullCalendar,
  },
  {
    path: '/plugins/charts',
    name: <Translation>{(t) => t('charts')}</Translation>,
    element: Charts,
  },
  { path: '/plugins/google-maps', name: 'GoogleMaps', element: GoogleMaps },
  { path: '/smart-table', name: 'Smart Table', element: SmartTable },
  { path: '/widgets', name: <Translation>{(t) => t('widgets')}</Translation>, element: Widgets },
  {
    path: '/apps',
    name: <Translation>{(t) => t('apps')}</Translation>,
    element: Invoice,
    exact: true,
  },
  { path: '/apps/invoicing', name: 'Invoice', element: Invoice, exact: true },
  { path: '/apps/invoicing/invoice', name: 'Invoice', element: Invoice },
  { path: '/apps/email', name: 'Email', exact: true },
  { path: '/apps/email/inbox', name: 'Inbox', exact: true },
  { path: '/apps/email/compose', name: 'Compose', exact: true },
  { path: '/apps/email/message', name: 'Message', exact: true },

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
