import React, { useState, useEffect, useCallback } from 'react'
import {
  Box, Card, CardContent, Typography, Grid, TextField, Button,
  Select, MenuItem, FormControl, InputLabel, IconButton, Table,
  TableHead, TableRow, TableCell, TableBody, Divider, Alert,
  Chip, CircularProgress, FormHelperText
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import SaveIcon from '@mui/icons-material/Save'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getClients, addFacture } from '../../services/firebaseService'
import { getArticles, getCategories } from '../../services/jsonService'
import { calculerTotaux, METHODES } from '../../utils/calculs'
import MainLayout from '../../components/layout/MainLayout'
import DashboardIcon from '@mui/icons-material/Dashboard'
import ReceiptIcon from '@mui/icons-material/Receipt'
import PeopleIcon from '@mui/icons-material/People'
import HistoryIcon from '@mui/icons-material/History'

const USER_MENU = [
  { label: 'Dashboard', path: '/user', icon: <DashboardIcon /> },
  { label: 'Nouvelle Facture', path: '/user/facture/new', icon: <ReceiptIcon /> },
  { label: 'Mes Factures', path: '/user/factures', icon: <HistoryIcon /> },
  { label: 'Clients', path: '/user/clients', icon: <PeopleIcon /> }
]

const emptyLigne = { article_id: '', designation: '', prix_unitaire: 0, quantite: 1, remise: 0, categorie_id: '' }

