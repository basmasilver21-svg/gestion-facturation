import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

// Remplacez ces valeurs par votre configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBxcitlRJy0UMnZhYGDesdd8AfNvhoJaxM",
  authDomain: "gestion-facturation-d6d90.firebaseapp.com",
  databaseURL: "https://gestion-facturation-d6d90-default-rtdb.firebaseio.com",
  projectId: "gestion-facturation-d6d90",
  storageBucket: "gestion-facturation-d6d90.firebasestorage.app",
  messagingSenderId: "742038316874",
  appId: "1:742038316874:web:f685c914f8784f497ac3b3"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getDatabase(app)
export default app
