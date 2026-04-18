import React, { useEffect, useState } from 'react'
import {
  Grid, Card, CardContent, Typography, Box, CircularProgress, Chip
} from '@mui/material'
import { BarChart } from '@mui/x-charts/BarChart'
import { PieChart } from '@mui/x-charts/PieChart'
import DashboardIcon from '@mui/icons-material/Dashboard'
import InventoryIcon from '@mui/icons-material/Inventory'
import CategoryIcon from '@mui/icons-material/Category'
import ChecklistIcon from '@mui/icons-material/Checklist'
import PeopleIcon from '@mui/icons-material/People'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import HourglassIcon from '@mui/icons-material/HourglassEmpty'
import CancelIcon from '@mui/icons-material/Cancel'
import EuroIcon from '@mui/icons-material/Euro'
import { subscribeFactures, getClients } from '../../services/firebaseService'
import MainLayout from '../../components/layout/MainLayout'

export const ADMIN_MENU = [
  { label: 'Dashboard', path: '/admin', icon: <DashboardIcon /> },
  { label: 'Validation Factures', path: '/admin/validation', icon: <ChecklistIcon /> },
  { label: 'Utilisateurs', path: '/admin/users', icon: <PeopleIcon />, divider: true },
  { label: 'Articles', path: '/admin/articles', icon: <InventoryIcon />, divider: true },
  { label: 'Catégories', path: '/admin/categories', icon: <CategoryIcon /> }
]

const KPICard = ({ title, value, icon, color, subtitle }) => (
  <Card sx={{ borderLeft: `5px solid ${color}`, height: '100%' }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>{title}</Typography>
          <Typography variant="h4" fontWeight="bold" color={color}>{value}</Typography>
          {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
        </Box>
        <Box sx={{ color, opacity: 0.6, fontSize: 40 }}>{icon}</Box>
      </Box>
    </CardContent>
  </Card>
)

export default function AdminDashboard() {
  const [factures, setFactures] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeFactures((data) => {
      setFactures(data)
      setLoading(false)
    })
    return unsub
  }, [])

  // KPIs
  const validees = factures.filter(f => f.statut === 'validee')
  const attente = factures.filter(f => f.statut === 'en_attente')
  const rejetees = factures.filter(f => f.statut === 'rejetee')
  const totalEncaisse = validees.reduce((s, f) => s + (f.totaux?.totalTTC || 0), 0)
  const montantMoyen = validees.length ? totalEncaisse / validees.length : 0

  // Données graphique mensuel (6 derniers mois)
  const monthlyData = () => {
    const months = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const label = d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
      const total = validees
        .filter(f => {
          const fd = new Date(f.createdAt)
          return fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear()
        })
        .reduce((s, f) => s + (f.totaux?.totalTTC || 0), 0)
      months.push({ label, total })
    }
    return months
  }

  const monthly = monthlyData()

  return (
    <MainLayout menuItems={ADMIN_MENU} title="Administration">
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>Dashboard Administrateur</Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : (
        <>
          {/* KPIs */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <KPICard
                title="Total Encaissé" color="#4caf50"
                value={`${totalEncaisse.toFixed(0)} DH`}
                icon={<TrendingUpIcon fontSize="inherit" />}
                subtitle={`${validees.length} factures validées`}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KPICard
                title="En Attente" color="#ff9800"
                value={attente.length}
                icon={<HourglassIcon fontSize="inherit" />}
                subtitle="Factures à valider"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KPICard
                title="Rejetées" color="#f44336"
                value={rejetees.length}
                icon={<CancelIcon fontSize="inherit" />}
                subtitle="Factures rejetées"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KPICard
                title="Montant Moyen" color="#1976d2"
                value={`${montantMoyen.toFixed(0)} DH`}
                icon={<EuroIcon fontSize="inherit" />}
                subtitle="Par facture validée"
              />
            </Grid>
          </Grid>

          {/* Graphiques */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Encaissements mensuels (DH)
                  </Typography>
                  <BarChart
                    xAxis={[{ scaleType: 'band', data: monthly.map(m => m.label) }]}
                    series={[{ data: monthly.map(m => m.total), label: 'Total TTC', color: '#1976d2' }]}
                    height={280}
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Répartition des statuts
                  </Typography>
                  <PieChart
                    series={[{
                      data: [
                        { id: 0, value: validees.length, label: 'Validées', color: '#4caf50' },
                        { id: 1, value: attente.length, label: 'En attente', color: '#ff9800' },
                        { id: 2, value: rejetees.length, label: 'Rejetées', color: '#f44336' }
                      ],
                      innerRadius: 40
                    }]}
                    height={280}
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Dernières factures */}
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>Dernières factures</Typography>
                  <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                    <Box component="thead">
                      <Box component="tr" sx={{ bgcolor: 'grey.100' }}>
                        {['Numéro', 'Date', 'Total TTC', 'Statut'].map(h => (
                          <Box component="th" key={h} sx={{ p: 1.5, textAlign: 'left', fontWeight: 'bold', fontSize: 13 }}>{h}</Box>
                        ))}
                      </Box>
                    </Box>
                    <Box component="tbody">
                      {factures.slice(0, 8).map(f => (
                        <Box component="tr" key={f.id} sx={{ borderBottom: '1px solid #eee' }}>
                          <Box component="td" sx={{ p: 1.5, fontSize: 13 }}>{f.numero}</Box>
                          <Box component="td" sx={{ p: 1.5, fontSize: 13 }}>{new Date(f.createdAt).toLocaleDateString('fr-FR')}</Box>
                          <Box component="td" sx={{ p: 1.5, fontSize: 13, fontWeight: 'bold' }}>{f.totaux?.totalTTC?.toFixed(2)} DH</Box>
                          <Box component="td" sx={{ p: 1.5 }}>
                            <Chip
                              label={f.statut}
                              size="small"
                              color={f.statut === 'validee' ? 'success' : f.statut === 'en_attente' ? 'warning' : 'error'}
                            />
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </MainLayout>
  )
}
