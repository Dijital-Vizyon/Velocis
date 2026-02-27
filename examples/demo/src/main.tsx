import React from 'react';
import ReactDOM from 'react-dom/client';
import Dashboard from './routes/dashboard';
import { initVelocis, initZigCore } from 'velocis';

// Initialize both Wasm-native runtimes (Rust & Zig)
Promise.all([
  initVelocis(),
  initZigCore('/velocis_core_zig.wasm')
]).then(() => {
  console.log('🚀 Velocis Wasm Runtimes Initialized (Rust + Zig)');
  
  const rootElement = document.querySelector('[data-velocis-island="dashboard-island"]');
  if (rootElement) {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <Dashboard />
      </React.StrictMode>
    );
  }
});
