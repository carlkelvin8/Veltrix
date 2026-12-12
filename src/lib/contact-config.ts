// Server-only: whether the contact form can send briefs itself (see app/api/contact/route.ts).
// Without these the form falls back to opening the visitor's email app.
export function contactConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL);
}
