<template>
  <div class="container py-5">
    <h1 class="text-center text-greenroots mb-4">Get Involved</h1>
    <p class="text-center text-muted mb-5">
      Volunteer with us to support urban greening in Melbourne's west.
    </p>

    <div class="row justify-content-center">
      <div class="col-lg-8">
        <div class="card shadow-sm border-0">
          <div class="card-header bg-greenroots text-white">
            <h5 class="mb-0">🙋 Volunteer Sign-up</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleSubmit" novalidate>
              <div class="mb-3">
                <label for="volunteerName" class="form-label fw-bold">
                  Full Name <span class="text-danger">*</span>
                </label>
                <input
                  id="volunteerName"
                  v-model="form.name"
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.name }"
                  placeholder="Enter your full name"
                  @blur="validateField('name')"
                />
                <div v-if="errors.name" class="invalid-feedback">
                  {{ errors.name }}
                </div>
              </div>

              <div class="mb-3">
                <label for="volunteerEmail" class="form-label fw-bold">
                  Email Address <span class="text-danger">*</span>
                </label>
                <input
                  id="volunteerEmail"
                  v-model="form.email"
                  type="email"
                  class="form-control"
                  :class="{ 'is-invalid': errors.email }"
                  placeholder="Enter your email address"
                  @blur="validateField('email')"
                />
                <div v-if="errors.email" class="invalid-feedback">
                  {{ errors.email }}
                </div>
              </div>

              <div class="mb-3">
                <label for="volunteerPhone" class="form-label fw-bold"> Phone Number </label>
                <input
                  id="volunteerPhone"
                  v-model="form.phone"
                  type="tel"
                  class="form-control"
                  placeholder="Optional"
                />
              </div>

              <div class="mb-3">
                <label for="volunteerLocation" class="form-label fw-bold">
                  Preferred Location
                </label>
                <select id="volunteerLocation" v-model="form.location" class="form-select">
                  <option value="">Select a location...</option>
                  <option value="Sunshine">Sunshine</option>
                  <option value="Braybrook">Braybrook</option>
                  <option value="St Albans">St Albans</option>
                  <option value="Deer Park">Deer Park</option>
                </select>
              </div>

              <div class="d-grid">
                <button type="submit" class="btn btn-greenroots btn-lg">
                  Sign Up to Volunteer
                </button>
              </div>

              <div v-if="success" class="alert alert-success mt-3">
                ✅ Thank you for signing up, {{ form.name }}! We'll be in touch soon.
              </div>
            </form>
          </div>
        </div>

        <div class="text-center text-muted small mt-4">
          Form implements input validations with 2 types: Required Field + Email Format (BR B.1)
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const form = reactive({
  name: '',
  email: '',
  phone: '',
  location: '',
})

const errors = reactive({
  name: '',
  email: '',
})

const success = ref(false)

function validateField(field) {
  success.value = false

  if (field === 'name') {
    if (!form.name.trim()) {
      errors.name = 'Full name is required.'
    } else {
      errors.name = ''
    }
  }

  if (field === 'email') {
    if (!form.email.trim()) {
      errors.email = 'Email address is required.'
    } else {
      const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
      if (!emailPattern.test(form.email.trim())) {
        errors.email = 'Please enter a valid email address (e.g., name@example.com).'
      } else {
        errors.email = ''
      }
    }
  }
}

function handleSubmit() {
  validateField('name')
  validateField('email')

  if (!errors.name && !errors.email) {
    success.value = true
    console.log('Volunteer form submitted:', form)
  } else {
    success.value = false
  }
}
</script>

<style scoped>
.card-header {
  border-radius: 0.5rem 0.5rem 0 0;
}
</style>
