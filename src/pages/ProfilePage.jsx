import React, { useState } from 'react'
import {
  Box, Card, CardContent, Typography, Avatar, Grid,
  TextField, Button, Divider, Chip, Alert, CircularProgress
} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import EmailIcon from '@mui/icons-material/Email'
import BadgeIcon from '@mui/icons-material/Badge'
import LockIcon from '@mui/icons-material/Lock'
import SaveIcon from '@mui/icons-material/Save'
import DashboardIcon from '@mui/icons-material/Dashboard'
import ReceiptIcon from '@mui/icons-material/Receipt'
import PeopleIcon from '@mui/icons-material/People'
import HistoryIcon from '@mui/icons-material/History'
import InventoryIcon from '@mui/icons-material/Inventory'
import CategoryIcon from '@mui/icons-material/Category'
import ChecklistIcon from '@mui/icons-material/Checklist'
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'
import { auth } from '../services/firebaseConfig'
import { saveUserProfile } from '../services/firebaseService'
import { useAuth } from '../contexts/AuthContext'
import MainLayout from '../components/layout/MainLayout'

const USER_MENU = [
  { label: 'Dashboard', path: '/user', icon: <DashboardIcon /> },
  { label: 'Nouvelle Facture', path: '/user/facture/new', icon: <ReceiptIcon /> },
  { label: 'Mes Factures', path: '/user/factures', icon: <HistoryIcon /> },
  { label: 'Clients', path: '/user/clients', icon: <PeopleIcon /> }
]

const ADMIN_MENU = [
  { label: 'Dashboard', path: '/admin', icon: <DashboardIcon /> },
  { label: 'Validation Factures', path: '/admin/validation', icon: <ChecklistIcon /> },
  { label: 'Articles', path: '/admin/articles', icon: <InventoryIcon />, divider: true },
  { label: 'Catégories', path: '/admin/categories', icon: <CategoryIcon /> }
]

export default function ProfilePage() {
  const { currentUser, userProfile } = useAuth()
  const isAdmin = userProfile?.role === 'admin'
  const menu = isAdmin ? ADMIN_MENU : USER_MENU

  const [nom, setNom] = useState(userProfile?.nom || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [changingPwd, setChangingPwd] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSaveNom = async () => {
    if (!nom.trim()) return
    setSaving(true)
    setSuccessMsg('')
    setErrorMsg('')
    try {
      await saveUserProfile(currentUser.uid, { ...userProfile, nom })
      setSuccessMsg('Nom mis à jour avec succès.')
    } catch (e) {
      setErrorMsg('Erreur lors de la mise à jour.')
    }
    setSaving(false)
  }

  const handleChangePassword = async () => {
    setSuccessMsg('')
    setErrorMsg('')
    if (newPassword !== confirmPassword) return setErrorMsg('Les mots de passe ne correspondent pas.')
    if (newPassword.length < 6) return setErrorMsg('Le mot de passe doit contenir au moins 6 caractères.')
    setChangingPwd(true)
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword)
      await reauthenticateWithCredential(currentUser, credential)
      await updatePassword(currentUser, newPassword)
      setSuccessMsg('Mot de passe modifié avec succès.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (e) {
      setErrorMsg('Mot de passe actuel incorrect.')
    }
    setChangingPwd(false)
  }

  return (
    <MainLayout menuItems={menu} title={isAdmin ? 'Administration' : 'Espace Comptable'}>
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>Mon Profil</Typography>

      {successMsg && <Alert severity="success" sx={{ mb: 2 }}>{successMsg}</Alert>}
      {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

      <Grid container spacing={3}>
        {/* Carte infos */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Avatar sx={{
                width: 90, height: 90, mx: 'auto', mb: 2,
                background: 'linear-gradient(135deg, #0ea5e9, #f59e0b)',
                fontSize: 36, fontWeight: 'bold'
              }}>
                {(userProfile?.nom || 'U')[0].toUpperCase()}
              </Avatar>
              <Typography variant="h6" fontWeight="bold">{userProfile?.nom}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{currentUser?.email}</Typography>
              <Chip
                label={isAdmin ? 'Administrateur' : 'Comptable'}
                color={isAdmin ? 'secondary' : 'primary'}
                icon={<BadgeIcon />}
              />
              <Divider sx={{ my: 3 }} />
              <Box sx={{ textAlign: 'left' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <PersonIcon color="action" fontSize="small" />
                  <Typography variant="body2"><strong>Nom :</strong> {userProfile?.nom}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <EmailIcon color="action" fontSize="small" />
                  <Typography variant="body2" noWrap><strong>Email :</strong> {currentUser?.email}</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BadgeIcon color="action" fontSize="small" />
                  <Typography variant="body2"><strong>Rôle :</strong> {isAdmin ? 'Administrateur' : 'Comptable'}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Modifier infos */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Modifier les informations
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Nom complet" value={nom}
                    onChange={e => setNom(e.target.value)}
                    InputProps={{ startAdornment: <PersonIcon color="action" sx={{ mr: 1 }} fontSize="small" /> }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Email" value={currentUser?.email}
                    disabled
                    InputProps={{ startAdornment: <EmailIcon color="action" sx={{ mr: 1 }} fontSize="small" /> }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Rôle" value={isAdmin ? 'Administrateur' : 'Comptable'} disabled />
                </Grid>
              </Grid>
              <Button
                variant="contained" startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                onClick={handleSaveNom} disabled={saving} sx={{ mt: 2 }}
              >
                Enregistrer
              </Button>
            </CardContent>
          </Card>

          {/* Changer mot de passe */}
          <Card>
            <CardContent>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Changer le mot de passe
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth label="Mot de passe actuel" type="password"
                    value={currentPassword} onChange={e => setCurrentPassword(e.target.value)}
                    InputProps={{ startAdornment: <LockIcon color="action" sx={{ mr: 1 }} fontSize="small" /> }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Nouveau mot de passe" type="password"
                    value={newPassword} onChange={e => setNewPassword(e.target.value)}
                    InputProps={{ startAdornment: <LockIcon color="action" sx={{ mr: 1 }} fontSize="small" /> }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth label="Confirmer le mot de passe" type="password"
                    value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                    InputProps={{ startAdornment: <LockIcon color="action" sx={{ mr: 1 }} fontSize="small" /> }}
                  />
                </Grid>
              </Grid>
              <Button
                variant="outlined" color="warning"
                startIcon={changingPwd ? <CircularProgress size={18} color="inherit" /> : <LockIcon />}
                onClick={handleChangePassword} disabled={changingPwd} sx={{ mt: 2 }}
              >
                Modifier le mot de passe
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </MainLayout>
  )
}
