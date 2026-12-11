// Tailwind utilities for the classes this site uses (instead of the Play CDN script, which writes styles at run time).
// Regenerate with scripts/build_vendor_sass.py after adding Tailwind classes to a page.
module.exports = {
  darkMode: 'class',
  content: ['./**/*.{html,md,js,liquid}', '!./node_modules/**', '!./_notebooks/**', '!./assets/js/vendor/**', '!./_site/**'],
};
