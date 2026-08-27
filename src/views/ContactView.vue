<template>
  <div class="container py-5">
    <h1 class="text-center text-greenroots mb-4">Contact Us</h1>
    <p class="text-center text-muted mb-5">
      Have questions or want to collaborate? Reach out to the GreenRoots team.
    </p>

    <div class="row justify-content-center">
      <div class="col-lg-8">
        <div class="card shadow-sm border-0">
          <div class="card-header bg-greenroots text-white">
            <h5 class="mb-0">📧 Send us a message</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleSubmit" novalidate>
              <div class="mb-3">
                <label for="contactName" class="form-label fw-bold">
                  Your Name <span class="text-danger">*</span>
                </label>
                <input
                  id="contactName"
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
                <label for="contactEmail" class="form-label fw-bold">
                  Email Address <span class="text-danger">*</span>
                </label>
                <input
                  id="contactEmail"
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
                <label for="contactSubject" class="form-label fw-bold"> Subject </label>
                <input
                  id="contactSubject"
                  v-model="form.subject"
                  type="text"
                  class="form-control"
                  placeholder="What's this about?"
                />
              </div>

              <div class="mb-3">
                <label for="contactMessage" class="form-label fw-bold">
                  Message <span class="text-danger">*</span>
                </label>
                <textarea
                  id="contactMessage"
                  v-model="form.message"
                  class="form-control"
                  :class="{ 'is-invalid': errors.message }"
                  rows="4"
                  placeholder="Tell us how we can help..."
                  @blur="validateField('message')"
                ></textarea>
                <div v-if="errors.message" class="invalid-feedback">
                  {{ errors.message }}
                </div>
              </div>

              <div class="d-grid">
                <button type="submit" class="btn btn-greenroots btn-lg">Send Message</button>
              </div>

              <div v-if="success" class="alert alert-success mt-3">
                ✅ Thank you, {{ form.name }}! We'll respond to your enquiry within 2 business days.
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
  subject: '',
  message: '',
})

const errors = reactive({
  name: '',
  email: '',
  message: '',
})

const success = ref(false)

function validateField(field) {
  success.value = false

  if (field === 'name') {
    if (!form.name.trim()) {
      errors.name = 'Your name is required.'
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

  if (field === 'message') {
    if (!form.message.trim()) {
      errors.message = 'Please enter your message.'
    } else {
      errors.message = ''
    }
  }
}

function handleSubmit() {
  validateField('name')
  validateField('email')
  validateField('message')

  if (!errors.name && !errors.email && !errors.message) {
    success.value = true
    console.log('Contact form submitted:', form)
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
