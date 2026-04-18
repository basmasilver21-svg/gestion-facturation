import React, { useEffect, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Button, TextField, Grid,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import DashboardIcon from '@mui/icons-material/Dashboard'
import ReceiptIcon from '@mui/icons-material/Receipt'
import PeopleIcon from '@mui/icons-material/People'
import HistoryIcon from '@mui/icons-material/History'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { getClients, addClient, updateClient, deleteClient } from '../../services/firebaseService'
import MainLayout from '../../components/layout/MainLayout'

const USER_MENU = [
  { label: 'Dashboard', path: '/user', icon: <DashboardIcon /> },
  { label: 'Nouvelle Facture', path: '/user/facture/new', icon: <ReceiptIcon /> },
  { label: 'Mes Factures', path: '/user/factures', icon: <HistoryIcon /> },
  { label: 'Clients', path: '/user/clients', icon: <PeopleIcon /> }
]

const clientSchema = Yup.object({
  nom: Yup.string().required('Requis'),
  email: Yup.string().email('Email invalide').required('Requis'),
  tel: Yup.string().required('Requis'),
  adresse: Yup.string().required('Requis')
})

export default function ClientManagement() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editClient, setEditClient] = useState(null)

  const loadClients = () => getClients().then(data => { setClients(data); setLoading(false) })

  useEffect(() => { loadClients() }, [])

  const formik = useFormik({
    initialValues: { nom: '', email: '', tel: '', adresse: '' },
    validationSchema: clientSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      if (editClient) {
        await updateClient(editClient.id, values)
      } else {
        await addClient(values)
      }
      resetForm()
      setDialogOpen(false)
      setEditClient(null)
      loadClients()
      setSubmitting(false)
    }
  })

  const openEdit = (client) => {
    setEditClient(client)
    formik.setValues({ nom: client.nom, email: client.email, tel: client.tel, adresse: client.adresse })
    setDialogOpen(true)
  }

  const openNew = () => {
    setEditClient(null)
    formik.resetForm()
    setDialogOpen(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer ce client ?')) {
      await deleteClient(id)
      loadClients()
    }
  }

  return (
    <MainLayout menuItems={USER_MENU} title="Espace Comptable">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Gestion des Clients</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>Nouveau Client</Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : (
        <Grid container spacing={2}>
          {clients.map(c => (
            <Grid item xs={12} sm={6} md={4} key={c.id}>
              <Card sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6" fontWeight="bold">{c.nom}</Typography>
                    <Box>
                      <IconButton size="small" color="primary" onClick={() => openEdit(c)}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(c.id)}><DeleteIcon fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary">{c.email}</Typography>
                  <Typography variant="body2" color="text.secondary">{c.tel}</Typography>
                  <Typography variant="body2" color="text.secondary">{c.adresse}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editClient ? 'Modifier le client' : 'Nouveau client'}</DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              {['nom', 'email', 'tel', 'adresse'].map(field => (
                <Grid item xs={12} sm={field === 'adresse' ? 12 : 6} key={field}>
                  <TextField
                    fullWidth label={field.charAt(0).toUpperCase() + field.slice(1)}
                    name={field} value={formik.values[field]} onChange={formik.handleChange}
                    error={formik.touched[field] && Boolean(formik.errors[field])}
                    helperText={formik.touched[field] && formik.errors[field]}
                  />
                </Grid>
              ))}
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
              {formik.isSubmitting ? <CircularProgress size={20} /> : 'Enregistrer'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </MainLayout>
  )
}
