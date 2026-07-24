// Exposes the build date (YYYY-MM-DD) as global data `{{ buildDate }}`,
// used for <lastmod> in the sitemap.
module.exports = () => new Date().toISOString().slice(0, 10);
