import React, { useEffect, useState } from 'react'
import {
  Box, Card, CardContent, Typography, Button, TextField, Grid,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Select, MenuItem, FormControl, InputLabel, Chip
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { getArticles, addArticle, updateArticle, deleteArticle, getCategories } from '../../services/jsonService'
import { ADMIN_MENU } from './AdminDashboard'
import MainLayout from '../../components/layout/MainLayout'

const articleSchema = Yup.object({
  designation: Yup.string().required('Requis'),
  prix_unitaire: Yup.number().positive('Doit être positif').required('Requis'),
  categorie_id: Yup.number().required('Requis')
})

export default function AdminArticles() {
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [search, setSearch] = useState('')

  const load = () => Promise.all([getArticles(), getCategories()]).then(([a, c]) => {
    setArticles(a); setCategories(c); setLoading(false)
  })

  useEffect(() => { load() }, [])

  const getCatNom = (id) => categories.find(c => c.id === id)?.nom || '—'

  const formik = useFormik({
    initialValues: { designation: '', prix_unitaire: '', categorie_id: '' },
    validationSchema: articleSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      const data = { ...values, prix_unitaire: Number(values.prix_unitaire), categorie_id: Number(values.categorie_id) }
      if (editItem) {
        await updateArticle(editItem.id, data)
      } else {
        await addArticle(data)
      }
      resetForm(); setDialogOpen(false); setEditItem(null); load()
      setSubmitting(false)
    }
  })

  const openEdit = (item) => {
    setEditItem(item)
    formik.setValues({ designation: item.designation, prix_unitaire: item.prix_unitaire, categorie_id: item.categorie_id })
    setDialogOpen(true)
  }

  const openNew = () => { setEditItem(null); formik.resetForm(); setDialogOpen(true) }

  const handleDelete = async (id) => {
    if (window.confirm('Supprimer cet article ?')) { await deleteArticle(id); load() }
  }

  const filtered = articles.filter(a => a.designation?.toLowerCase().includes(search.toLowerCase()))

  return (
    <MainLayout menuItems={ADMIN_MENU} title="Administration">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Gestion des Articles</Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>Nouvel Article</Button>
      </Box>

      <TextField
        label="Rechercher un article" size="small" value={search}
        onChange={e => setSearch(e.target.value)} sx={{ mb: 3, width: 300 }}
      />

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress /></Box>
      ) : (
        <Card>
          <CardContent>
            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
              <Box component="thead">
                <Box component="tr" sx={{ bgcolor: 'primary.main' }}>
                  {['Désignation', 'Prix Unitaire', 'Catégorie', 'Actions'].map(h => (
                    <Box component="th" key={h} sx={{ p: 1.5, textAlign: 'left', color: 'white', fontWeight: 'bold', fontSize: 13 }}>{h}</Box>
                  ))}
                </Box>
              </Box>
              <Box component="tbody">
                {filtered.map(a => (
                  <Box component="tr" key={a.id} sx={{ borderBottom: '1px solid #eee', '&:hover': { bgcolor: 'grey.50' } }}>
                    <Box component="td" sx={{ p: 1.5, fontSize: 13 }}>{a.designation}</Box>
                    <Box component="td" sx={{ p: 1.5, fontSize: 13, fontWeight: 'bold', color: 'primary.main' }}>
                      {a.prix_unitaire?.toFixed(2)} DH
                    </Box>
                    <Box component="td" sx={{ p: 1.5 }}>
                      <Chip label={getCatNom(a.categorie_id)} size="small" color="primary" variant="outlined" />
                    </Box>
                    <Box component="td" sx={{ p: 1 }}>
                      <IconButton size="small" color="primary" onClick={() => openEdit(a)}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDelete(a.id)}><DeleteIcon fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editItem ? "Modifier l'article" : 'Nouvel article'}</DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth label="Désignation" name="designation"
                  value={formik.values.designation} onChange={formik.handleChange}
                  error={formik.touched.designation && Boolean(formik.errors.designation)}
                  helperText={formik.touched.designation && formik.errors.designation}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth label="Prix Unitaire (DH)" name="prix_unitaire" type="number"
                  value={formik.values.prix_unitaire} onChange={formik.handleChange}
                  error={formik.touched.prix_unitaire && Boolean(formik.errors.prix_unitaire)}
                  helperText={formik.touched.prix_unitaire && formik.errors.prix_unitaire}
                />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth error={formik.touched.categorie_id && Boolean(formik.errors.categorie_id)}>
                  <InputLabel>Catégorie</InputLabel>
                  <Select name="categorie_id" value={formik.values.categorie_id} label="Catégorie" onChange={formik.handleChange}>
                    {categories.map(c => <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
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
