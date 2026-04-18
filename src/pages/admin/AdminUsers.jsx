import React, { useEffect, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Avatar, Chip,
  CircularProgress, TextField, Grid, IconButton, Tooltip
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings'
import PersonIcon from '@mui/icons-material/Person'
import { ref, get, remove } from 'firebase/database'
import { db } from '../../services/firebaseConfig'
import { useAuth } from '../../contexts/AuthContext'
import { ADMIN_MENU } from './AdminDashboard'
import MainLayout from '../../components/layout/MainLayout'

export default function AdminUsers() {
  const { currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = () => {
    get(ref(db, 'users')).then(snapshot => {
      if (!snapshot.exists()) return setLoading(false)
      const data = Object.entries(snapshot.val()).map(([uid, val]) => ({ uid, ...val }))
      setUsers(data)
      setLoading(false)
    })
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (u) => {
    if (u.uid === currentUser.uid) return alert('Vous ne pouvez pas supprimer votre propre compte.')
    if (!window.confirm(`Supprimer le compte de ${u.nom || u.email} ?`)) return
    await remove(ref(db, `users/${u.uid}`))
    load()
  }

  const filtered = users.filter(u =>
    u.nom?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const admins = filtered.filter(u => u.role === 'admin')
  const comptables = filtered.filter(u => u.role === 'user')

  return (
    <MainLayout menuItems={ADMIN_MENU} title="Administration">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">
          Gestion des Utilisateurs
          <Chip label={`${users.length} comptes`} size="small" color="primary" sx={{ ml: 2 }} />
        </Typography>
      </Box>

      <TextField
        label="Rechercher un utilisateur" size="small" value={search}
        onChange={e => setSearch(e.target.value)} sx={{ mb: 3, width: 300 }}
      />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : (
        <>
          {/* Administrateurs */}
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <AdminPanelSettingsIcon color="secondary" />
            Administrateurs ({admins.length})
          </Typography>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {admins.length === 0 ? (
              <Grid item xs={12}>
                <Typography color="text.secondary" sx={{ pl: 1 }}>Aucun administrateur</Typography>
              </Grid>
            ) : admins.map(u => (
              <Grid item xs={12} sm={6} md={4} key={u.uid}>
                <Card sx={{ borderLeft: '4px solid #f59e0b' }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: '#f59e0b', fontWeight: 'bold' }}>
                      {(u.nom || 'A')[0].toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body1" fontWeight="bold" noWrap>{u.nom || '—'}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{u.email}</Typography>
                      <Chip label="Administrateur" size="small" color="warning" sx={{ mt: 0.5 }} />
                    </Box>
                    {u.uid !== currentUser.uid && (
                      <Tooltip title="Supprimer">
                        <IconButton size="small" color="error" onClick={() => handleDelete(u)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Comptables */}
          <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonIcon color="primary" />
            Comptables ({comptables.length})
          </Typography>
          <Grid container spacing={2}>
            {comptables.length === 0 ? (
              <Grid item xs={12}>
                <Typography color="text.secondary" sx={{ pl: 1 }}>Aucun comptable</Typography>
              </Grid>
            ) : comptables.map(u => (
              <Grid item xs={12} sm={6} md={4} key={u.uid}>
                <Card sx={{ borderLeft: '4px solid #0ea5e9' }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: '#0ea5e9', fontWeight: 'bold' }}>
                      {(u.nom || 'U')[0].toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body1" fontWeight="bold" noWrap>{u.nom || '—'}</Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>{u.email}</Typography>
                      <Chip label="Comptable" size="small" color="primary" sx={{ mt: 0.5 }} />
                    </Box>
                    <Tooltip title="Supprimer">
                      <IconButton size="small" color="error" onClick={() => handleDelete(u)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </MainLayout>
  )
}
