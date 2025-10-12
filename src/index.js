import 'whatwg-fetch';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

// Ensure Request constructor is available
if (typeof globalThis.Request === 'undefined' && typeof globalThis.fetch !== 'undefined') {
  globalThis.Request = globalThis.fetch;
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