export default function CreateInvoice() {
  const { currentUser, userProfile } = useAuth()
  const navigate = useNavigate()

  const [clients, setClients] = useState([])
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [clientId, setClientId] = useState('')
  const [methode, setMethode] = useState('simple_tva')
  const [remiseGlobale, setRemiseGlobale] = useState(0)
  const [lignes, setLignes] = useState([{ ...emptyLigne }])
  const [totaux, setTotaux] = useState({ totalHT: 0, tva: 0, totalTTC: 0, remise: 0 })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const dateCreation = new Date().toLocaleDateString('fr-FR')

  useEffect(() => {
    getClients().then(setClients)
    getArticles().then(setArticles)
    getCategories().then(setCategories)
  }, [])

  useEffect(() => {
    if (lignes.some(l => l.prix_unitaire > 0 && l.quantite > 0)) {
      setTotaux(calculerTotaux(lignes, methode, remiseGlobale))
    }
  }, [lignes, methode, remiseGlobale])

  const handleArticleSelect = (index, articleId) => {
    const art = articles.find(a => a.id === Number(articleId))
    if (!art) return
    const updated = [...lignes]
    updated[index] = {
      ...updated[index],
      article_id: art.id,
      designation: art.designation,
      prix_unitaire: art.prix_unitaire,
      categorie_id: art.categorie_id
    }
    setLignes(updated)
  }

  const handleLigneChange = (index, field, value) => {
    const updated = [...lignes]
    updated[index] = { ...updated[index], [field]: Number(value) || value }
    setLignes(updated)
  }

  const addLigne = () => setLignes([...lignes, { ...emptyLigne }])
  const removeLigne = (i) => setLignes(lignes.filter((_, idx) => idx !== i))

  const generateNumero = () => `FAC-${Date.now().toString().slice(-8)}`

  const handleSubmit = async () => {
    if (!clientId) return setError('Veuillez sélectionner un client')
    if (lignes.every(l => !l.designation)) return setError('Ajoutez au moins un article')
    setSaving(true)
    setError('')
    try {
      const facture = {
        numero: generateNumero(),
        client_id: clientId,
        userId: currentUser.uid,
        articles: lignes.filter(l => l.designation),
        totaux,
        methode_calcul: methode,
        remise_globale: remiseGlobale
      }
      await addFacture(facture)
      setSuccess('Facture créée avec succès et envoyée pour validation.')
      setTimeout(() => navigate('/user/factures'), 2000)
    } catch (e) {
      setError(e.message)
    }
    setSaving(false)
  }

  return (
    <MainLayout menuItems={USER_MENU} title="Espace Comptable">
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <IconButton onClick={() => navigate('/user')} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h5" fontWeight="bold">Nouvelle Facture</Typography>
            <Typography variant="body2" color="text.secondary">Date de création : {dateCreation}</Typography>
          </Box>
        </Box>

        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Grid container spacing={3}>
          {/* Client & Méthode */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Client</Typography>
                <FormControl fullWidth>
                  <InputLabel>Sélectionner un client</InputLabel>
                  <Select value={clientId} label="Sélectionner un client" onChange={e => setClientId(e.target.value)}>
                    {clients.map(c => (
                      <MenuItem key={c.id} value={c.id}>{c.nom} — {c.email}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Méthode de calcul</Typography>
                <FormControl fullWidth>
                  <InputLabel>Méthode</InputLabel>
                  <Select value={methode} label="Méthode" onChange={e => setMethode(e.target.value)}>
                    {METHODES.map(m => (
                      <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {methode === 'remise_globale' && (
                  <TextField
                    fullWidth label="Remise globale (%)" type="number" sx={{ mt: 2 }}
                    value={remiseGlobale} onChange={e => setRemiseGlobale(Number(e.target.value))}
                    inputProps={{ min: 0, max: 100 }}
                  />
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Lignes d'articles */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight="bold">Articles</Typography>
                  <Button startIcon={<AddIcon />} variant="outlined" onClick={addLigne}>
                    Ajouter une ligne
                  </Button>
                </Box>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'primary.main' }}>
                      {['Article', 'Désignation', 'Qté', 'Prix Unit.', methode === 'remise_ligne' ? 'Remise %' : '', 'Total HT', ''].map((h, i) => (
                        h && <TableCell key={i} sx={{ color: 'white', fontWeight: 'bold' }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lignes.map((ligne, i) => (
                      <TableRow key={i} hover>
                        <TableCell sx={{ minWidth: 160 }}>
                          <Select
                            size="small" fullWidth displayEmpty
                            value={ligne.article_id || ''}
                            onChange={e => handleArticleSelect(i, e.target.value)}
                          >
                            <MenuItem value="">-- Choisir --</MenuItem>
                            {articles.map(a => (
                              <MenuItem key={a.id} value={a.id}>{a.designation}</MenuItem>
                            ))}
                          </Select>
                        </TableCell>
                        <TableCell>
                          <TextField
                            size="small" value={ligne.designation}
                            onChange={e => handleLigneChange(i, 'designation', e.target.value)}
                          />
                        </TableCell>
                        <TableCell sx={{ width: 80 }}>
                          <TextField
                            size="small" type="number" value={ligne.quantite}
                            onChange={e => handleLigneChange(i, 'quantite', e.target.value)}
                            inputProps={{ min: 1 }}
                          />
                        </TableCell>
                        <TableCell sx={{ width: 110 }}>
                          <TextField
                            size="small" type="number" value={ligne.prix_unitaire}
                            onChange={e => handleLigneChange(i, 'prix_unitaire', e.target.value)}
                          />
                        </TableCell>
                        {methode === 'remise_ligne' && (
                          <TableCell sx={{ width: 90 }}>
                            <TextField
                              size="small" type="number" value={ligne.remise}
                              onChange={e => handleLigneChange(i, 'remise', e.target.value)}
                              inputProps={{ min: 0, max: 100 }}
                            />
                          </TableCell>
                        )}
                        <TableCell>
                          {((ligne.quantite * ligne.prix_unitaire) * (1 - (ligne.remise || 0) / 100)).toFixed(2)} DH
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" color="error" onClick={() => removeLigne(i)} disabled={lignes.length === 1}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>

          {/* Totaux */}
          <Grid item xs={12} md={5} sx={{ ml: 'auto' }}>
            <Card sx={{ bgcolor: 'primary.50' }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>Récapitulatif</Typography>
                <Divider sx={{ mb: 2 }} />
                {[
                  ['Total HT', `${totaux.totalHT?.toFixed(2)} DH`],
                  ['Remise', `- ${totaux.remise?.toFixed(2)} DH`],
                  ['TVA', `${totaux.tva?.toFixed(2)} DH`]
                ].map(([label, val]) => (
                  <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="text.secondary">{label}</Typography>
                    <Typography variant="body2">{val}</Typography>
                  </Box>
                ))}
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6" fontWeight="bold">Total TTC</Typography>
                  <Typography variant="h6" fontWeight="bold" color="primary">
                    {totaux.totalTTC?.toFixed(2)} DH
                  </Typography>
                </Box>
              </CardContent>
            </Card>
            <Button
              fullWidth variant="contained" size="large" sx={{ mt: 2 }}
              startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
              onClick={handleSubmit} disabled={saving}
            >
              Enregistrer la facture
            </Button>
          </Grid>
        </Grid>
      </Box>
    </MainLayout>
  )
}
