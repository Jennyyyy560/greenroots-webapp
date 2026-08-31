import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  // used only if localStorage is empty
  const SEED_USERS = [
    {
      id: 1,
      name: 'Priya Nair',
      email: 'priya@example.com',
      password: 'password123',
      role: 'volunteer',
    },
    {
      id: 2,
      name: 'Bao Tran',
      email: 'bao@greenroots.org',
      password: 'admin123',
      role: 'admin',
    },
  ]

  function loadUsers() {
    const saved = localStorage.getItem('registeredUsers')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        localStorage.removeItem('registeredUsers')
      }
    }
    return [...SEED_USERS]
  }

  // ===== State =====
  const user = ref(null)
  const isAuthenticated = ref(false)
  const userRole = ref('')
  const mockUsers = ref(loadUsers())

  const getCurrentUser = computed(() => user.value)
  const getIsAdmin = computed(() => userRole.value === 'admin')
  const getIsVolunteer = computed(() => userRole.value === 'volunteer')

  function saveUsers() {
    localStorage.setItem('registeredUsers', JSON.stringify(mockUsers.value))
  }

  function login(email, password) {
    const foundUser = mockUsers.value.find((u) => u.email === email && u.password === password)

    if (foundUser) {
      user.value = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role,
      }
      isAuthenticated.value = true
      userRole.value = foundUser.role

      localStorage.setItem('authUser', JSON.stringify(user.value))
      return { success: true, user: user.value }
    }

    return { success: false, message: 'Invalid email or password' }
  }

  function register(name, email, password) {
    const existing = mockUsers.value.find((u) => u.email === email)
    if (existing) {
      return { success: false, message: 'Email already registered' }
    }

    const newUser = {
      id: mockUsers.value.length + 1,
      name,
      email,
      password,
      role: 'volunteer', // default role
    }
    mockUsers.value.push(newUser)
    saveUsers()

    // auto-login after registration
    user.value = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    }
    isAuthenticated.value = true
    userRole.value = newUser.role
    localStorage.setItem('authUser', JSON.stringify(user.value))

    return { success: true, user: user.value }
  }

  function logout() {
    user.value = null
    isAuthenticated.value = false
    userRole.value = ''
    localStorage.removeItem('authUser')
  }

  function checkAuth() {
    const stored = localStorage.getItem('authUser')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        user.value = parsed
        isAuthenticated.value = true
        userRole.value = parsed.role
      } catch (e) {
        localStorage.removeItem('authUser')
      }
    }
  }

  return {
    user,
    isAuthenticated,
    userRole,
    mockUsers,

    getCurrentUser,
    getIsAdmin,
    getIsVolunteer,

    login,
    register,
    logout,
    checkAuth,
  }
})
