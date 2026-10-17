<template>
  <div class="container py-5">
    <h1 class="text-center text-greenroots mb-4">Get Involved</h1>
    <p class="text-center text-muted mb-5">
      Volunteer with us to support urban greening in Melbourne's west. After signing up you will
      receive a confirmation email with your registration PDF attached.
    </p>

    <div class="row justify-content-center">
      <div class="col-lg-8">
        <div class="card shadow-sm border-0">
          <div class="card-header bg-greenroots text-white">
            <h2 class="h5 mb-0"><span aria-hidden="true">🙋</span> Volunteer Sign-up</h2>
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
                  :aria-invalid="errors.name ? 'true' : null"
                  :aria-describedby="errors.name ? 'volunteerName-error' : null"
                  placeholder="Enter your full name"
                  @blur="validateField('name')"
                />
                <div v-if="errors.name" id="volunteerName-error" class="invalid-feedback">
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
                  :aria-invalid="errors.email ? 'true' : null"
                  :aria-describedby="errors.email ? 'volunteerEmail-error' : null"
                  placeholder="Enter your email address"
                  @blur="validateField('email')"
                />
                <div v-if="errors.email" id="volunteerEmail-error" class="invalid-feedback">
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
                <button
                  type="submit"
                  class="btn btn-greenroots btn-lg"
                  :disabled="sending || !isOnline"
                >
                  {{ sending ? 'Sending confirmation...' : 'Sign Up to Volunteer' }}
                </button>
              </div>

              <p v-if="!isOnline" class="small text-muted mt-2 mb-0">
                Sign-up needs an internet connection. Your details stay in the form until you're
                back online.
              </p>

              <div v-if="success" class="alert alert-success mt-3" role="status">
                ✅ Thank you for signing up, {{ submittedName }}! A confirmation email with your
                registration PDF (reference <strong>{{ reference }}</strong>) has been sent to
                {{ submittedEmail }}.
                <div class="mt-2">
                  <a :href="pdfUrl" :download="`${reference}.pdf`" class="alert-link">
                    Download a copy of the PDF
                  </a>
                </div>
              </div>
              <div v-if="sendError" class="alert alert-danger mt-3" role="alert">
                {{ sendError }}
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>

    <!-- Booking calendar: choose specific sessions once you've signed up (BR F.1) -->
    <div class="row justify-content-center mt-5">
      <div class="col-lg-10">
        <BookingCalendar />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { sendConfirmationEmail } from '../utils/email'
import { sanitizeText } from '../utils/validators'
import BookingCalendar from '../components/BookingCalendar.vue'
import { useOnlineStatus } from '../composables/useOnlineStatus'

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

const { isOnline } = useOnlineStatus()
const success = ref(false)
const sending = ref(false)
const sendError = ref('')
const reference = ref('')
const pdfUrl = ref('')
const submittedName = ref('')
const submittedEmail = ref('')

// Two validation types: required field + email format (runs on blur and on submit)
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

// Validate, then send the confirmation email with the PDF attached
async function handleSubmit() {
  validateField('name')
  validateField('email')
  sendError.value = ''

  if (errors.name || errors.email) {
    success.value = false
    return
  }

  sending.value = true
  try {
    // Clean text input before it is placed in the email and PDF
    const volunteer = {
      name: sanitizeText(form.name),
      email: form.email.trim(),
      phone: sanitizeText(form.phone),
      location: form.location,
    }
    const result = await sendConfirmationEmail(volunteer)
    reference.value = result.reference
    pdfUrl.value = result.pdf
    submittedName.value = volunteer.name
    submittedEmail.value = volunteer.email
    success.value = true
    Object.assign(form, { name: '', email: '', phone: '', location: '' })
  } catch (error) {
    console.error('Email failed:', error)
    sendError.value = 'Sorry, we could not send your confirmation email. Please try again later.'
    success.value = false
  } finally {
    sending.value = false
  }
}
</script>

<style scoped>
.card-header {
  border-radius: 0.5rem 0.5rem 0 0;
}
</style>
