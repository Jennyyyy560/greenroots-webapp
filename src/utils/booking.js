// Booking calendar API (BR F.1). The browser only asks; the Cloud Functions decide.
// Capacity, duplicate and time-clash checks all run on the server inside a transaction.
import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase/config'

async function call(name, data) {
  try {
    const result = await httpsCallable(functions, name)(data)
    return result.data
  } catch (error) {
    // HttpsError messages from our functions are written for users, so show them as-is
    const fromServer = error.code && !error.code.endsWith('internal') && error.message
    throw new Error(fromServer || 'Something went wrong. Please try again.', { cause: error })
  }
}

export const fetchSessions = () => call('getSessions')
export const bookSession = (sessionId) => call('bookSession', { sessionId })
export const cancelBooking = (sessionId) => call('cancelBooking', { sessionId })
