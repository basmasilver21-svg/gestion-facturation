import React, { useEffect, useState } from 'react'
import {
  Grid, Card, CardContent, Typography, Box, Button, Chip, CircularProgress
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import ReceiptIcon from '@mui/icons-material/Receipt'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import HourglassIcon from '@mui/icons-material/HourglassEmpty'
import CancelIcon from '@mui/icons-material/Cancel'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import DashboardIcon from '@mui/icons-material/Dashboard'
import PeopleIcon from '@mui/icons-material/People'
import HistoryIcon from '@mui/icons-material/History'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getFacturesByUser } from '../../services/firebaseService'
import MainLayout from '../../components/layout/MainLayout'

const USER_MENU = [
  { label: 'Dashboard', path: '/user', icon: <DashboardIcon /> },
  { label: 'Nouvelle Facture', path: '/user/facture/new', icon: <ReceiptIcon /> },
  { label: 'Mes Factures', path: '/user/factures', icon: <HistoryIcon /> },
  { label: 'Clients', path: '/user/clients', icon: <PeopleIcon /> }
]

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ borderLeft: `4px solid ${color}` }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="body2" color="text.secondary">{title}</Typography>
          <Typography variant="h4" fontWeight="bold" color={color}>{value}</Typography>
        </Box>
        <Box sx={{ color, opacity: 0.7, fontSize: 40 }}>{icon}</Box>
      </Box>
    </CardContent>
  </Card>
)

export default function UserDashboard() {
  const { currentUser, userProfile } = useAuth()
  const navigate = useNavigate()
  const [factures, setFactures] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getFacturesByUser(currentUser.uid).then(data => {
      setFactures(data)
      setLoading(false)
    })
  }, [currentUser.uid])

  const stats = {
    total: factures.length,
    validees: factures.filter(f => f.statut === 'validee').length,
    attente: factures.filter(f => f.statut === 'en_attente').length,
    rejetees: factures.filter(f => f.statut === 'rejetee').length,
    montantTotal: factures.filter(f => f.statut === 'validee').reduce((s, f) => s + (f.totaux?.totalTTC || 0), 0)
  }

  const statutChip = (statut) => {
    const map = {
      validee: { label: 'Validée', color: 'success' },
      en_attente: { label: 'En attente', color: 'warning' },
      rejetee: { label: 'Rejetée', color: 'error' }
    }
    const s = map[statut] || { label: statut, color: 'default' }
    return <Chip label={s.label} color={s.color} size="small" />
  }

  return (
    <MainLayout menuItems={USER_MENU} title="Espace Comptable">
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" fontWeight="bold">
          Bonjour, {userProfile?.nom || 'Comptable'} 
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/user/facture/new')}>
          Nouvelle Facture
        </Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard title="Total Factures" value={stats.total} icon={<ReceiptIcon fontSize="inherit" />} color="#1976d2" />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard title="Montant Encaissé" value={`${stats.montantTotal.toFixed(0)} DH`} icon={<TrendingUpIcon fontSize="inherit" />} color="#4caf50" />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard title="Validées" value={stats.validees} icon={<CheckCircleIcon fontSize="inherit" />} color="#2e7d32" />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard title="En attente" value={stats.attente} icon={<HourglassIcon fontSize="inherit" />} color="#ff9800" />
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <StatCard title="Rejetées" value={stats.rejetees} icon={<CancelIcon fontSize="inherit" />} color="#f44336" />
            </Grid>
          </Grid>

          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>Mes dernières factures</Typography>
              {factures.length === 0 ? (
                <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                  Aucune facture. Créez votre première facture.
                </Typography>
              ) : (
                <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                  <Box component="thead">
                    <Box component="tr" sx={{ bgcolor: 'grey.100' }}>
                      {['Numéro', 'Date', 'Total TTC', 'Statut'].map(h => (
                        <Box component="th" key={h} sx={{ p: 1.5, textAlign: 'left', fontWeight: 'bold', fontSize: 14 }}>{h}</Box>
                      ))}
                    </Box>
                  </Box>
                  <Box component="tbody">
                    {factures.slice(0, 10).map(f => (
                      <Box component="tr" key={f.id} sx={{ borderBottom: '1px solid #eee', '&:hover': { bgcolor: 'grey.50' } }}>
                        <Box component="td" sx={{ p: 1.5, fontSize: 14 }}>{f.numero}</Box>
                        <Box component="td" sx={{ p: 1.5, fontSize: 14 }}>{new Date(f.createdAt).toLocaleDateString('fr-FR')}</Box>
                        <Box component="td" sx={{ p: 1.5, fontSize: 14, fontWeight: 'bold' }}>{f.totaux?.totalTTC?.toFixed(2)} DH</Box>
                        <Box component="td" sx={{ p: 1.5 }}>{statutChip(f.statut)}</Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </MainLayout>
  )
}
