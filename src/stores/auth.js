import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider } from '../firebase/config'

// Map Firebase error codes to user-friendly messages.
// Login errors share one message so attackers can't tell which emails are registered.
function friendlyError(error) {
  const messages = {
    'auth/invalid-credential': 'Invalid email or password',
    'auth/wrong-password': 'Invalid email or password',
    'auth/user-not-found': 'Invalid email or password',
    'auth/email-already-in-use': 'Email already registered',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled',
    'auth/network-request-failed': 'Network error. Check your connection.',
  }
  return messages[error?.code] || 'Something went wrong. Please try again.'
}

// Auth store (Pinia) backed by Firebase Authentication: email/password + Google sign-in.
export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = ref(false)
  const userRole = ref('')
  const loading = ref(false)

  const getCurrentUser = computed(() => user.value)
  const getIsAdmin = computed(() => userRole.value === 'admin')
  const getIsVolunteer = computed(() => userRole.value === 'volunteer')

  // Read users/{uid} from Firestore; on first sign-in create it with role 'volunteer'.
  // The role is never taken from the form, so nobody can register themselves as admin.
  async function loadProfile(firebaseUser, displayName) {
    const ref = doc(db, 'users', firebaseUser.uid)
    const snap = await getDoc(ref)

    if (snap.exists()) return snap.data()

    const profile = {
      name: displayName || firebaseUser.displayName || firebaseUser.email.split('@')[0],
      email: firebaseUser.email,
      role: 'volunteer',
      provider: firebaseUser.providerData[0]?.providerId || 'password',
      createdAt: serverTimestamp(),
    }
    await setDoc(ref, profile)
    return profile
  }

  // Normalise the role (e.g. 'Admin ' -> 'admin') so a typo in the database can't break access checks.
  function setUser(firebaseUser, profile) {
    const role = String(profile.role || '')
      .trim()
      .toLowerCase()
    profile = { ...profile, role }
    user.value = {
      id: firebaseUser.uid,
      name: profile.name,
      email: firebaseUser.email,
      role: profile.role,
      provider: profile.provider,
    }
    userRole.value = profile.role
    isAuthenticated.value = true
  }

  function clearUser() {
    user.value = null
    userRole.value = ''
    isAuthenticated.value = false
  }

  async function login(email, password) {
    loading.value = true
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      const profile = await loadProfile(cred.user)
      setUser(cred.user, profile)
      return { success: true, user: user.value }
    } catch (error) {
      return { success: false, message: friendlyError(error) }
    } finally {
      loading.value = false
    }
  }

  // External authentication: Google sign-in through a Firebase popup.
  async function loginWithGoogle() {
    loading.value = true
    try {
      const cred = await signInWithPopup(auth, googleProvider)
      const profile = await loadProfile(cred.user)
      setUser(cred.user, profile)
      return { success: true, user: user.value }
    } catch (error) {
      return { success: false, message: friendlyError(error) }
    } finally {
      loading.value = false
    }
  }

  async function register(name, email, password) {
    loading.value = true
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      const profile = await loadProfile(cred.user, name)
      setUser(cred.user, profile)
      return { success: true, user: user.value }
    } catch (error) {
      return { success: false, message: friendlyError(error) }
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    await signOut(auth)
    clearUser()
  }

  let readyPromise = null
  // Called once in main.js. onAuthStateChanged restores the session after a page refresh;
  // the Promise resolves on the first callback so route guards know the login state before rendering.
  function init() {
    if (readyPromise) return readyPromise
    readyPromise = new Promise((resolve) => {
      onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const profile = await loadProfile(firebaseUser)
            setUser(firebaseUser, profile)
          } catch (error) {
            console.error('Failed to load user profile:', error)
            clearUser()
          }
        } else {
          clearUser()
        }
        resolve()
      })
    })
    return readyPromise
  }

  return {
    user,
    isAuthenticated,
    userRole,
    loading,

    getCurrentUser,
    getIsAdmin,
    getIsVolunteer,

    login,
    loginWithGoogle,
    register,
    logout,
    init,
  }
})
