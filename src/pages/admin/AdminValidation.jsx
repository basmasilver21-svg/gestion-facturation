import React, { useEffect, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Button, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Grid
} from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import VisibilityIcon from '@mui/icons-material/Visibility'
import { subscribeFactures, updateFactureStatut, getClients } from '../../services/firebaseService'
import { ADMIN_MENU } from './AdminDashboard'
import MainLayout from '../../components/layout/MainLayout'

export default function AdminValidation() {
  const [factures, setFactures] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    getClients().then(setClients)
    const unsub = subscribeFactures((data) => {
      setFactures(data.filter(f => f.statut === 'en_attente'))
      setLoading(false)
    })
    return unsub
  }, [])

  const getClient = (id) => clients.find(c => c.id === id)

  const handleAction = async (statut) => {
    if (!selected) return
    setProcessing(true)
    await updateFactureStatut(selected.id, statut)
    setSelected(null)
    setProcessing(false)
  }

  return (
    <MainLayout menuItems={ADMIN_MENU} title="Administration">
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
        Validation des Factures
        <Chip label={`${factures.length} en attente`} color="warning" size="small" sx={{ ml: 2 }} />
      </Typography>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : factures.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <CheckCircleIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">Aucune facture en attente de validation</Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {factures.map(f => {
            const client = getClient(f.client_id)
            return (
              <Grid item xs={12} md={6} key={f.id}>
                <Card sx={{ borderLeft: '4px solid #ff9800' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography variant="h6" fontWeight="bold">{f.numero}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Client : {client?.nom || '—'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Date : {new Date(f.createdAt).toLocaleDateString('fr-FR')}
                        </Typography>
                        <Typography variant="h6" color="primary" fontWeight="bold" sx={{ mt: 1 }}>
                          {f.totaux?.totalTTC?.toFixed(2)} DH
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Button
                          size="small" variant="outlined" startIcon={<VisibilityIcon />}
                          onClick={() => setSelected(f)}
                        >
                          Détails
                        </Button>
                        <Button
                          size="small" variant="contained" color="success" startIcon={<CheckCircleIcon />}
                          onClick={async () => { await updateFactureStatut(f.id, 'validee') }}
                        >
                          Valider
                        </Button>
                        <Button
                          size="small" variant="contained" color="error" startIcon={<CancelIcon />}
                          onClick={() => setSelected({ ...f, action: 'rejeter' })}
                        >
                          Rejeter
                        </Button>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}

      {/* Dialog détails / rejet */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        {selected && (
          <>
            <DialogTitle>
              Facture {selected.numero}
              <Chip label="En attente" color="warning" size="small" sx={{ ml: 2 }} />
            </DialogTitle>
            <DialogContent>
              <Typography variant="subtitle2" gutterBottom>Articles :</Typography>
              <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', mb: 2 }}>
                <Box component="thead">
                  <Box component="tr" sx={{ bgcolor: 'grey.100' }}>
                    {['Désignation', 'Qté', 'Prix Unit.', 'Total HT'].map(h => (
                      <Box component="th" key={h} sx={{ p: 1, textAlign: 'left', fontSize: 13 }}>{h}</Box>
                    ))}
                  </Box>
                </Box>
                <Box component="tbody">
                  {selected.articles?.map((a, i) => (
                    <Box component="tr" key={i} sx={{ borderBottom: '1px solid #eee' }}>
                      <Box component="td" sx={{ p: 1, fontSize: 13 }}>{a.designation}</Box>
                      <Box component="td" sx={{ p: 1, fontSize: 13 }}>{a.quantite}</Box>
                      <Box component="td" sx={{ p: 1, fontSize: 13 }}>{a.prix_unitaire} DH</Box>
                      <Box component="td" sx={{ p: 1, fontSize: 13 }}>{(a.quantite * a.prix_unitaire).toFixed(2)} DH</Box>
                    </Box>
                  ))}
                </Box>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography>Total HT : {selected.totaux?.totalHT?.toFixed(2)} DH</Typography>
                <Typography>TVA : {selected.totaux?.tva?.toFixed(2)} DH</Typography>
                <Typography variant="h6" fontWeight="bold" color="primary">
                  Total TTC : {selected.totaux?.totalTTC?.toFixed(2)} DH
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelected(null)}>Fermer</Button>
              <Button
                variant="contained" color="error" startIcon={<CancelIcon />}
                onClick={() => handleAction('rejetee')} disabled={processing}
              >
                Rejeter
              </Button>
              <Button
                variant="contained" color="success" startIcon={<CheckCircleIcon />}
                onClick={() => handleAction('validee')} disabled={processing}
              >
                {processing ? <CircularProgress size={20} /> : 'Valider'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </MainLayout>
  )
}
