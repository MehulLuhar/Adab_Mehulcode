
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AppProviders } from './app/Providers.tsx';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Fatal: Root element #root not found in DOM.");
}

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>
);
