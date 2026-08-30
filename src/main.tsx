import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App.tsx';
import { StoreProvider } from './store/storeContext';

// The store wraps everything, including the router: the guard on the
// role-scoped routes reads the session from it, and so does the login screen.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
