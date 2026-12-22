import React from 'react'
import ReactDOM from 'react-dom/client'
import App from "./app/App"
import './styles/index.css'

// Signal readiness only after React has committed the real UI. Layout effects
// run before paint, so the loading/fallback screen cannot overlap the app.
function StartupReady() {
  React.useLayoutEffect(() => {
    window.dispatchEvent(new Event('datespot:ready'))
    document.getElementById('startup')?.remove()
    document.documentElement.removeAttribute('data-app-startup')
  }, [])
  return null
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <StartupReady />
  </React.StrictMode>,
)
