import { db } from './firebaseConfig'
import {
  ref, push, set, get, update, remove, onValue, query, orderByChild
} from 'firebase/database'

// ─── CLIENTS ────────────────────────────────────────────────────────────────

export const addClient = async (clientData) => {
  const clientsRef = ref(db, 'clients')
  const newRef = push(clientsRef)
  await set(newRef, { ...clientData, createdAt: Date.now() })
  return newRef.key
}

export const getClients = async () => {
  const snapshot = await get(ref(db, 'clients'))
  if (!snapshot.exists()) return []
  return Object.entries(snapshot.val()).map(([id, data]) => ({ id, ...data }))
}

export const updateClient = async (id, data) => {
  await update(ref(db, `clients/${id}`), data)
}

export const deleteClient = async (id) => {
  await remove(ref(db, `clients/${id}`))
}

export const subscribeClients = (callback) => {
  const clientsRef = ref(db, 'clients')
  return onValue(clientsRef, (snapshot) => {
    if (!snapshot.exists()) return callback([])
    const data = Object.entries(snapshot.val()).map(([id, val]) => ({ id, ...val }))
    callback(data)
  })
}

// ─── FACTURES ───────────────────────────────────────────────────────────────

export const addFacture = async (factureData) => {
  const facturesRef = ref(db, 'factures')
  const newRef = push(facturesRef)
  await set(newRef, {
    ...factureData,
    statut: 'en_attente',
    createdAt: Date.now(),
    updatedAt: Date.now()
  })
  return newRef.key
}

export const getFactures = async () => {
  const snapshot = await get(ref(db, 'factures'))
  if (!snapshot.exists()) return []
  return Object.entries(snapshot.val()).map(([id, data]) => ({ id, ...data }))
}

export const getFacturesByUser = async (userId) => {
  const snapshot = await get(ref(db, 'factures'))
  if (!snapshot.exists()) return []
  return Object.entries(snapshot.val())
    .map(([id, data]) => ({ id, ...data }))
    .filter(f => f.userId === userId)
}

export const updateFactureStatut = async (id, statut, commentaire = '', extraData = {}) => {
  await update(ref(db, `factures/${id}`), {
    statut,
    commentaire,
    updatedAt: Date.now(),
    ...extraData
  })
}

export const subscribeFactures = (callback) => {
  return onValue(ref(db, 'factures'), (snapshot) => {
    if (!snapshot.exists()) return callback([])
    const data = Object.entries(snapshot.val()).map(([id, val]) => ({ id, ...val }))
    callback(data)
  })
}

// ─── PROFILS UTILISATEURS ───────────────────────────────────────────────────

export const saveUserProfile = async (uid, profileData) => {
  await set(ref(db, `users/${uid}`), profileData)
}

export const getUserProfile = async (uid) => {
  const snapshot = await get(ref(db, `users/${uid}`))
  return snapshot.exists() ? snapshot.val() : null
}
