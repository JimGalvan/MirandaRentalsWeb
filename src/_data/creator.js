// Website creator credit, shown in the footer and in JSON-LD.
// URL comes from a build-time env var (CREATOR_URL). Set it in a local .env
// for local builds, or as a Cloudflare build environment variable for deploys.
// If the URL is unset, the footer shows the name as plain text (no link).
module.exports = {
  name: process.env.CREATOR_NAME || "Galvan Digital LLC",
  url:
    process.env.CREATOR_URL ||
    "https://galvan-digital-llc.jimmy-galvan.workers.dev/",
};
