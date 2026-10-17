// GreenRoots Melbourne — Firebase Cloud Functions (BR E.1)
// Serverless back-end logic that should NOT run in the browser:
//   1. getImpactStats  – admin-only aggregate statistics computed on the server
//   2. setUserRole     – admin-only role change (the client can never set its own role)
// Email with attachment (BR D.2) is handled separately by sendVolunteerConfirmation below.
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { setGlobalOptions } from 'firebase-functions/v2'
import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { logger } from 'firebase-functions'
import { defineSecret } from 'firebase-functions/params'
import nodemailer from 'nodemailer'
import PDFDocument from 'pdfkit'
import { SESSIONS } from './sessions.js'
import { melbourneNow, hasStarted, findClash, sessionStatus } from './booking.js'
// Public read-only REST API (BR F.1 Open API) lives in its own file
export { openApi } from './openApi.js'
import { Buffer } from 'node:buffer'

initializeApp()
const db = getFirestore()

// Deploy close to Melbourne users; must match getFunctions(app, region) in src/firebase/config.js
setGlobalOptions({ region: 'australia-southeast2', maxInstances: 5 })

const VALID_ROLES = ['volunteer', 'admin']

// Shared check: is the caller logged in AND an admin (according to Firestore, not the client)?
async function assertAdmin(request) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'You must be signed in.')
  }
  const callerDoc = await db.collection('users').doc(request.auth.uid).get()
  if (!callerDoc.exists || callerDoc.data().role !== 'admin') {
    throw new HttpsError('permission-denied', 'Admin access required.')
  }
}

/**
 * getImpactStats — callable
 * Reads every user profile and returns aggregate numbers for the Admin Dashboard.
 * Doing this on the server means the browser never downloads other users' personal data.
 */
export const getImpactStats = onCall(async (request) => {
  await assertAdmin(request)

  const snapshot = await db.collection('users').get()
  const thirtyDaysAgo = Timestamp.fromMillis(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const stats = {
    totalUsers: snapshot.size,
    volunteers: 0,
    admins: 0,
    newLast30Days: 0,
    googleSignIns: 0,
    emailSignIns: 0,
  }

  snapshot.forEach((doc) => {
    const user = doc.data()
    if (user.role === 'admin') stats.admins++
    else stats.volunteers++

    if (user.provider === 'google.com') stats.googleSignIns++
    else stats.emailSignIns++

    if (user.createdAt && user.createdAt >= thirtyDaysAgo) stats.newLast30Days++
  })

  logger.info('Impact stats generated', { by: request.auth.uid, total: stats.totalUsers })
  return { ...stats, generatedAt: new Date().toISOString() }
})

/**
 * setUserRole — callable
 * data: { email: string, role: 'volunteer' | 'admin' }
 * Lets an existing admin promote/demote another user by email.
 */
export const setUserRole = onCall(async (request) => {
  await assertAdmin(request)

  const email = String(request.data?.email || '')
    .trim()
    .toLowerCase()
  const role = request.data?.role

  if (!email || !VALID_ROLES.includes(role)) {
    throw new HttpsError('invalid-argument', 'A valid email and role are required.')
  }

  const match = await db.collection('users').where('email', '==', email).limit(1).get()
  if (match.empty) {
    throw new HttpsError('not-found', `No user found with email ${email}.`)
  }

  const target = match.docs[0]
  if (target.id === request.auth.uid && role !== 'admin') {
    throw new HttpsError('failed-precondition', 'You cannot remove your own admin role.')
  }

  await target.ref.update({ role })
  logger.info('Role changed', { by: request.auth.uid, target: target.id, role })
  return { success: true, email, role }
})

// BR D.2 — Email with attachment

// Gmail address + App Password live in Google Secret Manager, never in the code or GitHub.
// Set them once with: firebase functions:secrets:set GMAIL_USER / GMAIL_APP_PASSWORD
const GMAIL_USER = defineSecret('GMAIL_USER')
const GMAIL_APP_PASSWORD = defineSecret('GMAIL_APP_PASSWORD')

const LOCATIONS = ['', 'Sunshine', 'Braybrook', 'St Albans', 'Deer Park']
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

// Remove HTML tags and limit length (the values go into an email and a PDF)
function clean(value, max = 100) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, max)
}

