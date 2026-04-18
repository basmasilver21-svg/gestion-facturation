import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword
} from 'firebase/auth'
import { auth } from '../services/firebaseConfig'
import { getUserProfile, saveUserProfile } from '../services/firebaseService'

const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const login = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    const profile = await getUserProfile(cred.user.uid)
    setUserProfile(profile)
    return { user: cred.user, profile }
  }

  const register = async (email, password, role = 'user', nom = '') => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    const profile = { uid: cred.user.uid, email, role, nom, createdAt: Date.now() }
    await saveUserProfile(cred.user.uid, profile)
    setUserProfile(profile)
    return cred.user
  }

  const logout = () => {
    setUserProfile(null)
    return signOut(auth)
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user)
      if (user) {
        const profile = await getUserProfile(user.uid)
        setUserProfile(profile)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const value = { currentUser, userProfile, login, register, logout, loading }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
