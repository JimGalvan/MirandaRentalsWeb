// Load build-time env vars from a local .env file (if present) so values like
// CREATOR_URL are available to the data files. In Cloudflare, set these as
// build environment variables instead.
require("dotenv").config();

// Eleventy config for the Miranda Rentals site.
//
// Data-driven pages (the bilingual city landing pages) live in `src/` and are
// generated from `src/_data/cities.json` + the shared layout. Everything else
// — the existing hand-written pages and all static assets — is copied through
// untouched so the full site lands in `_site/`, which the Cloudflare Worker
// serves (see wrangler.jsonc: assets.directory = "_site").
module.exports = function (eleventyConfig) {
  // Source path (relative to project root) -> output path (relative to _site).
  const passthrough = {
    css: "css",
    js: "js",
    media: "media",
    "favicon.svg": "favicon.svg",
    // Existing hand-written pages — not templatized yet, copied as-is.
    "index.html": "index.html",
    "pricing-tables-chairs.html": "pricing-tables-chairs.html",
    "pricing-snack-cart.html": "pricing-snack-cart.html",
    "pricing-individual-rentals.html": "pricing-individual-rentals.html",
    "pricing-bundle-deals.html": "pricing-bundle-deals.html",
  };
  for (const [src, out] of Object.entries(passthrough)) {
    eleventyConfig.addPassthroughCopy({ [src]: out });
  }

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