// Build the confirmation PDF on the server and return it as a Buffer.
// Generating it here (not in the browser) means callers can only send OUR PDF,
// so the function cannot be abused to email arbitrary files to people.
function buildConfirmationPdf(volunteer, reference) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 })
    const chunks = []
    doc.on('data', (chunk) => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)

    doc.rect(0, 0, doc.page.width, 80).fill('#2d6a4f')
    doc.fillColor('#ffffff').fontSize(22).text('GreenRoots Melbourne', 50, 30)

    doc.fillColor('#1b4332').fontSize(16).text('Volunteer Registration Confirmation', 50, 120)
    doc.moveDown()

    const rows = [
      ['Reference', reference],
      ['Name', volunteer.name],
      ['Email', volunteer.email],
      ['Phone', volunteer.phone || 'Not provided'],
      ['Preferred location', volunteer.location || 'Any'],
      ['Registered on', new Date().toLocaleString('en-AU', { timeZone: 'Australia/Melbourne' })],
    ]
    doc.fillColor('#222222').fontSize(11)
    rows.forEach(([label, value]) => {
      doc.font('Helvetica-Bold').text(`${label}: `, { continued: true })
      doc.font('Helvetica').text(String(value))
      doc.moveDown(0.4)
    })

    doc.moveDown()
    doc
      .fontSize(10)
      .fillColor('#555555')
      .text(
        'Please bring this confirmation to your first planting day. Gloves and tools are provided.',
      )
    doc.end()
  })
}

/**
 * sendVolunteerConfirmation — callable (public: visitors do not need an account)
 * data: { name, email, phone?, location? }
 * 1. validates the input on the server (never trust the browser)
 * 2. saves the sign-up to Firestore
 * 3. builds a PDF and emails it to the volunteer as an attachment via Gmail SMTP
 */
export const sendVolunteerConfirmation = onCall(
  { secrets: [GMAIL_USER, GMAIL_APP_PASSWORD] },
  async (request) => {
    const volunteer = {
      name: clean(request.data?.name),
      email: clean(request.data?.email, 254).toLowerCase(),
      phone: clean(request.data?.phone, 30),
      location: clean(request.data?.location, 30),
    }

    if (!volunteer.name) throw new HttpsError('invalid-argument', 'Name is required.')
    if (!EMAIL_PATTERN.test(volunteer.email)) {
      throw new HttpsError('invalid-argument', 'A valid email address is required.')
    }
    if (!LOCATIONS.includes(volunteer.location)) {
      throw new HttpsError('invalid-argument', 'Unknown location.')
    }

    const reference = 'GR-' + Math.random().toString(36).slice(2, 8).toUpperCase()
    const pdf = await buildConfirmationPdf(volunteer, reference)

    await db
      .collection('volunteerSignups')
      .doc(reference)
      .set({
        ...volunteer,
        reference,
        createdAt: Timestamp.now(),
      })

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: GMAIL_USER.value(), pass: GMAIL_APP_PASSWORD.value() },
    })

    await transporter.sendMail({
      from: `"GreenRoots Melbourne" <${GMAIL_USER.value()}>`,
      to: volunteer.email,
      subject: `Your GreenRoots volunteer registration (${reference})`,
      text:
        `Hi ${volunteer.name},\n\n` +
        'Thank you for signing up to volunteer with GreenRoots Melbourne!\n' +
        `Preferred location: ${volunteer.location || 'Any'}\n` +
        `Reference: ${reference}\n\n` +
        'Your registration confirmation is attached as a PDF.\n\nGreenRoots Melbourne',
      attachments: [
        {
          filename: `GreenRoots-Registration-${reference}.pdf`,
          content: pdf,
          contentType: 'application/pdf',
        },
      ],
    })

    logger.info('Volunteer confirmation sent', { reference })
    // Return the PDF too, so the page can offer a download link
    return { reference, pdfBase64: pdf.toString('base64') }
  },
)

// BR F.1 — Booking calendar with conflict detection
// All rules are checked here on the server, inside a Firestore transaction,
// so they can't be bypassed from the browser
//   sessionCounts/{sessionId}        -> { count }  number of bookings per session
//   bookings/{sessionId}_{uid}       -> one doc per booking (the ID itself blocks duplicates)

const findSession = (id) => SESSIONS.find((s) => s.id === id)

/**
 * getSessions — callable (public; signed-in users also get their own booking status)
 * Returns every session with spots left and a status: open | full | clash | booked | past
 */
