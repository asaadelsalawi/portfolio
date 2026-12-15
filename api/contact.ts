// Vercel serverless function: receives the contact form and forwards it by email via Resend.
// Env vars: RESEND_API_KEY (required), CONTACT_TO (default hello@elsalawi.de), CONTACT_FROM (optional).

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function POST(request: Request): Promise<Response> {
  let data: Record<string, unknown>
  try {
    data = await request.json()
  } catch {
    return json({ error: 'invalid' }, 400)
  }

  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (typeof data.website === 'string' && data.website.trim() !== '') return json({ ok: true })

  const name = String(data.name ?? '').trim()
  const email = String(data.email ?? '').trim()
  const message = String(data.message ?? '').trim()

  if (!name || name.length > 120 || !EMAIL.test(email) || email.length > 200 || !message || message.length > 5000) {
    return json({ error: 'invalid' }, 400)
  }

  const key = process.env.RESEND_API_KEY
  if (!key) return json({ error: 'not_configured' }, 503)

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO || 'hello@elsalawi.de'],
      reply_to: email,
      subject: `Portfolio: message from ${name.replace(/[\r\n]+/g, ' ')}`,
      text: `From: ${name} <${email}>\n\n${message}`,
      html: `<p><strong>${esc(name)}</strong> &lt;${esc(email)}&gt;</p><p>${esc(message).replace(/\n/g, '<br>')}</p>`,
    }),
  })

  if (!res.ok) return json({ error: 'send_failed' }, 502)
  return json({ ok: true })
}

export function GET(): Response {
  return json({ error: 'method_not_allowed' }, 405)
}
