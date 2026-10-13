<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-6">
        <h1 class="text-center text-greenroots mb-4">My Account</h1>

        <div v-if="authStore.isAuthenticated" class="card shadow-sm border-0">
          <div class="card-body text-center py-5">
            <div style="font-size: 4rem; margin-bottom: 1rem">👋</div>
            <h2 class="h4">Welcome back, {{ authStore.user?.name }}!</h2>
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

          <!-- BR D.1 External Authentication: Google sign-in via Firebase -->
          <div class="d-grid mb-3">
            <button
              type="button"
              class="btn btn-outline-dark btn-lg google-btn"
              :disabled="authStore.loading"
              @click="handleGoogleLogin"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48" class="me-2">
                <path
                  fill="#FFC107"
                  d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
                />
                <path
                  fill="#FF3D00"
                  d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
                />
                <path
                  fill="#4CAF50"
                  d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
                />
              </svg>
              Continue with Google
            </button>
          </div>
          <div v-if="googleError" class="alert alert-danger" role="alert">{{ googleError }}</div>
          <div class="divider text-muted small mb-3"><span>or use your email</span></div>

          <div v-if="isLoginMode" class="card shadow-sm border-0">
            <div class="card-body">
              <h2 class="h5 card-title text-center mb-4">Login to your account</h2>
              <form @submit.prevent="handleLogin" novalidate>
                <div class="mb-3">
                  <label for="loginEmail" class="form-label fw-bold">Email</label>
                  <input
                    id="loginEmail"
                    v-model="loginForm.email"
                    type="email"
                    class="form-control"
                    :class="{ 'is-invalid': loginErrors.email }"
                    :aria-invalid="loginErrors.email ? 'true' : null"
                    :aria-describedby="loginErrors.email ? 'loginEmail-error' : null"
                    placeholder="Enter your email"
                    @blur="validateLogin('email')"
                  />
                  <div v-if="loginErrors.email" id="loginEmail-error" class="invalid-feedback">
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
                    :aria-invalid="loginErrors.password ? 'true' : null"
                    :aria-describedby="loginErrors.password ? 'loginPassword-error' : null"
                    placeholder="Enter your password"
                    @blur="validateLogin('password')"
                  />
                  <div
                    v-if="loginErrors.password"
                    id="loginPassword-error"
                    class="invalid-feedback"
                  >
                    {{ loginErrors.password }}
                  </div>
                </div>

                <div class="d-grid">
                  <button
                    type="submit"
                    class="btn btn-greenroots btn-lg"
                    :disabled="authStore.loading"
                  >
                    {{ authStore.loading ? 'Signing in...' : 'Login' }}
                  </button>
                </div>

                <div v-if="loginError" class="alert alert-danger mt-3" role="alert">
                  {{ loginError }}
                </div>
              </form>
            </div>
          </div>

          <div v-else class="card shadow-sm border-0">
            <div class="card-body">
              <h2 class="h5 card-title text-center mb-4">Create an account</h2>
              <form @submit.prevent="handleRegister" novalidate>
                <div class="mb-3">
                  <label for="registerName" class="form-label fw-bold">Full Name</label>
                  <input
                    id="registerName"
                    v-model="registerForm.name"
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': registerErrors.name }"
                    :aria-invalid="registerErrors.name ? 'true' : null"
                    :aria-describedby="registerErrors.name ? 'registerName-error' : null"
                    placeholder="Enter your full name"
                    @blur="validateRegister('name')"
                  />
                  <div v-if="registerErrors.name" id="registerName-error" class="invalid-feedback">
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
                    :aria-invalid="registerErrors.email ? 'true' : null"
                    :aria-describedby="registerErrors.email ? 'registerEmail-error' : null"
                    placeholder="Enter your email"
                    @blur="validateRegister('email')"
                  />
                  <div
                    v-if="registerErrors.email"
                    id="registerEmail-error"
                    class="invalid-feedback"
                  >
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
                    :aria-invalid="registerErrors.password ? 'true' : null"
                    :aria-describedby="registerErrors.password ? 'registerPassword-error' : null"
                    placeholder="Enter your password (min 6 characters)"
                    @blur="validateRegister('password')"
                  />
                  <div
                    v-if="registerErrors.password"
                    id="registerPassword-error"
                    class="invalid-feedback"
                  >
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
                    :aria-invalid="registerErrors.confirmPassword ? 'true' : null"
                    :aria-describedby="
                      registerErrors.confirmPassword ? 'registerConfirmPassword-error' : null
                    "
                    placeholder="Confirm your password"
                    @blur="validateRegister('confirmPassword')"
                  />
                  <div
                    v-if="registerErrors.confirmPassword"
                    id="registerConfirmPassword-error"
                    class="invalid-feedback"
                  >
                    {{ registerErrors.confirmPassword }}
                  </div>
                </div>

                <div class="d-grid">
                  <button
                    type="submit"
                    class="btn btn-greenroots btn-lg"
                    :disabled="authStore.loading"
                  >
                    {{ authStore.loading ? 'Creating account...' : 'Register' }}
                  </button>
                </div>

                <div v-if="registerError" class="alert alert-danger mt-3" role="alert">
                  {{ registerError }}
                </div>
                <div v-if="registerSuccess" class="alert alert-success mt-3" role="status">
                  ✅ Registration successful! Welcome, {{ authStore.user?.name }}!
                </div>
              </form>
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter, useRoute } from 'vue-router'
import { isValidEmail, isRequired } from '../utils/validators'

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

const isLoginMode = ref(true)
const loginError = ref('')
const registerError = ref('')
const registerSuccess = ref(false)
const googleError = ref('')

const loginForm = reactive({ email: '', password: '' })
const loginErrors = reactive({ email: '', password: '' })

const registerForm = reactive({ name: '', email: '', password: '', confirmPassword: '' })
const registerErrors = reactive({ name: '', email: '', password: '', confirmPassword: '' })

// Validate one field at a time (called on blur) so errors appear as the user leaves each field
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

// After login go back to the page the guard redirected from, otherwise to the user's dashboard
// After login, return to the page the route guard redirected from; otherwise go to the user's dashboard
function goAfterLogin(user) {
  const fallback = user.role === 'admin' ? '/admin-dashboard' : '/volunteer-dashboard'
  router.push(route.query.redirect || fallback)
}

// External authentication with Google
async function handleGoogleLogin() {
  googleError.value = ''
  const result = await authStore.loginWithGoogle()
  if (result.success) {
    goAfterLogin(result.user)
  } else {
    googleError.value = result.message
  }
}

async function handleLogin() {
  validateLogin('email')
  validateLogin('password')

  if (loginErrors.email || loginErrors.password) {
    loginError.value = ''
    return
  }

  const result = await authStore.login(loginForm.email, loginForm.password)

  if (result.success) {
    loginError.value = ''
    goAfterLogin(result.user)
  } else {
    loginError.value = result.message
  }
}

async function handleRegister() {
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

  const result = await authStore.register(
    registerForm.name,
    registerForm.email,
    registerForm.password,
  )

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

async function handleLogout() {
  await authStore.logout()
  isLoginMode.value = true
  loginForm.email = ''
  loginForm.password = ''
}
</script>

<style scoped>
.google-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.google-btn:hover,
.google-btn:focus-visible {
  background: #f1f3f4;
  color: #212529;
}
.divider {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-top: 1px solid #ced4da;
}
</style>
