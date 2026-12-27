module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  // medium-zoom adds these classes at runtime from its CDN script.
  safelist: [/^medium-zoom-/],
  skippedContentGlobs: ["_site/assets/**/*.html"],
};
