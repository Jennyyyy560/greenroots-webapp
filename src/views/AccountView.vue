<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-6">
        <h1 class="text-center text-greenroots mb-4">My Account</h1>

        <div v-if="authStore.isAuthenticated" class="card shadow-sm border-0">
          <div class="card-body text-center py-5">
            <div style="font-size: 4rem; margin-bottom: 1rem">👋</div>
            <h4>Welcome back, {{ authStore.user?.name }}!</h4>
            <p class="text-muted">
              You are logged in as
              <span class="badge bg-greenroots">{{ authStore.user?.role }}</span>
            </p>
            <div class="mt-4">
              <router-link
                v-if="authStore.user?.role === 'admin'"
                to="/admin-dashboard"
                class="btn btn-greenroots me-2"
              >
                Go to Admin Dashboard
              </router-link>
              <router-link v-else to="/volunteer-dashboard" class="btn btn-greenroots me-2">
                Go to Volunteer Dashboard
              </router-link>
              <button @click="handleLogout" class="btn btn-outline-danger">Logout</button>
            </div>
          </div>
        </div>

        <div v-else>
          <ul class="nav nav-pills nav-justified mb-4">
            <li class="nav-item">
              <button class="nav-link" :class="{ active: isLoginMode }" @click="isLoginMode = true">
                Login
              </button>
            </li>
            <li class="nav-item">
              <button
                class="nav-link"
                :class="{ active: !isLoginMode }"
                @click="isLoginMode = false"
              >
                Register
              </button>
            </li>
          </ul>

          <div v-if="isLoginMode" class="card shadow-sm border-0">
            <div class="card-body">
              <h5 class="card-title text-center mb-4">Login to your account</h5>
              <form @submit.prevent="handleLogin" novalidate>
                <div class="mb-3">
                  <label for="loginEmail" class="form-label fw-bold">Email</label>
                  <input
                    id="loginEmail"
                    v-model="loginForm.email"
                    type="email"
                    class="form-control"
                    :class="{ 'is-invalid': loginErrors.email }"
                    placeholder="Enter your email"
                    @blur="validateLogin('email')"
                  />
                  <div v-if="loginErrors.email" class="invalid-feedback">
                    {{ loginErrors.email }}
                  </div>
                </div>

                <div class="mb-3">
                  <label for="loginPassword" class="form-label fw-bold">Password</label>
                  <input
                    id="loginPassword"
                    v-model="loginForm.password"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': loginErrors.password }"
                    placeholder="Enter your password"
                    @blur="validateLogin('password')"
                  />
                  <div v-if="loginErrors.password" class="invalid-feedback">
                    {{ loginErrors.password }}
                  </div>
                </div>

                <div class="d-grid">
                  <button type="submit" class="btn btn-greenroots btn-lg">Login</button>
                </div>

                <div v-if="loginError" class="alert alert-danger mt-3">
                  {{ loginError }}
                </div>

                <div class="text-center mt-3 text-muted small">
                  <p>Demo accounts:</p>
                  <p class="mb-0">Volunteer: priya@example.com / password123</p>
                  <p>Admin: bao@greenroots.org / admin123</p>
                </div>
              </form>
            </div>
          </div>

          <div v-else class="card shadow-sm border-0">
            <div class="card-body">
              <h5 class="card-title text-center mb-4">Create an account</h5>
              <form @submit.prevent="handleRegister" novalidate>
                <div class="mb-3">
                  <label for="registerName" class="form-label fw-bold">Full Name</label>
                  <input
                    id="registerName"
                    v-model="registerForm.name"
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': registerErrors.name }"
                    placeholder="Enter your full name"
                    @blur="validateRegister('name')"
                  />
                  <div v-if="registerErrors.name" class="invalid-feedback">
                    {{ registerErrors.name }}
                  </div>
                </div>

                <div class="mb-3">
                  <label for="registerEmail" class="form-label fw-bold">Email</label>
                  <input
                    id="registerEmail"
                    v-model="registerForm.email"
                    type="email"
                    class="form-control"
                    :class="{ 'is-invalid': registerErrors.email }"
                    placeholder="Enter your email"
                    @blur="validateRegister('email')"
                  />
                  <div v-if="registerErrors.email" class="invalid-feedback">
                    {{ registerErrors.email }}
                  </div>
                </div>

                <div class="mb-3">
                  <label for="registerPassword" class="form-label fw-bold">Password</label>
                  <input
                    id="registerPassword"
                    v-model="registerForm.password"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': registerErrors.password }"
                    placeholder="Enter your password (min 6 characters)"
                    @blur="validateRegister('password')"
                  />
                  <div v-if="registerErrors.password" class="invalid-feedback">
                    {{ registerErrors.password }}
                  </div>
                </div>

                <div class="mb-3">
                  <label for="registerConfirmPassword" class="form-label fw-bold">
                    Confirm Password
                  </label>
                  <input
                    id="registerConfirmPassword"
                    v-model="registerForm.confirmPassword"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': registerErrors.confirmPassword }"
                    placeholder="Confirm your password"
                    @blur="validateRegister('confirmPassword')"
                  />
                  <div v-if="registerErrors.confirmPassword" class="invalid-feedback">
                    {{ registerErrors.confirmPassword }}
                  </div>
                </div>

                <div class="d-grid">
                  <button type="submit" class="btn btn-greenroots btn-lg">Register</button>
                </div>

                <div v-if="registerError" class="alert alert-danger mt-3">
                  {{ registerError }}
                </div>
                <div v-if="registerSuccess" class="alert alert-success mt-3">
                  ✅ Registration successful! Welcome, {{ registerForm.name }}!
                </div>
              </form>
            </div>
          </div>
        </div>

        <div class="text-center text-muted small mt-4">
          Authentication with Login/Register functionality (BR C.1)
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import { isValidEmail, isRequired } from '../utils/validators'

