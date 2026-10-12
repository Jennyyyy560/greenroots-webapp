export function isValidEmail(email) {
  const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return pattern.test(email.trim())
}

export function isRequired(value) {
  return Boolean(value && value.trim())
}

export function sanitizeText(value) {
  if (!value) return ''
  return value.trim().replace(/<[^>]*>/g, '')
}
