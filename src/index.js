import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { CookiesProvider } from 'react-cookie';
import 'core-js'
import App from './App'
import store from './store'
import './scss/style.scss'
import './scss/fontsGoogleapisRoboto.scss'
import './i18n'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <CookiesProvider >
      <App />
    </CookiesProvider>
  </Provider>
)
