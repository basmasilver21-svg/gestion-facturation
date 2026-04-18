import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/shared/PrivateRoute'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminArticles from './pages/admin/AdminArticles'
import AdminCategories from './pages/admin/AdminCategories'
import AdminValidation from './pages/admin/AdminValidation'
import AdminUsers from './pages/admin/AdminUsers'
import UserDashboard from './pages/user/UserDashboard'
import CreateInvoice from './pages/user/CreateInvoice'
import InvoiceHistory from './pages/user/InvoiceHistory'
import ClientManagement from './pages/user/ClientManagement'
import ProfilePage from './pages/ProfilePage'

const theme = createTheme({
  palette: {
    primary: {
      main: '#0ea5e9',
      light: '#38bdf8',
      dark: '#0284c7',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
      contrastText: '#ffffff'
    },
    background: {
      default: '#f0f4f8',
      paper: '#ffffff'
    },
    success: { main: '#10b981' },
    warning: { main: '#f59e0b' },
    error: { main: '#ef4444' }
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 }
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 16px rgba(14,165,233,0.08)',
          borderRadius: 14,
          border: '1px solid rgba(14,165,233,0.08)'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600
        }
      }
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 6 } }
    },
    MuiTextField: {
      styleOverrides: {
        root: { '& .MuiOutlinedInput-root': { borderRadius: 8 } }
      }
    }
  }
})

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<PrivateRoute role="admin"><AdminDashboard /></PrivateRoute>} />
            <Route path="/admin/articles" element={<PrivateRoute role="admin"><AdminArticles /></PrivateRoute>} />
            <Route path="/admin/categories" element={<PrivateRoute role="admin"><AdminCategories /></PrivateRoute>} />
            <Route path="/admin/validation" element={<PrivateRoute role="admin"><AdminValidation /></PrivateRoute>} />
            <Route path="/admin/users" element={<PrivateRoute role="admin"><AdminUsers /></PrivateRoute>} />
            <Route path="/user" element={<PrivateRoute role="user"><UserDashboard /></PrivateRoute>} />
            <Route path="/user/facture/new" element={<PrivateRoute role="user"><CreateInvoice /></PrivateRoute>} />
            <Route path="/user/factures" element={<PrivateRoute role="user"><InvoiceHistory /></PrivateRoute>} />
            <Route path="/user/clients" element={<PrivateRoute role="user"><ClientManagement /></PrivateRoute>} />
            <Route path="/user/profil" element={<PrivateRoute role="user"><ProfilePage /></PrivateRoute>} />
            <Route path="/admin/profil" element={<PrivateRoute role="admin"><ProfilePage /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
