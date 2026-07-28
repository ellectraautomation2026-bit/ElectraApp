import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: 'AIzaSyDGUw_al5gy_0TukxMBIISo4l8qmvslfMc',
  authDomain: 'msecsmartworkspace.firebaseapp.com',
  databaseURL: 'https://msecsmartworkspace-default-rtdb.firebaseio.com',
  projectId: 'msecsmartworkspace',
  storageBucket: 'msecsmartworkspace.firebasestorage.app',
  messagingSenderId: '1016984423654',
  appId: '1:1016984423654:web:6294453b286d664954ff27',
}

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
