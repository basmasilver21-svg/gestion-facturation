import React, { useState } from 'react'
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Alert, CircularProgress, Tabs, Tab, InputAdornment, IconButton, Divider
} from '@mui/material'
import EmailIcon from '@mui/icons-material/Email'
import LockIcon from '@mui/icons-material/Lock'
import PersonIcon from '@mui/icons-material/Person'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const loginSchema = Yup.object({
  email: Yup.string().email('Email invalide').required('Requis'),
  password: Yup.string().min(6, 'Min 6 caractères').required('Requis')
})

const registerSchema = loginSchema.shape({
  nom: Yup.string().required('Requis'),
  role: Yup.string().oneOf(['user', 'admin']).required()
})

export default function Login() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState(0)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const formik = useFormik({
    initialValues: { email: '', password: '', nom: '', role: 'user' },
    validationSchema: tab === 0 ? loginSchema : registerSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      setError('')
      try {
        if (tab === 0) {
          const { profile } = await login(values.email, values.password)
          navigate(profile?.role === 'admin' ? '/admin' : '/user')
        } else {
          await register(values.email, values.password, values.role, values.nom)
          navigate(values.role === 'admin' ? '/admin' : '/user')
        }
      } catch (e) {
        setError('Email ou mot de passe incorrect')
      }
      setSubmitting(false)
    }
  })

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(160deg, #0a1628 0%, #0d2137 40%, #0a3d5c 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Halos décoratifs */}
      <Box sx={{
        position: 'absolute', width: 600, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(14,165,233,0.12) 0%, transparent 70%)',
        top: -200, left: -200
      }} />
      <Box sx={{
        position: 'absolute', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(251,191,36,0.08) 0%, transparent 70%)',
        bottom: -150, right: -100
      }} />
      <Box sx={{
        position: 'absolute', width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)',
        top: '40%', right: '25%'
      }} />

      {/* Card */}
      <Card sx={{
        width: '100%',
        maxWidth: 460,
        mx: 2,
        borderRadius: 5,
        background: 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 25px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)',
        position: 'relative',
        zIndex: 1
      }}>
        <CardContent sx={{ p: 4 }}>

          {/* Logo + Titre */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{
              width: 72, height: 72, borderRadius: '22px',
              background: 'linear-gradient(135deg, #0ea5e9, #f59e0b)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mx: 'auto', mb: 2,
              boxShadow: '0 8px 32px rgba(14,165,233,0.45)'
            }}>
              <ReceiptLongIcon sx={{ fontSize: 38, color: 'white' }} />
            </Box>
            <Typography variant="h5" fontWeight="bold" sx={{
              background: 'linear-gradient(135deg, #ffffff, #7dd3fc)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Gestion Facturation
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)', mt: 0.5 }}>
              Connectez-vous à votre espace
            </Typography>
          </Box>

          <Divider sx={{ mb: 3, borderColor: 'rgba(255,255,255,0.1)' }} />

          {/* Tabs */}
          <Tabs
            value={tab}
            onChange={(_, v) => { setTab(v); setError('') }}
            variant="fullWidth"
            sx={{
              mb: 3,
              bgcolor: 'rgba(255,255,255,0.06)',
              borderRadius: 2,
              p: 0.5,
              '& .MuiTabs-indicator': { display: 'none' },
              '& .MuiTab-root': {
                borderRadius: 1.5,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: 14,
                color: 'rgba(255,255,255,0.5)',
                transition: 'all 0.2s'
              },
              '& .Mui-selected': {
                background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
                color: 'white !important',
                boxShadow: '0 4px 12px rgba(14,165,233,0.4)'
              }
            }}
          >
            <Tab label="Connexion" />
            <Tab label="Inscription" />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{
              mb: 2, borderRadius: 2,
              bgcolor: 'rgba(239,68,68,0.15)',
              color: '#fca5a5',
              border: '1px solid rgba(239,68,68,0.3)',
              '& .MuiAlert-icon': { color: '#fca5a5' }
            }}>
              {error}
            </Alert>
          )}

          <form onSubmit={formik.handleSubmit}>
            {tab === 1 && (
              <TextField
                fullWidth label="Nom complet" name="nom"
                value={formik.values.nom} onChange={formik.handleChange}
                error={formik.touched.nom && Boolean(formik.errors.nom)}
                helperText={formik.touched.nom && formik.errors.nom}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><PersonIcon sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }} /></InputAdornment>
                }}
                sx={{ mb: 2, ...fieldStyle }}
              />
            )}

            <TextField
              fullWidth label="Adresse email" name="email" type="email"
              value={formik.values.email} onChange={formik.handleChange}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              InputProps={{
                startAdornment: <InputAdornment position="start"><EmailIcon sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }} /></InputAdornment>
              }}
              sx={{ mb: 2, ...fieldStyle }}
            />

            <TextField
              fullWidth label="Mot de passe" name="password"
              type={showPassword ? 'text' : 'password'}
              value={formik.values.password} onChange={formik.handleChange}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              InputProps={{
                startAdornment: <InputAdornment position="start"><LockIcon sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }} /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowPassword(!showPassword)}
                      sx={{ color: 'rgba(255,255,255,0.4)' }}>
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
              sx={{ mb: 2, ...fieldStyle }}
            />

            {tab === 1 && (
              <TextField
                fullWidth select label="Rôle" name="role"
                value={formik.values.role} onChange={formik.handleChange}
                SelectProps={{ native: true }}
                sx={{ mb: 2, ...fieldStyle }}
              >
                <option value="user">Comptable (User)</option>
                <option value="admin">Administrateur</option>
              </TextField>
            )}

            <Button
              type="submit" fullWidth variant="contained" size="large"
              disabled={formik.isSubmitting}
              sx={{
                py: 1.6, mt: 1,
                background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 50%, #f59e0b 100%)',
                boxShadow: '0 4px 20px rgba(14,165,233,0.45)',
                fontWeight: 700, fontSize: 15,
                borderRadius: 2,
                border: 'none',
                '&:hover': {
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 50%, #d97706 100%)',
                  boxShadow: '0 6px 28px rgba(14,165,233,0.6)',
                  transform: 'translateY(-1px)'
                },
                transition: 'all 0.2s'
              }}
            >
              {formik.isSubmitting
                ? <CircularProgress size={24} color="inherit" />
                : tab === 0 ? 'Se connecter' : 'Créer le compte'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  )
}

const fieldStyle = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'rgba(255,255,255,0.06)',
    borderRadius: 2,
    color: 'white',
    '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
    '&:hover fieldset': { borderColor: 'rgba(14,165,233,0.5)' },
    '&.Mui-focused fieldset': { borderColor: '#0ea5e9' }
  },
  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.45)' },
  '& .MuiInputLabel-root.Mui-focused': { color: '#7dd3fc' },
  '& .MuiFormHelperText-root': { color: '#fca5a5' }
}
