import {StrictMode} from 'react';
console.log('MAIN.TSX IS RUNNING');
import {createRoot} from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import {Toaster, toast} from 'react-hot-toast';
import App from './App.tsx';
import './index.css';

// Global error handler for fetch failures
window.addEventListener('unhandledrejection', (event) => {
  if (event.reason && event.reason.message === 'Failed to fetch') {
    console.error('Global Network Error:', event.reason);
    toast.error('Network Connection Error: Please check your internet connection and Supabase configuration.', {
      id: 'network-error',
      duration: 5000
    });
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <App />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
