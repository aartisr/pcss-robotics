import {StrictMode, lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AuthProvider } from './context/AuthContext';

const Admin = lazy(() => import('./editor/Admin'));
const isAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      {isAdmin ? <Suspense fallback={<div>Opening editor…</div>}><Admin /></Suspense> : <App />}
    </AuthProvider>
  </StrictMode>,
);
