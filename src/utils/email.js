// Email with attachment (BR D.2)
// The browser only sends the form fields. The sendVolunteerConfirmation Cloud Function
// validates them, builds the PDF and emails it through Gmail SMTP (nodemailer).
// The Gmail password stays in Google Secret Manager, so it is never exposed to the browser.
import { httpsCallable } from 'firebase/functions'
import { functions } from '../firebase/config'

export async function sendConfirmationEmail(volunteer) {
  const sendVolunteerConfirmation = httpsCallable(functions, 'sendVolunteerConfirmation')
  const result = await sendVolunteerConfirmation(volunteer)
  const { reference, pdfBase64 } = result.data

  return {
    reference,
    // Same PDF that was attached to the email, as a data URL for the download link
    pdf: `data:application/pdf;base64,${pdfBase64}`,
  }
}
