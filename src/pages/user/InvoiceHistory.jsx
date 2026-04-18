import React, { useEffect, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Chip, IconButton,
  TextField, Select, MenuItem, FormControl, InputLabel, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Grid, Divider,
  Stepper, Step, StepLabel
} from '@mui/material'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import VisibilityIcon from '@mui/icons-material/Visibility'
import EditIcon from '@mui/icons-material/Edit'
import DashboardIcon from '@mui/icons-material/Dashboard'
import ReceiptIcon from '@mui/icons-material/Receipt'
import PeopleIcon from '@mui/icons-material/People'
import HistoryIcon from '@mui/icons-material/History'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import PaymentIcon from '@mui/icons-material/Payment'
import { useAuth } from '../../contexts/AuthContext'
import { getFacturesByUser, getClients, updateFactureStatut } from '../../services/firebaseService'
import { generateInvoicePDF } from '../../utils/pdfGenerator'
import MainLayout from '../../components/layout/MainLayout'

const USER_MENU = [
  { label: 'Dashboard', path: '/user', icon: <DashboardIcon /> },
  { label: 'Nouvelle Facture', path: '/user/facture/new', icon: <ReceiptIcon /> },
  { label: 'Mes Factures', path: '/user/factures', icon: <HistoryIcon /> },
  { label: 'Clients', path: '/user/clients', icon: <PeopleIcon /> }
]

const VIREMENT_LABELS = {
  virement_bancaire: 'Virement bancaire',
  cheque: 'Chèque',
  especes: 'Espèces',
  carte_bancaire: 'Carte bancaire',
  prelevement: 'Prélèvement automatique'
}

// Statut de validation (admin)
const STATUT_CONFIG = {
  en_attente: { label: 'En attente', color: 'warning' },
  validee:    { label: 'Validée',    color: 'success' },
  rejetee:    { label: 'Rejetée',    color: 'error' }
}

// État de paiement / recouvrement (géré par l'USER)
const ETAT_PAIEMENT_CONFIG = {
  en_attente: { label: 'En attente', color: 'default',  step: 0 },
  deposee:    { label: 'Déposée',    color: 'info',     step: 1 },
  encaissee:  { label: 'Encaissée',  color: 'success',  step: 2 },
  impayee:    { label: 'Impayée',    color: 'error',    step: 2 }
}

const STEPS = ['Création', 'Dépôt', 'Paiement']

