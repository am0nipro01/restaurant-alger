import { useState, useEffect } from 'react'
import pb from '../lib/pocketbase'

const DEMO_ACCOUNTS = {
  admin: {
    email: import.meta.env.VITE_DEMO_ADMIN_EMAIL || 'amoni.pro01@gmail.com',
    password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD || 'Admin75Admin',
  },
  manager: {
    email: import.meta.env.VITE_DEMO_MANAGER_EMAIL || 'manager@manager.com',
    password: import.meta.env.VITE_DEMO_MANAGER_PASSWORD || 'Manager75',
  },
}

function getRoleFromStore() {
  if (!pb.authStore.isValid) return null
  // Les managers (collection 'managers') ont un collectionName === 'managers'
  // Les superadmins PocketBase ont collectionName === '_superusers' (ou undefined)
  return pb.authStore.model?.collectionName === 'managers' ? 'manager' : 'admin'
}

// État partagé au niveau module pour éviter les appels concurrents
// (StrictMode, clics multiples, navigation simultanée)
let currentSwitchingRole = null
let currentAuthError = null
let pendingRole = null
let pendingPromise = null
const stateListeners = new Set()

function notifyState() {
  const snapshot = { switchingRole: currentSwitchingRole, authError: currentAuthError }
  stateListeners.forEach((listener) => listener(snapshot))
}

async function authenticateForRole(targetRole) {
  const creds = DEMO_ACCOUNTS[targetRole]
  if (!creds) throw new Error(`Rôle inconnu : ${targetRole}`)

  if (targetRole === 'admin') {
    await pb.admins.authWithPassword(creds.email, creds.password, { requestKey: null })
  } else {
    await pb.collection('managers').authWithPassword(creds.email, creds.password, { requestKey: null })
  }
}

export async function switchRole(targetRole = 'admin') {
  if (!pendingPromise && pb.authStore.isValid && getRoleFromStore() === targetRole) {
    if (currentAuthError) {
      currentAuthError = null
      notifyState()
    }
    return { success: true }
  }

  if (pendingPromise && pendingRole === targetRole) {
    return pendingPromise
  }

  pendingRole = targetRole
  currentSwitchingRole = targetRole
  currentAuthError = null
  notifyState()

  const run = (async () => {
    try {
      try {
        await authenticateForRole(targetRole)
      } catch (firstErr) {
        // Retry unique en cas de réveil à froid du serveur Fly.io (status 0 / réseau)
        if (!firstErr?.status || firstErr.status === 0 || firstErr.status >= 500) {
          await new Promise((resolve) => setTimeout(resolve, 700))
          await authenticateForRole(targetRole)
        } else {
          throw firstErr
        }
      }
      return { success: true }
    } catch (err) {
      console.error(`[useAuth] Échec de connexion (${targetRole}):`, err)
      const message = 'Impossible de se connecter au serveur du dashboard. Veuillez réessayer.'
      if (pendingPromise === run) {
        currentAuthError = message
      }
      return { success: false, message }
    } finally {
      if (pendingPromise === run) {
        pendingPromise = null
        pendingRole = null
        currentSwitchingRole = null
        notifyState()
      }
    }
  })()

  pendingPromise = run
  return run
}

export async function login(email, password) {
  // 1. Essai en tant que superadmin PocketBase
  try {
    await pb.admins.authWithPassword(email, password, { requestKey: null })
    return { success: true }
  } catch {
    // 2. Essai en tant que manager
    try {
      await pb.collection('managers').authWithPassword(email, password, { requestKey: null })
      return { success: true }
    } catch {
      return { success: false, message: 'Email ou mot de passe incorrect.' }
    }
  }
}

export function logout() {
  pb.authStore.clear()
}

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(pb.authStore.isValid)
  const [user, setUser]                       = useState(pb.authStore.model)
  const [role, setRole]                       = useState(getRoleFromStore)
  const [syncState, setSyncState]             = useState({
    switchingRole: currentSwitchingRole,
    authError: currentAuthError,
  })

  useEffect(() => {
    const unsubscribeAuth = pb.authStore.onChange(() => {
      setIsAuthenticated(pb.authStore.isValid)
      setUser(pb.authStore.model)
      setRole(getRoleFromStore())
    })

    const onStateChange = (snapshot) => setSyncState(snapshot)
    stateListeners.add(onStateChange)

    return () => {
      unsubscribeAuth()
      stateListeners.delete(onStateChange)
    }
  }, [])

  return {
    isAuthenticated,
    login,
    logout,
    switchRole,
    switching: syncState.switchingRole !== null,
    switchingRole: syncState.switchingRole,
    authError: syncState.authError,
    user,
    role,
  }
}
