// Current Melbourne date/time as "YYYY-MM-DD HH:MM".
export function melbourneNow(date = new Date()) {
  return date.toLocaleString('sv-SE', { timeZone: 'Australia/Melbourne' }).slice(0, 16)
}

// A session can no longer be booked once it has started
export function hasStarted(session, now = melbourneNow()) {
  return `${session.date} ${session.start}` <= now
}

// Two sessions clash if they are on the same day and their time ranges overlap.
// "HH:MM" strings compare correctly as text, so no Date maths is needed.
export function overlaps(a, b) {
  return a.date === b.date && a.start < b.end && b.start < a.end
}

// Returns the first already-booked session that clashes with `session`, or undefined
export function findClash(session, bookedSessions) {
  return bookedSessions.find((other) => other.id !== session.id && overlaps(session, other))
}

// Status of one session for one user, used by the calendar to colour and label it
export function sessionStatus(session, { booked, spotsLeft, clash, now }) {
  if (booked) return 'booked'
  if (hasStarted(session, now)) return 'past'
  if (spotsLeft <= 0) return 'full'
  if (clash) return 'clash'
  return 'open'
}
