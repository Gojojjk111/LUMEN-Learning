import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { I18nProvider } from './i18n/index.jsx';
import { StoreProvider } from './store.jsx';
import { SettingsProvider } from './settings.jsx';
import { MascotProvider } from './components/Mascot.jsx';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });
createRoot(document.getElementById('root')).render(
  <I18nProvider><SettingsProvider><StoreProvider><MascotProvider><App /></MascotProvider></StoreProvider></SettingsProvider></I18nProvider>
);
