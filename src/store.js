import { legacy_createStore as createStore } from 'redux'

const initialState = {
  ApiBranch: [],
  sidebarShow: true,
  asideShow: false,
  theme: 'light',

  username: localStorage.getItem('username') || '',
  token: localStorage.getItem('auth_token') || '',
  dayEnd: localStorage.getItem('dayEnd') || '',
  checkMilesByBranch: {}, // เก็บค่าของแต่ละสาขา เช่น { A: 0, B: 1 }
}

const changeState = (state = initialState, { type, ...rest }) => {
  switch (type) {
    case 'set':
      return { ...state, ...rest }

    //  เมื่อ login สำเร็จ
    case 'login':
      localStorage.setItem('username', rest.username)
      localStorage.setItem('auth_token', rest.token)
      localStorage.setItem('dayEnd', rest.dayEnd)
      return {
        ...state,
        username: rest.username,
        token: rest.token,
        dayEnd: rest.dayEnd,
      }

    case 'SET_REFRESH':
      return {
        ...state,
        checkMilesByBranch: {
          ...state.checkMilesByBranch,
          [rest.branchCode]: rest.check_miles,
        }
      }

    default:
      return state
  }
}


const store = createStore(changeState)
export default store