export const getSessions = onCall(async (request) => {
  const countSnaps = await db.getAll(...SESSIONS.map((s) => db.doc(`sessionCounts/${s.id}`)))
  const counts = Object.fromEntries(
    countSnaps.map((snap, i) => [SESSIONS[i].id, snap.exists ? snap.data().count : 0]),
  )

  let bookedIds = new Set()
  if (request.auth) {
    const mine = await db.collection('bookings').where('uid', '==', request.auth.uid).get()
    bookedIds = new Set(mine.docs.map((d) => d.data().sessionId))
  }
  const bookedSessions = SESSIONS.filter((s) => bookedIds.has(s.id))
  const now = melbourneNow()

  const sessions = SESSIONS.map((s) => {
    const spotsLeft = Math.max(0, s.capacity - counts[s.id])
    const clash = findClash(s, bookedSessions)
    const booked = bookedIds.has(s.id)
    return {
      ...s,
      spotsLeft,
      clashWith: clash ? `${clash.title} (${clash.start}–${clash.end})` : null,
      status: sessionStatus(s, { booked, spotsLeft, clash, now }),
    }
  })
  return { sessions, now }
})

/**
 * bookSession — callable, sign-in required. data: { sessionId }
 * Rejects: unknown session, already started, already booked, full, or a time clash.
 */
export const bookSession = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in to book a session.')
  }
  const uid = request.auth.uid
  const session = findSession(String(request.data?.sessionId || ''))
  if (!session) throw new HttpsError('not-found', 'That session does not exist.')
  if (hasStarted(session)) {
    throw new HttpsError('failed-precondition', 'This session has already started.')
  }

  const countRef = db.doc(`sessionCounts/${session.id}`)
  const bookingRef = db.doc(`bookings/${session.id}_${uid}`)

  const spotsLeft = await db.runTransaction(async (t) => {
    // All reads first, then the writes
    const [countSnap, bookingSnap, mine] = await Promise.all([
      t.get(countRef),
      t.get(bookingRef),
      t.get(db.collection('bookings').where('uid', '==', uid)),
    ])

    if (bookingSnap.exists) {
      throw new HttpsError('already-exists', 'You have already booked this session.')
    }
    const count = countSnap.exists ? countSnap.data().count : 0
    if (count >= session.capacity) {
      throw new HttpsError('resource-exhausted', 'Sorry, this session is now full.')
    }
    const booked = mine.docs.map((d) => findSession(d.data().sessionId)).filter(Boolean)
    const clash = findClash(session, booked)
    if (clash) {
      throw new HttpsError(
        'failed-precondition',
        `This clashes with ${clash.title} (${clash.start}–${clash.end}) that you already booked.`,
      )
    }

    t.set(countRef, { count: count + 1 }, { merge: true })
    t.set(bookingRef, {
      uid,
      sessionId: session.id,
      email: request.auth.token.email || '',
      createdAt: Timestamp.now(),
    })
    return session.capacity - count - 1
  })

  logger.info('Session booked', { uid, sessionId: session.id })
  return { success: true, sessionId: session.id, spotsLeft }
})

/**
 * cancelBooking — callable, sign-in required. data: { sessionId }
 * Frees the spot again. Sessions that have already started can't be cancelled.
 */
export const cancelBooking = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in first.')
  }
  const session = findSession(String(request.data?.sessionId || ''))
  if (!session) throw new HttpsError('not-found', 'That session does not exist.')
  if (hasStarted(session)) {
    throw new HttpsError('failed-precondition', 'This session has already started.')
  }

  const countRef = db.doc(`sessionCounts/${session.id}`)
  const bookingRef = db.doc(`bookings/${session.id}_${request.auth.uid}`)

  await db.runTransaction(async (t) => {
    const [countSnap, bookingSnap] = await Promise.all([t.get(countRef), t.get(bookingRef)])
    if (!bookingSnap.exists) {
      throw new HttpsError('not-found', 'You have not booked this session.')
    }
    const count = countSnap.exists ? countSnap.data().count : 1
    t.delete(bookingRef)
    t.set(countRef, { count: Math.max(0, count - 1) }, { merge: true })
  })

  logger.info('Booking cancelled', { uid: request.auth.uid, sessionId: session.id })
  return { success: true, sessionId: session.id }
})
