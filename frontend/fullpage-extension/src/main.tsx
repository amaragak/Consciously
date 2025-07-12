import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { store } from './store';
import { Provider } from 'react-redux';
import { ReduxProvider } from './store/ReduxProvider';

// Temporary: Disable AWS/Amplify configuration for testing
console.log('Extension loading without AWS dependencies...');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* <Provider store={store}> */}
    {/* <ReduxProvider> */}
      <App />
    {/* </ReduxProvider> */}
    {/* </Provide r> */}
  </React.StrictMode>,
) 