const authStore = useAuthStore()
const router = useRouter()

const isLoginMode = ref(true)
const loginError = ref('')
const registerError = ref('')
const registerSuccess = ref(false)

const loginForm = reactive({ email: '', password: '' })
const loginErrors = reactive({ email: '', password: '' })

const registerForm = reactive({ name: '', email: '', password: '', confirmPassword: '' })
const registerErrors = reactive({ name: '', email: '', password: '', confirmPassword: '' })

function validateLogin(field) {
  if (field === 'email') {
    if (!isRequired(loginForm.email)) {
      loginErrors.email = 'Email is required'
    } else if (!isValidEmail(loginForm.email)) {
      loginErrors.email = 'Please enter a valid email address'
    } else {
      loginErrors.email = ''
    }
  }

  if (field === 'password') {
    loginErrors.password = isRequired(loginForm.password) ? '' : 'Password is required'
  }
}

function validateRegister(field) {
  if (field === 'name') {
    registerErrors.name = isRequired(registerForm.name) ? '' : 'Full name is required'
  }

  if (field === 'email') {
    if (!isRequired(registerForm.email)) {
      registerErrors.email = 'Email is required'
    } else if (!isValidEmail(registerForm.email)) {
      registerErrors.email = 'Please enter a valid email address'
    } else {
      registerErrors.email = ''
    }
  }

  if (field === 'password') {
    if (!isRequired(registerForm.password)) {
      registerErrors.password = 'Password is required'
    } else if (registerForm.password.length < 6) {
      registerErrors.password = 'Password must be at least 6 characters'
    } else {
      registerErrors.password = ''
    }
  }

  if (field === 'confirmPassword') {
    if (!isRequired(registerForm.confirmPassword)) {
      registerErrors.confirmPassword = 'Please confirm your password'
    } else if (registerForm.confirmPassword !== registerForm.password) {
      registerErrors.confirmPassword = 'Passwords do not match'
    } else {
      registerErrors.confirmPassword = ''
    }
  }
}

function handleLogin() {
  validateLogin('email')
  validateLogin('password')

  if (loginErrors.email || loginErrors.password) {
    loginError.value = ''
    return
  }

  const result = authStore.login(loginForm.email, loginForm.password)

  if (result.success) {
    loginError.value = ''
    router.push(result.user.role === 'admin' ? '/admin-dashboard' : '/volunteer-dashboard')
  } else {
    loginError.value = result.message
  }
}

function handleRegister() {
  validateRegister('name')
  validateRegister('email')
  validateRegister('password')
  validateRegister('confirmPassword')

  if (
    registerErrors.name ||
    registerErrors.email ||
    registerErrors.password ||
    registerErrors.confirmPassword
  ) {
    registerError.value = ''
    registerSuccess.value = false
    return
  }

  const result = authStore.register(registerForm.name, registerForm.email, registerForm.password)

  if (result.success) {
    registerError.value = ''
    registerSuccess.value = true
    registerForm.name = ''
    registerForm.email = ''
    registerForm.password = ''
    registerForm.confirmPassword = ''
    setTimeout(() => {
      router.push('/volunteer-dashboard')
    }, 1500)
  } else {
    registerError.value = result.message
    registerSuccess.value = false
  }
}

function handleLogout() {
  authStore.logout()
  isLoginMode.value = true
  loginForm.email = ''
  loginForm.password = ''
}
</script>
