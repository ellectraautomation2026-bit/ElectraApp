import { initializeApp } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'
import { getDatabase, connectDatabaseEmulator } from 'firebase/database'
import { getStorage, connectStorageEmulator } from 'firebase/storage'
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions'
import { getMessaging, getToken, onMessage } from 'firebase/messaging'

// ─── Firebase Configuration ───
// Replace these with your own Firebase project credentials
const firebaseConfig = {
  apiKey: 'AIzaSyDOipKoJRl161wNO2kNAgYGjQtRD0iOulo',
  authDomain: 'ellectraautomation.firebaseapp.com',
  databaseURL: 'https://ellectraautomation-default-rtdb.firebaseio.com',
  projectId: 'ellectraautomation',
  storageBucket: 'ellectraautomation.firebasestorage.app',
  messagingSenderId: '351634585028',
  appId: '1:351634585028:web:2c8781c64274937edf2091',
}

// ─── Initialize Firebase ───
const app = initializeApp(firebaseConfig)

// ─── Initialize Services ───
export const auth = getAuth(app)
export const db = getDatabase(app) // Realtime Database
export const firestore = getFirestore(app) // Firestore
export const storage = getStorage(app) // Cloud Storage
export const functions = getFunctions(app) // Cloud Functions
export let messaging = null
if (typeof window !== 'undefined') {
  try {
    messaging = getMessaging(app)
  } catch (e) {
    console.warn('Firebase messaging not available:', e)
  }
}

// ─── VAPID Key for FCM Web Push ───
// Get this from Firebase Console > Cloud Messaging > Web Push Certificate
const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY || ''

// ─── FCM Notification Helpers ───
export async function requestFCMToken() {
  try {
    if (!messaging) return null
    const permission = await Notification.requestPermission()
    if (permission !== 'granted') return null
    const token = await getToken(messaging, { vapidKey: VAPID_KEY })
    return token
  } catch (err) {
    console.warn('FCM token request failed:', err)
    return null
  }
}

export function onFCMessage(callback) {
  if (!messaging) return () => {}
  return onMessage(messaging, callback)
}

// ─── Firestore Collection Names ───
export const COLLECTIONS = {
  USERS: 'users',
  HOMES: 'homes',
  DEVICES: 'devices',
  BOOKINGS: 'bookings',
  TICKETS: 'serviceTickets',
  NOTIFICATIONS: 'notifications',
  TECHNICIANS: 'technicians',
  TRANSFERS: 'deviceTransfers',
  PAYMENTS: 'payments',
}

// ─── Realtime Database Paths ───
export const RTDB_PATHS = {
  DEVICE_STATUS: (deviceId) => `deviceStatus/${deviceId}`,
  DEVICE_COMMANDS: (deviceId) => `deviceCommands/${deviceId}`,
  HOME_DEVICES: (homeId) => `homeDevices/${homeId}`,
}

// ─── Emulator Connect (for local dev) ───
export function connectEmulators() {
  if (window.location.hostname === 'localhost') {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
    connectFirestoreEmulator(firestore, 'localhost', 8080)
    connectDatabaseEmulator(db, 'localhost', 9000)
    connectStorageEmulator(storage, 'localhost', 9199)
    connectFunctionsEmulator(functions, 'localhost', 5001)
    console.log('🔥 Connected to Firebase emulators')
  }
}

export default app
