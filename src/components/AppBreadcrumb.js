import React from 'react'

const AppBreadcrumb = () => {

  const getRouteName = (pathname, routes) => {
    const currentRoute = routes.find((route) => route.path === pathname)
    return currentRoute ? currentRoute.name : false
  }
}

export default React.memo(AppBreadcrumb)
