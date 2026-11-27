import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { GenderProvider } from './context/GenderContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <GenderProvider>
        <App />
      </GenderProvider>
    </BrowserRouter>
  </React.StrictMode>
)
