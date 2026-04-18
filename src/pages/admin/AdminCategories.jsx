import React, { useEffect, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Button, TextField, Grid,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import CategoryIcon from '@mui/icons-material/Category'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { getCategories, addCategorie, updateCategorie, deleteCategorie } from '../../services/jsonService'
import { ADMIN_MENU } from './AdminDashboard'
import MainLayout from '../../components/layout/MainLayout'

const catSchema = Yup.object({
  nom: Yup.string().required('Requis'),
  tva: Yup.number().min(0).max(100).required('Requis')
})

const COLORS = ['#1976d2', '#4caf50', '#ff9800', '#9c27b0', '#f44336']

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)

  const load = () => getCategories().then(data => { setCategories(data); setLoading(false) })
  useEffect(() => { load() }, [])

  const formik = useFormik({
    initialValues: { nom: '', tva: 20 },
    validationSchema: catSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      const data = { ...values, tva: Number(values.tva) }
      if (editItem) {
        await updateCategorie(editItem.id, data)
      } else {
        await addCategorie(data)
      }
      resetForm(); setDialogOpen(false); setEditItem(null); load()
      setSubmitting(false)
    }
  })

  const openEdit = (item) => {
    setEditItem(item)
    formik.setValues({ nom: item.nom, tva: item.tva })
    setDialogOpen(true)
  }

  const openNew = () => { setEditItem(null); formik.resetForm(); setDialogOpen(true) }

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cette catégorie ?')) { await deleteCategorie(id); load() }
  }

  return (
    <MainLayout menuItems={ADMIN_MENU} title="Administration">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Gestion des Catégories</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>Nouvelle Catégorie</Button>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : (
        <Grid container spacing={3}>
          {categories.map((cat, idx) => (
            <Grid item xs={12} sm={6} md={4} key={cat.id}>
              <Card sx={{ borderTop: `4px solid ${COLORS[idx % COLORS.length]}`, borderRadius: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <CategoryIcon sx={{ color: COLORS[idx % COLORS.length] }} />
                      <Typography variant="h6" fontWeight="bold">{cat.nom}</Typography>
                    </Box>
                    <Box>
                      <IconButton size="small" color="primary" onClick={() => openEdit(cat)}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(cat.id)}><DeleteIcon fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Taux TVA : <strong>{cat.tva}%</strong>
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{editItem ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <TextField
              fullWidth label="Nom de la catégorie" name="nom" sx={{ mb: 2 }}
              value={formik.values.nom} onChange={formik.handleChange}
              error={formik.touched.nom && Boolean(formik.errors.nom)}
              helperText={formik.touched.nom && formik.errors.nom}
            />
            <TextField
              fullWidth label="Taux TVA (%)" name="tva" type="number"
              value={formik.values.tva} onChange={formik.handleChange}
              error={formik.touched.tva && Boolean(formik.errors.tva)}
              helperText={formik.touched.tva && formik.errors.tva}
              inputProps={{ min: 0, max: 100 }}
            />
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
