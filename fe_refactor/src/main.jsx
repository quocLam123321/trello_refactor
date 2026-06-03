// import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// react-router
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
// redux
import { store } from './redux/store.js'
import { Provider } from 'react-redux'
// redux persist
import { PersistGate } from 'redux-persist/integration/react'
import { persistStore } from 'redux-persist'
const persistor = persistStore(store)
// inject store
import { injectStore } from './utils/authorizeAxios'
injectStore(store)
// tooltip provider
// import { TooltipProvider } from '~/components/ui/tooltip'

createRoot(document.getElementById('root')).render(
  // <StrictMode>
  <Provider store={store}>
    <PersistGate persistor={persistor}>
      <BrowserRouter>
        {/* <TooltipProvider> */}
        <App />
        <ToastContainer closeOnClick />
        {/* </TooltipProvider> */}
      </BrowserRouter>
    </PersistGate>
  </Provider>
  // </StrictMode>
)
