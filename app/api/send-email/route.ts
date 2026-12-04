import { Resend } from 'resend'
import { NextResponse } from 'next/server'
import { recipientsForState } from '@/lib/sales-reps'
import { escapeHtml } from '@/lib/quote-forms/email'
import { checkBot, clientIp } from '@/lib/bot-protection'

/**
 * General Request a Quote page + Contact page form.
 * Sends to the primary inbox plus the regional reps for the customer's state.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, name, email, phone, company, message, reason, state } = body

    const verdict = await checkBot(body.bot, clientIp(request))
    if (!verdict.ok) {
      console.warn(`[send-email] blocked ${type}: ${verdict.reason}`)
      return verdict.silent
        ? NextResponse.json({ success: true })
        : NextResponse.json({ error: verdict.message }, { status: 400 })
    }

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    const isQuote = type === 'quote'
    // Quotes go to the office inbox (same as the vendor forms); contact messages keep the general inbox.
    const primary = isQuote
      ? process.env.QUOTE_FORM_EMAIL || 'office@pm-llc.net'
      : process.env.CONTACT_EMAIL || 'info@pm-llc.net'
    const { to, repNames } = recipientsForState(primary, state)
    const fromEmail = process.env.RESEND_FROM_EMAIL || 'noreply@pm-llc.net'

    const e = escapeHtml
    const row = (label: string, value: unknown) =>
      value ? `<p><strong>${label}:</strong> ${e(value)}</p>` : ''
    const routed = repNames.length ? `<p><strong>Routed to:</strong> ${e(repNames.join(', '))}</p>` : ''
    const messageHtml = `<p><strong>Message:</strong></p>
        <p>${message ? e(message).replace(/\n/g, '<br>') : 'No message provided'}</p>`

    const subject = isQuote
      ? `New Quote Request from ${name}${state ? ` (${state})` : ''}`
      : `New Contact Form Submission from ${name}${state ? ` (${state})` : ''}`

    const htmlContent = isQuote
      ? `
        <h2>New Quote Request</h2>
        ${routed}
        ${row('Name', name)}
        ${row('Email', email)}
        ${row('Phone', phone)}
        ${row('Company', company)}
        ${row('State', state)}
        ${messageHtml}
        <hr>
        <p style="color: #666; font-size: 12px;">This message was sent from the PM-LLC website quote request form.</p>
      `
      : `
        <h2>New Contact Form Submission</h2>
        ${routed}
        ${row('Name', name)}
        ${row('Email', email)}
        ${row('State', state)}
        <p><strong>Preferred Contact Method:</strong> ${e(reason || 'Not specified')}</p>
        ${messageHtml}
        <hr>
        <p style="color: #666; font-size: 12px;">This message was sent from the PM-LLC website contact form.</p>
      `

    // Local testing: log instead of sending (never set this in Vercel).
    if (process.env.QUOTE_FORM_DRY_RUN === '1') {
      console.log('[send-email dry run]', JSON.stringify({ to, subject }))
      return NextResponse.json({ success: true })
    }

    // Constructed per request so builds don't require RESEND_API_KEY.
    const resend = new Resend(process.env.RESEND_API_KEY)

    // Send notification email to the office/inbox + regional reps
    const { error: notificationError } = await resend.emails.send({
      from: fromEmail,
      to,
      subject,
      html: htmlContent,
      replyTo: email,
    })

    if (notificationError) {
      console.error('Failed to send notification email:', notificationError)
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      )
    }

    // Send confirmation email to the user
    const confirmationHtml = `
      <h2>Thank you for contacting Plastics Machinery, LLC</h2>
      <p>Dear ${e(name)},</p>
      <p>We have received your ${isQuote ? 'quote request' : 'message'} and will get back to you as soon as possible.</p>
      <p>In the meantime, feel free to call us at <strong>(615) 771-0014</strong> if you need immediate assistance.</p>
      <br>
      <p>Best regards,</p>
      <p><strong>Plastics Machinery, LLC</strong></p>
      <p>P.O. Box 2387<br>Brentwood, TN 37024</p>
      <p>Phone: (615) 771-0014<br>Email: info@pm-llc.net</p>
    `

    await resend.emails.send({
      from: fromEmail,
      to: email,
      subject: 'Thank you for contacting Plastics Machinery, LLC',
      html: confirmationHtml,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Email API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
