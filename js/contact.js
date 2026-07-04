// Contact form handler — static site, no backend.
// Submitting opens the visitor's email app with the details pre-filled.
// Change CONTACT_EMAIL to the address that should receive quote requests.
var CONTACT_EMAIL = "jimmy-galvan@live.com.mx";

document.addEventListener("DOMContentLoaded", function () {
  var form = document.querySelector(".contact-form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var fields = form.querySelectorAll("input, textarea");
    var lines = [];
    fields.forEach(function (f) {
      var label = f.getAttribute("placeholder").replace("*", "");
      lines.push(label + ": " + (f.value || "-"));
    });

    var subject = "Quote request - Miranda Rentals";
    var body = lines.join("\n");
    window.location.href =
      "mailto:" + CONTACT_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
  });
});
