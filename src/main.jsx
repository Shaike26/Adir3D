import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/frank-ruhl-libre/hebrew-500.css';
import '@fontsource/heebo/hebrew-400.css';
import '@fontsource/heebo/latin-400.css';
import App from './App.jsx';
import './index.css';
import './rann/rann.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
