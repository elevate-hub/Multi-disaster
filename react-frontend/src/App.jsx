import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';

import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import Dashboard from './pages/Dashboard';
import Predictions from './pages/Predictions';
import Transactions from './pages/Transactions';
import Reports from './pages/Reports';
import Admin from './pages/Admin';
import SubmitData from './pages/SubmitData';
import LoginPage from './pages/LoginPage';
import { useAuth } from './hooks/useContext';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#4fd1c5' },
    secondary: { main: '#7c3aed' },
    background: { default: '#08111d', paper: '#111c2e' },
    text: { primary: '#e6edf8', secondary: '#9fb3c8' },
    warning: { main: '#f59e0b' },
    error: { main: '#ef4444' },
    success: { main: '#34d399' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
});

function AppRoutes() {
  const { account } = useAuth();

  if (!account) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/predictions" element={<Predictions />} />
      <Route path="/transactions" element={<Transactions />} />
      <Route path="/submit-data" element={<SubmitData />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <DataProvider>
            <AppRoutes />
          </DataProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
