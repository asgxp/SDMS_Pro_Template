export const useAuth = () => {
  const user = JSON.parse(localStorage.getItem('token') || 'null')

  return {
    user,
    permissions: user?.LEVEL || {},
  }
}
