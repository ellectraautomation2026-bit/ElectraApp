import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth'
import { ref, set, get, update } from 'firebase/database'
import { auth, db } from '../services/firebase'
import { notificationService } from '../services/notifications'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser) {
        try {
          // Load user profile from RTDB
          const userRef = ref(db, `users/${firebaseUser.uid}`)
          const snapshot = await get(userRef)
          if (snapshot.exists()) {
            setUserProfile(snapshot.val())
          } else {
            // Create profile on first login
            const profile = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              phone: firebaseUser.phoneNumber || '',
              photoURL: firebaseUser.photoURL || '',
              homes: {},
              createdAt: Date.now(),
            }
            await set(userRef, profile)
            setUserProfile(profile)
          }

          // Initialize notifications
          notificationService.init(firebaseUser.uid).catch(console.warn)
        } catch (err) {
          console.error('Profile load error:', err)
          setUserProfile({ uid: firebaseUser.uid, email: firebaseUser.email, displayName: firebaseUser.displayName || 'User' })
        }
      } else {
        setUserProfile(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const login = useCallback(async (email, password) => {
    setError(null)
    try {
      const result = await signInWithEmailAndPassword(auth, email, password)
      return result.user
    } catch (err) {
      const msg = getFirebaseErrorMessage(err.code)
      setError(msg)
      throw new Error(msg)
    }
  }, [])

  const signup = useCallback(async (email, password, displayName) => {
    setError(null)
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(result.user, { displayName })
      return result.user
    } catch (err) {
      const msg = getFirebaseErrorMessage(err.code)
      setError(msg)
      throw new Error(msg)
    }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    setError(null)
    try {
      // Check if running in Capacitor native environment
      const isCapacitor = typeof window !== 'undefined' && typeof window.Capacitor !== 'undefined' && window.Capacitor.isNativePlatform()

      if (isCapacitor) {
        // Use native Capacitor Google Sign-In (works on Android/iOS)
        const { GoogleAuthProvider: CapProvider } = await import('@capacitor-firebase/authentication')
        const result = await CapProvider.signIn()
        // The native plugin returns the Firebase user directly
        return result.user
      } else {
        // Use Firebase Web SDK popup (works on browser)
        const provider = new GoogleAuthProvider()
        const result = await signInWithPopup(auth, provider)
        return result.user
      }
    } catch (err) {
      const msg = getFirebaseErrorMessage(err.code || err.message)
      setError(msg)
      throw new Error(msg)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await signOut(auth)
      setUserProfile(null)
    } catch (err) {
      console.error('Logout error:', err)
    }
  }, [])

  const resetPassword = useCallback(async (email) => {
    setError(null)
    try {
      await sendPasswordResetEmail(auth, email)
      return true
    } catch (err) {
      const msg = getFirebaseErrorMessage(err.code)
      setError(msg)
      throw new Error(msg)
    }
  }, [])

  const updateProfileData = useCallback(async (data) => {
    if (!user) return
    try {
      const userRef = ref(db, `users/${user.uid}`)
      await update(userRef, data)
      setUserProfile((prev) => ({ ...prev, ...data }))
    } catch (err) {
      console.error('Profile update error:', err)
    }
  }, [user])

  const value = useMemo(() => ({
    user,
    userProfile,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    signup,
    signInWithGoogle,
    logout,
    resetPassword,
    updateProfileData,
    setError,
  }), [user, userProfile, loading, error, login, signup, signInWithGoogle, logout, resetPassword, updateProfileData])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

function getFirebaseErrorMessage(code) {
  const messages = {
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/invalid-email': 'Invalid email address.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password should be at least 6 characters.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled.',
    'auth/popup-closed-by-user': 'Sign-in popup was closed.',
    'auth/network-request-failed': 'Network error. Check your connection.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/cancelled-popup-request': 'Sign-in was cancelled.',
    'googleSignIn:cancelled': 'Google sign-in was cancelled.',
    'CANCELED': 'Google sign-in was cancelled.',
    'CANCELLED': 'Google sign-in was cancelled.',
  }
  return messages[code] || 'Something went wrong. Please try again.'
}

export default AuthContext
