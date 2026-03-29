import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './auth';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { BrowserRouter } from 'react-router-dom';

const queryClient = new QueryClient();

window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
  // Optionally display a message on the body if root is empty
  const root = document.getElementById('root');
  if (root && root.innerHTML === '') {
    root.innerHTML = `<div style="padding: 20px; color: red; font-family: sans-serif;">
      <h2>Kritická chyba aplikácie</h2>
      <p>${event.error?.message || 'Neznáma chyba'}</p>
      <button onclick="window.location.reload()">Obnoviť stránku</button>
    </div>`;
  }
});

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

