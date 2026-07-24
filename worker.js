// Cloudflare Worker entry point.
// Static assets (HTML/CSS/JS) are served automatically by the assets binding.
// This script only needs to handle the dynamic /contact endpoint; anything
// else falls through to the static files via env.ASSETS.
//
// Required environment variables (set in the dashboard:
//   Worker → Settings → Variables and Secrets):
//   - contact_email   : inbox that should receive quote requests
//   - RESEND_API_KEY  : API key from https://resend.com (free tier)
//   - MAIL_FROM       : (optional) verified sender, e.g. "quotes@yourdomain.com".
//                       Defaults to Resend's shared onboarding@resend.dev sandbox
//                       address, which can only deliver to your Resend account email
//                       until you verify a domain.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/contact") {
      if (request.method === "POST") return handleContact(request, env);
      return json({ error: "Method not allowed." }, 405);
    }

    // Not our route — serve a static file (or its 404).
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env) {
  const to = env.contact_email;
  const apiKey = env.RESEND_API_KEY;
  const from = env.MAIL_FROM || "Miranda Rentals <onboarding@resend.dev>";

  if (!to || !apiKey) {
    return json({ error: "Server is not configured to send email." }, 500);
  }

  let data;
  try {
    const ct = request.headers.get("content-type") || "";
    data = ct.includes("application/json")
      ? await request.json()
      : Object.fromEntries((await request.formData()).entries());
  } catch (e) {
    return json({ error: "Invalid request body." }, 400);
  }

  // Honeypot: real users leave this hidden field empty. Bots fill it in.
  if (data._gotcha) {
    return json({ ok: true }); // silently accept, don't send
  }

  // Basic required-field check mirrors the form's `required` inputs.
  if (!data.email || !data.phone || !data["event date"]) {
    return json({ error: "Please fill in the required fields." }, 400);
  }

  const lines = Object.keys(data)
    .filter((k) => k !== "_gotcha")
    .map((k) => `${titleCase(k)}: ${data[k] || "-"}`);

  const text = lines.join("\n");
  const html = `<h2>New quote request — Miranda Rentals</h2><pre style="font:14px/1.5 system-ui,sans-serif">${escapeHtml(
    text
  )}</pre>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: data.email,
      subject: "Quote request — Miranda Rentals",
      text,
      html,
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    return json({ error: "Could not send message.", detail }, 502);
  }

  return json({ ok: true });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function titleCase(s) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function escapeHtml(s) {
  return s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}
