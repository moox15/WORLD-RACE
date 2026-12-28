import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import AdminPanel from './admin/AdminPanel';
import './styles.css';
const Root=window.location.pathname.startsWith('/admin')?AdminPanel:App;
createRoot(document.getElementById('root')!).render(<React.StrictMode><Root/></React.StrictMode>);
