import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Temporary: Disable AWS/Amplify configuration for testing
console.log('Extension loading without AWS dependencies...');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
) 