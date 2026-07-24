// Contact form handler — posts to the /contact serverless function
// (see functions/contact.js), which emails the request to the address in
// the `contact_email` environment variable. No email is exposed in the page.

document.addEventListener("DOMContentLoaded", function () {
  var form = document.querySelector(".contact-form");
  if (!form) return;

  // Spam honeypot: hidden from humans, tempting to bots.
  var honeypot = document.createElement("input");
  honeypot.type = "text";
  honeypot.name = "_gotcha";
  honeypot.tabIndex = -1;
  honeypot.autocomplete = "off";
  honeypot.setAttribute("aria-hidden", "true");
  honeypot.style.cssText =
    "position:absolute;left:-9999px;width:1px;height:1px;opacity:0;";
  form.appendChild(honeypot);

  // Status line shown after submitting.
  var status = document.createElement("p");
  status.className = "contact-status";
  status.setAttribute("role", "status");
  status.style.cssText = "margin:8px 0 0;font-weight:600;";
  form.appendChild(status);

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var button = form.querySelector(".contact-submit");
    var payload = {};
    form.querySelectorAll("input, textarea").forEach(function (f) {
      if (f === honeypot) {
        if (f.value) payload._gotcha = f.value;
        return;
      }
      // Prefer an explicit name attribute (stable, language-independent) so
      // bilingual pages send consistent English keys the Worker expects;
      // fall back to the placeholder for the older hand-written pages.
      var raw = f.getAttribute("name") || f.getAttribute("placeholder") || "field";
      var key = raw.replace("*", "").trim().toLowerCase();
      payload[key] = f.value;
    });

    status.style.color = "";
    status.textContent = "Sending…";
    if (button) button.disabled = true;

    fetch("/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, body: body };
        });
      })
      .then(function (result) {
        if (result.ok && result.body.ok) {
          status.style.color = "green";
          status.textContent = "Thanks! We got your request and will reply soon.";
          form.reset();
        } else {
          throw new Error((result.body && result.body.error) || "Send failed");
        }
      })
      .catch(function (err) {
        status.style.color = "crimson";
        status.textContent =
          "Sorry, something went wrong. Please text us at (619) 373-3905.";
        console.error("Contact form error:", err);
      })
      .finally(function () {
        if (button) button.disabled = false;
      });
  });
});
