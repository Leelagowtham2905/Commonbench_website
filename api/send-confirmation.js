import nodemailer from 'nodemailer';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const secret = req.headers['x-api-secret'];
  if (!process.env.API_SECRET || secret !== process.env.API_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { email, name, event, tickets, amount, ticketId, subject, isVerifiedNotice } =
    req.body || {};

  if (!email || !name || !event || !ticketId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER || process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASS || process.env.SMTP_PASSWORD,
    },
  });

  const safeName = escapeHtml(name);
  const safeEvent = escapeHtml(event);
  const safeTicketId = escapeHtml(ticketId);
  const safeTickets = escapeHtml(tickets || 1);
  const safeAmount = escapeHtml(amount || '—');

  const emailSubject =
    subject || `You're Officially In! ${event} | The Common Bench`;

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f7f5fc;padding:24px;border-radius:12px;color:#151024;">
    <div style="background:#120921;color:#ffffff;padding:20px 24px;border-radius:10px 10px 0 0;">
      <h2 style="margin:0;font-size:20px;">🎉 You're Officially In!</h2>
      <p style="margin:6px 0 0;color:#e5d8ff;font-size:13px;">The Common Bench Vijayawada</p>
    </div>
    <div style="background:#ffffff;padding:24px;border-radius:0 0 10px 10px;line-height:1.6;">
      <p>Hey <strong>${safeName}</strong>! 👋</p>
      <p>Your tickets for <strong>${safeEvent} ✨</strong> have been successfully booked!</p>
      <p>We're super excited to have you join us for a wonderful experience filled with shopping, food, music, fun activities, and unforgettable moments! 💛</p>
      <div style="background:#151428;color:#ffd426;padding:16px;border-radius:8px;text-align:center;margin:20px 0;">
        <div style="font-size:12px;color:#c4bad9;text-transform:uppercase;letter-spacing:1px;">Booking ID</div>
        <div style="font-size:24px;font-weight:bold;margin-top:4px;">${safeTicketId}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px 0;color:#5b556b;">🎭 Event Category</td><td style="padding:6px 0;font-weight:bold;">${safeEvent}</td></tr>
        <tr><td style="padding:6px 0;color:#5b556b;">📅 Date</td><td style="padding:6px 0;">December 26th &amp; 27th</td></tr>
        <tr><td style="padding:6px 0;color:#5b556b;">📍 Venue</td><td style="padding:6px 0;">Nicoli Pasticceria</td></tr>
        <tr><td style="padding:6px 0;color:#5b556b;">🎟️ Tickets Booked</td><td style="padding:6px 0;">${safeTickets}</td></tr>
        <tr><td style="padding:6px 0;color:#5b556b;">🎫 Booking ID</td><td style="padding:6px 0;font-weight:bold;">${safeTicketId}</td></tr>
      </table>
      <p style="margin-top:18px;padding:12px;background:#fff8d6;border-left:4px solid #ffd426;font-weight:bold;">
        Keep this confirmation message handy and show it at the entry desk to collect your tickets on the spot.
      </p>
      <p>Get ready to explore, vibe, shop, and make some beautiful memories!</p>
      <p>See you at ${safeEvent}! ❤️</p>
      <p style="margin-top:20px;">
        <strong>Team Common Bench</strong><br/>
        <em>Build Memories, Create Moments.</em>
      </p>
    </div>
  </div>`;

  const text = `🎉 You're Officially In!\n\nHey ${name}! 👋\n\nYour tickets for ${event} ✨ have been successfully booked!\n\nWe're super excited to have you join us for a wonderful experience filled with shopping, food, music, fun activities, and unforgettable moments! 💛\n\n🎭 Event Category: ${event}\n📅 Date: December 26th & 27th\n📍 Venue: Nicoli Pasticceria\n🎟️ Tickets Booked: ${tickets || 1}\n🎫 Booking ID: ${ticketId}\n\nKeep this confirmation message handy and show it at the entry desk to collect your tickets on the spot.\n\nGet ready to explore, vibe, shop, and make some beautiful memories!\n\nSee you at ${event}! ❤️\n\nTeam Common Bench\nBuild Memories, Create Moments.`;

  try {
    await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'The Common Bench Vijayawada'}" <${process.env.FROM_EMAIL || process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || process.env.SMTP_USERNAME}>`,
      to: email,
      subject: emailSubject,
      text,
      html,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
