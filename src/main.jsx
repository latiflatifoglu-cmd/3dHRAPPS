import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import '@/index.css';
import { AuthProvider } from '@/contexts/SupabaseAuthContext.jsx';
import { Toaster } from "@/components/ui/toaster.jsx";

const AppWrapper = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <>
    <BrowserRouter>
      <AppWrapper />
      <Toaster />
    </BrowserRouter>
  </>
);