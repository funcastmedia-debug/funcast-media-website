// Vercel Serverless Function: sends contact form inquiries via Resend.
// Set RESEND_API_KEY in Vercel -> Project Settings -> Environment Variables.
// Optional: RESEND_FROM_EMAIL (defaults to onboarding@resend.dev until domain is verified in Resend)
// Optional: CONTACT_TO_EMAIL (defaults to funcastmedia@gmail.com)

const ALLOWED_ORIGINS = new Set([
  "https://www.funcast.media",
  "https://funcast.media",
  "http://localhost:5173",
  "http://localhost:5174",
]);

function setCors(req, res) {
  const origin = req.headers.origin || "";
  if (
    ALLOWED_ORIGINS.has(origin) ||
    /^https:\/\/funcast-media-website[a-z0-9-]*\.vercel\.app$/.test(origin)
  ) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default async function handler(req, res) {
  setCors(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      ok: false,
      error: "Email service is not configured yet (missing RESEND_API_KEY).",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid JSON payload." });
    }
  }
  body = body || {};

  // Spam honeypot
  if (body._honey) {
    return res.status(200).json({ ok: true });
  }

  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 200);
  const pkg = String(body.package || "Not sure yet").trim().slice(0, 120);
  const message = String(body.message || "").trim().slice(0, 5000);

  if (!name) {
    return res.status(400).json({ ok: false, error: "Please enter your name." });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || "Funcast.Media <onboarding@resend.dev>";
  const toEmail = process.env.CONTACT_TO_EMAIL || "funcastmedia@gmail.com";
  const subject = `New Inquiry from ${name} - ${pkg}`;

  const text = [
    "New Inquiry via Funcast.Media",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Interested in: ${pkg}`,
    `Message: ${message || "(No message provided)"}`,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111; background: #fafaf8; border: 1px solid #e6e5df; border-radius: 12px;">
      <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 600;">New Inquiry via Funcast.Media</h2>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 8px 12px 8px 0; color: #666; width: 120px; vertical-align: top;">Name</td>
          <td style="padding: 8px 0; font-weight: 500;">${escapeHtml(name)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px 8px 0; color: #666; vertical-align: top;">Email</td>
          <td style="padding: 8px 0;"><a href="mailto:${escapeHtml(email)}" style="color: #111;">${escapeHtml(email)}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px 12px 8px 0; color: #666; vertical-align: top;">Package</td>
          <td style="padding: 8px 0;">${escapeHtml(pkg)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px 8px 0; color: #666; vertical-align: top;">Message</td>
          <td style="padding: 8px 0; white-space: pre-wrap;">${escapeHtml(message || "(No message provided)")}</td>
        </tr>
      </table>
      <p style="margin: 20px 0 0; font-size: 12px; color: #777;">Hit reply in Gmail to respond directly to ${escapeHtml(name)}.</p>
    </div>
  `;

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        text,
        html,
      }),
    });

    const data = await resendRes.json().catch(() => ({}));
    if (!resendRes.ok) {
      return res.status(502).json({
        ok: false,
        error: data?.message || "Failed to deliver email. Please try again shortly.",
      });
    }

    return res.status(200).json({ ok: true, id: data.id || null });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: "Could not reach email service. Please try again or email us directly.",
    });
  }
}
