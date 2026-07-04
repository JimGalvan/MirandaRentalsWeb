// Super simple photo viewer: click a photo to see it full size.
document.addEventListener("DOMContentLoaded", function () {
  var photos = document.querySelectorAll(".feature-img, .card img");
  if (!photos.length) return;

  var overlay = document.createElement("div");
  overlay.className = "lightbox";
  overlay.innerHTML =
    '<button class="lightbox-close" aria-label="Close">&times;</button>' +
    '<img alt="">';
  document.body.appendChild(overlay);
  var full = overlay.querySelector("img");

  function open(img) {
    full.src = img.src;
    full.alt = img.alt;
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function close() {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  photos.forEach(function (img) {
    img.classList.add("zoomable");
    img.addEventListener("click", function () { open(img); });
  });
  overlay.addEventListener("click", close);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
  });
});
