import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import './reference-layout.css';
import './print.css';
import './print-paper.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