export default function InvoiceHistory() {
  const { currentUser, userProfile } = useAuth()
  const [factures, setFactures] = useState([])
  const [clients, setClients] = useState([])
  const [search, setSearch] = useState('')
  const [filterStatut, setFilterStatut] = useState('tous')
  const [filterEtat, setFilterEtat] = useState('tous')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [editFacture, setEditFacture] = useState(null)
  const [editData, setEditData] = useState({ date_depot: '', date_encaissement: '', type_virement: 'virement_bancaire', statut: '' })
  const [saving, setSaving] = useState(false)

  const load = () => Promise.all([
    getFacturesByUser(currentUser.uid),
    getClients()
  ]).then(([f, c]) => { setFactures(f); setClients(c); setLoading(false) })

  useEffect(() => { load() }, [currentUser.uid])

  const getClient = (id) => clients.find(c => c.id === id)
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '—'

  const filtered = factures.filter(f => {
    const matchSearch = f.numero?.toLowerCase().includes(search.toLowerCase())
    const matchStatut = filterStatut === 'tous' || f.statut === filterStatut
    const matchEtat = filterEtat === 'tous' || (f.etat_paiement || 'en_attente') === filterEtat
    return matchSearch && matchStatut && matchEtat
  })

  const handlePDF = (facture) => {
    const client = getClient(facture.client_id)
    generateInvoicePDF(facture, client, userProfile)
  }

  const openEdit = (f) => {
    setEditFacture(f)
    setEditData({
      date_depot: f.date_depot || '',
      date_encaissement: f.date_encaissement || '',
      type_virement: f.type_virement || 'virement_bancaire',
      statut: f.statut,
      etat_paiement: f.etat_paiement || 'en_attente'
    })
  }

  const handleSaveEdit = async () => {
    if (!editFacture) return
    setSaving(true)
    await updateFactureStatut(editFacture.id, editFacture.statut, '', {
      date_depot: editData.date_depot,
      date_encaissement: editData.date_encaissement,
      type_virement: editData.type_virement,
      etat_paiement: editData.etat_paiement
    })
    setEditFacture(null)
    setSaving(false)
    load()
  }

  const statutChip = (statut) => {
    const s = STATUT_CONFIG[statut] || { label: statut, color: 'default' }
    return <Chip label={s.label} color={s.color} size="small" />
  }

  const etatPaiementChip = (etat) => {
    const e = ETAT_PAIEMENT_CONFIG[etat || 'en_attente']
    return <Chip label={e.label} color={e.color} size="small" variant="outlined" />
  }

  const getStep = (etat) => ETAT_PAIEMENT_CONFIG[etat || 'en_attente']?.step ?? 0

  return (
    <MainLayout menuItems={USER_MENU} title="Espace Comptable">
      <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>Historique des Factures</Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          label="Rechercher par numéro" size="small" value={search}
          onChange={e => setSearch(e.target.value)} sx={{ width: 220 }}
        />
        <FormControl size="small" sx={{ width: 180 }}>
          <InputLabel>Statut validation</InputLabel>
          <Select value={filterStatut} label="Statut validation" onChange={e => setFilterStatut(e.target.value)}>
            <MenuItem value="tous">Tous</MenuItem>
            <MenuItem value="en_attente">En attente</MenuItem>
            <MenuItem value="validee">Validée</MenuItem>
            <MenuItem value="rejetee">Rejetée</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ width: 180 }}>
          <InputLabel>État paiement</InputLabel>
          <Select value={filterEtat} label="État paiement" onChange={e => setFilterEtat(e.target.value)}>
            <MenuItem value="tous">Tous</MenuItem>
            <MenuItem value="en_attente">En attente</MenuItem>
            <MenuItem value="deposee">Déposée</MenuItem>
            <MenuItem value="encaissee">Encaissée</MenuItem>
            <MenuItem value="impayee">Impayée</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : (
        <Card>
          <CardContent>
            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
              <Box component="thead">
                <Box component="tr" sx={{ bgcolor: 'primary.main' }}>
                  {['Numéro', 'Client', 'Date création', 'Total TTC', 'Date dépôt', 'Date encaissement', 'Type virement', 'Statut validation', 'État paiement', 'Actions'].map(h => (
                    <Box component="th" key={h} sx={{ p: 1.5, textAlign: 'left', color: 'white', fontWeight: 'bold', fontSize: 12, whiteSpace: 'nowrap' }}>{h}</Box>
                  ))}
                </Box>
              </Box>
              <Box component="tbody">
                {filtered.length === 0 ? (
                  <Box component="tr">
                    <Box component="td" colSpan={9} sx={{ textAlign: 'center', p: 4, color: 'text.secondary' }}>
                      Aucune facture trouvée
                    </Box>
                  </Box>
                ) : filtered.map(f => (
                  <Box component="tr" key={f.id} sx={{ borderBottom: '1px solid #eee', '&:hover': { bgcolor: 'grey.50' } }}>
                    <Box component="td" sx={{ p: 1.5, fontSize: 12, fontWeight: 'bold', color: 'primary.main' }}>{f.numero}</Box>
                    <Box component="td" sx={{ p: 1.5, fontSize: 12 }}>{getClient(f.client_id)?.nom || '—'}</Box>
                    <Box component="td" sx={{ p: 1.5, fontSize: 12 }}>{formatDate(f.createdAt)}</Box>
                    <Box component="td" sx={{ p: 1.5, fontSize: 12, fontWeight: 'bold' }}>{f.totaux?.totalTTC?.toFixed(2)} DH</Box>
                    <Box component="td" sx={{ p: 1.5, fontSize: 12 }}>
                      {f.date_depot
                        ? <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><CalendarTodayIcon sx={{ fontSize: 12, color: 'text.secondary' }} />{formatDate(f.date_depot)}</Box>
                        : <Typography variant="caption" color="text.disabled">—</Typography>}
                    </Box>
                    <Box component="td" sx={{ p: 1.5, fontSize: 12 }}>
                      {f.date_encaissement
                        ? <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><AccountBalanceIcon sx={{ fontSize: 12, color: 'success.main' }} />{formatDate(f.date_encaissement)}</Box>
                        : <Typography variant="caption" color="text.disabled">—</Typography>}
                    </Box>
                    <Box component="td" sx={{ p: 1.5, fontSize: 12 }}>
                      {f.type_virement
                        ? <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><PaymentIcon sx={{ fontSize: 12, color: 'text.secondary' }} />{VIREMENT_LABELS[f.type_virement] || f.type_virement}</Box>
                        : <Typography variant="caption" color="text.disabled">—</Typography>}
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>{statutChip(f.statut)}</Box>
                    <Box component="td" sx={{ p: 1.5 }}>{etatPaiementChip(f.etat_paiement)}</Box>
                    <Box component="td" sx={{ p: 1, whiteSpace: 'nowrap' }}>
                      <IconButton size="small" color="primary" onClick={() => setSelected(f)} title="Voir détails"><VisibilityIcon fontSize="small" /></IconButton>
                      {f.statut !== 'payee' && f.statut !== 'rejetee' && (
                        <IconButton size="small" color="warning" onClick={() => openEdit(f)} title="Mettre à jour"><EditIcon fontSize="small" /></IconButton>
                      )}
                      <IconButton size="small" color="error" onClick={() => handlePDF(f)} title="PDF"><PictureAsPdfIcon fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Dialog détail */}
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        {selected && (
          <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h6" fontWeight="bold">Suivi — {selected.numero}</Typography>
                <Typography variant="caption" color="text.secondary">Client : {getClient(selected.client_id)?.nom || '—'}</Typography>
              </Box>
              {statutChip(selected.statut)}
            </DialogTitle>
            <DialogContent>
              {/* Stepper workflow */}
              {selected.statut !== 'rejetee' && (
                <Stepper activeStep={getStep(selected.etat_paiement)} sx={{ mb: 3 }}>
                  {STEPS.map(label => (
                    <Step key={label}><StepLabel>{label}</StepLabel></Step>
                  ))}
                </Stepper>
              )}

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <CalendarTodayIcon color="primary" sx={{ mb: 0.5 }} />
                    <Typography variant="caption" color="text.secondary" display="block">Date de dépôt</Typography>
                    <Typography variant="body1" fontWeight="bold">{formatDate(selected.date_depot)}</Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <AccountBalanceIcon color="success" sx={{ mb: 0.5 }} />
                    <Typography variant="caption" color="text.secondary" display="block">Date d'encaissement</Typography>
                    <Typography variant="body1" fontWeight="bold">{formatDate(selected.date_encaissement)}</Typography>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                    <PaymentIcon color="warning" sx={{ mb: 0.5 }} />
                    <Typography variant="caption" color="text.secondary" display="block">Type de virement</Typography>
                    <Typography variant="body1" fontWeight="bold">{VIREMENT_LABELS[selected.type_virement] || '—'}</Typography>
                  </Card>
                </Grid>
              </Grid>

              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1.5 }}>Articles</Typography>
              <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', mb: 2 }}>
                <Box component="thead">
                  <Box component="tr" sx={{ bgcolor: 'grey.100' }}>
                    {['Désignation', 'Qté', 'Prix Unit.', 'Total HT'].map(h => (
                      <Box component="th" key={h} sx={{ p: 1, textAlign: 'left', fontSize: 12, fontWeight: 'bold' }}>{h}</Box>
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
              <Box sx={{ textAlign: 'right', bgcolor: 'grey.50', p: 2, borderRadius: 2 }}>
                <Typography variant="body2">Total HT : {selected.totaux?.totalHT?.toFixed(2)} DH</Typography>
                <Typography variant="body2">TVA : {selected.totaux?.tva?.toFixed(2)} DH</Typography>
                <Typography variant="h6" fontWeight="bold" color="primary.main">Total TTC : {selected.totaux?.totalTTC?.toFixed(2)} DH</Typography>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelected(null)}>Fermer</Button>
              <Button variant="contained" color="error" startIcon={<PictureAsPdfIcon />} onClick={() => handlePDF(selected)}>PDF</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Dialog mise à jour workflow */}
      <Dialog open={Boolean(editFacture)} onClose={() => setEditFacture(null)} maxWidth="sm" fullWidth>
        {editFacture && (
          <>
            <DialogTitle>
              <Typography variant="h6" fontWeight="bold">Mettre à jour — {editFacture.numero}</Typography>
              <Typography variant="caption" color="text.secondary">Faites progresser votre facture</Typography>
            </DialogTitle>
            <DialogContent>
              {editFacture.statut !== 'rejetee' && (
                <Stepper activeStep={getStep(editData.etat_paiement)} sx={{ mb: 3, mt: 1 }}>
                  {STEPS.map(label => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
                </Stepper>
              )}

              <Grid container spacing={2}>
                {/* Étape 2 : Date de dépôt */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight="bold" color="primary" sx={{ mb: 1 }}>
                    Étape Dépôt
                  </Typography>
                  <TextField
                    fullWidth type="date" label="Date de dépôt"
                    value={editData.date_depot}
                    onChange={e => setEditData({ ...editData, date_depot: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Étape 3 : Paiement */}
                <Grid item xs={12}>
                  <Typography variant="subtitle2" fontWeight="bold" color="success.main" sx={{ mb: 1, mt: 1 }}>
                    Étape Paiement
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth type="date" label="Date d'encaissement"
                    value={editData.date_encaissement}
                    onChange={e => setEditData({ ...editData, date_encaissement: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Type de virement</InputLabel>
                    <Select
                      value={editData.type_virement} label="Type de virement"
                      onChange={e => setEditData({ ...editData, type_virement: e.target.value })}
                    >
                      <MenuItem value="virement_bancaire">Virement bancaire</MenuItem>
                      <MenuItem value="cheque">Chèque</MenuItem>
                      <MenuItem value="especes">Espèces</MenuItem>
                      <MenuItem value="carte_bancaire">Carte bancaire</MenuItem>
                      <MenuItem value="prelevement">Prélèvement automatique</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="subtitle2" fontWeight="bold" color="text.secondary" sx={{ mb: 1 }}>
                    État de paiement / Recouvrement
                  </Typography>
                  <FormControl fullWidth>
                    <InputLabel>État de paiement</InputLabel>
                    <Select
                      value={editData.etat_paiement} label="État de paiement"
                      onChange={e => setEditData({ ...editData, etat_paiement: e.target.value })}
                    >
                      <MenuItem value="en_attente">En attente</MenuItem>
                      <MenuItem value="deposee">Déposée</MenuItem>
                      <MenuItem value="encaissee">Encaissée</MenuItem>
                      <MenuItem value="impayee">Impayée</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setEditFacture(null)}>Annuler</Button>
              <Button variant="contained" onClick={handleSaveEdit} disabled={saving}>
                {saving ? <CircularProgress size={20} /> : 'Enregistrer'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </MainLayout>
  )
}
