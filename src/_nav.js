import React from 'react'
import CIcon from '@coreui/icons-react'
import FuelNozzle from './assets/images/FuelNozzle.svg'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGasPump , faToiletsPortable } from '@fortawesome/free-solid-svg-icons';
import { faHand } from '@fortawesome/free-regular-svg-icons';
import {
  cilCalculator,
  cilCalendar,
  cilChartPie,
  cilCursor,
  cilEnvelopeOpen,
  cilGrid,
  cilLayers,
  cilMap,
  cilNotes,
  cilSpreadsheet,
  cilDollar,
  cilBeaker,
  cilPaintBucket,
  cilBriefcase,
  cilLibrary,
  cilViewQuilt,
  cilWc,
  cilFork,
  cilIndustry,
  cilGarage,
  cilTruck,
  cilLocomotive,
  cilFilter,
  cilBarChart,
  cilGroup,
  cilUser,
  cilLowVision,
  cilEqualizer,
  cilControl,
  cilFilterSquare,
  cilDrop,
  cilLocationPin,
  cilSitemap,
  cilSettings,

} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react-pro'
import { Translation } from 'react-i18next'
import './scss/style.scss'

const _nav = [
  {
    component: CNavTitle,
    name: <Translation>{(t) => t('Modules')}</Translation>,
  },
  {
    component: CNavGroup,
    name: <Translation>{(t) => t('Data Entry')}</Translation>,
    to: '/buttons',
    icon: <CIcon icon={cilCursor} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Price')}</Translation>,
        to: '/custom-price',
        icon: <CIcon icon={cilDollar} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Fuel Loading')}</Translation>,
        to: '/custom-fuelloading',
        icon: <CIcon icon={cilPaintBucket} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Stock Adjustment')}</Translation>,
        to: '/custom-stockadjustment',
        icon: <CIcon icon={cilBeaker} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Job Assignment')}</Translation>,
        to: '/custom-jobassignment',
        icon: <CIcon icon={cilBriefcase} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Manual Feuling')}</Translation>,
        to: '/custom-manual',
        icon: <FontAwesomeIcon icon={faHand} className="nav-icon"/>,
        style: { marginLeft: '10px' }
      },
    ],
  },
  {
    component: CNavGroup,
    name: <Translation>{(t) => t('Master Data')}</Translation>,
    icon: <CIcon icon={cilLibrary} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Department')}</Translation>,
        //to: '/forms/form-control',
        to: '/custom-department',
        icon: <CIcon icon={cilViewQuilt} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Employee')}</Translation>,
        to: '/custom-employee',
        icon: <CIcon icon={cilWc} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Route')}</Translation>,
        to: '/custom-route',
        icon: <CIcon icon={cilFork} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Supplier')}</Translation>,
        to: '/custom-supplier',
        icon: <CIcon icon={cilIndustry} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Truck Type')}</Translation>,
        to: '/custom-trucktype',
        icon: <CIcon icon={cilGarage} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Truck')}</Translation>,
        to: '/custom-truck',
        icon: <CIcon icon={cilTruck} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Truck Tail')}</Translation>,
        to: '/custom-trucktail',
        icon: <CIcon icon={cilLocomotive} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
    ],
  },
  {
    component: CNavGroup,
    name: <Translation>{(t) => t('Reports')}</Translation>,
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Stock Adjustment')}</Translation>,
        to: '/custom-stockreport',
        icon: <CIcon icon={cilBeaker} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Fuel Consumption')}</Translation>,
        to: '/custom-consumption',
        icon: <CIcon icon={cilFilter} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Fuel Level')}</Translation>,
        to: '/forms/checks-radios', 
        icon: <CIcon icon={cilBarChart} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Fuel Loading')}</Translation>,
        to: '/custom-fuelreport',
        icon: <CIcon icon={cilPaintBucket} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
    ],
  },
  {
    component: CNavTitle,
    name: <Translation>{(t) => t('Configurations')}</Translation>,
  },
  {
    component: CNavGroup,
    name: <Translation>{(t) => t('Users')}</Translation>,
    icon: <CIcon icon={cilGroup} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: <Translation>{(t) => t('User')}</Translation>,
        to: '/custom-user',
        icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Level')}</Translation>,
        to: '/custom-level',
        icon: <CIcon icon={cilLowVision} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
    ],
  },
  {
    component: CNavGroup,
    name: <Translation>{(t) => t('Controller')}</Translation>,
    icon: <CIcon icon={cilEqualizer} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: <Translation>{(t) => t('ASG CTL')}</Translation>,
        to: '/custom-asgctl',
        icon: <CIcon icon={cilControl} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Fuel Type')}</Translation>,
        to: '/custom-fueltype',
        icon: <CIcon icon={cilFilterSquare} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Fuel Name')}</Translation>,
        to: '/custom-fuelname',
        icon: <CIcon icon={cilDrop} customClassName="nav-icon" />,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Tank')}</Translation>,
        to: '/custom-tank',
        icon: <FontAwesomeIcon icon={faToiletsPortable} className="nav-icon"/>,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Dispenser')}</Translation>,
        to: '/custom-dispenser',
        icon: <FontAwesomeIcon icon={faGasPump} className="nav-icon"/>,
        style: { marginLeft: '10px' }
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Nozzle')}</Translation>,
        to: '/custom-nozzle',
        icon: <img src={FuelNozzle} alt="Nozzle Icon" className="nav-icon FuelNozzle-icon" />,
        style: { marginLeft: '10px' }
      },
    ],
  },

      {
        component: CNavItem,
        name: <Translation>{(t) => t('Branch')}</Translation>,
        to: '/custom-branch',
        icon: <CIcon icon={cilLocationPin} customClassName="nav-icon" />,
      },
      {
        component: CNavItem,
        name: <Translation>{(t) => t('Setting')}</Translation>,
        to: '/custom-setting',
        icon: <CIcon icon={cilSettings} customClassName="nav-icon" />,
      }
]


export default _nav
