// GreenRoots Melbourne — Firebase Cloud Functions (BR E.1)
// Serverless back-end logic that should NOT run in the browser:
//   1. getImpactStats  – admin-only aggregate statistics computed on the server
//   2. setUserRole     – admin-only role change (the client can never set its own role)
// The email functions for BR D.2 / F.1 Bulk Email will be added to this file later.
import { initializeApp } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import { setGlobalOptions } from 'firebase-functions/v2'
import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { logger } from 'firebase-functions'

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

  const email = String(request.data?.email || '').trim().toLowerCase()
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
