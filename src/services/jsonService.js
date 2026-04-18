const BASE_URL = 'http://localhost:3001'

const request = async (endpoint, options = {}) => {
  const res = await fetch(`${BASE_URL}/${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })
  if (!res.ok) throw new Error(`Erreur HTTP: ${res.status}`)
  return res.json()
}

// ─── CATEGORIES ─────────────────────────────────────────────────────────────

export const getCategories = () => request('categories')

export const addCategorie = (data) =>
  request('categories', { method: 'POST', body: JSON.stringify(data) })

export const updateCategorie = (id, data) =>
  request(`categories/${id}`, { method: 'PUT', body: JSON.stringify(data) })

export const deleteCategorie = (id) =>
  request(`categories/${id}`, { method: 'DELETE' })

// ─── ARTICLES ───────────────────────────────────────────────────────────────

export const getArticles = () => request('articles')

export const getArticlesByCategorie = (categorieId) =>
  request(`articles?categorie_id=${categorieId}`)

export const addArticle = (data) =>
  request('articles', { method: 'POST', body: JSON.stringify(data) })

export const updateArticle = (id, data) =>
  request(`articles/${id}`, { method: 'PUT', body: JSON.stringify(data) })

export const deleteArticle = (id) =>
  request(`articles/${id}`, { method: 'DELETE' })
