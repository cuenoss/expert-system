let tailwindPlugin;
try {
  // Prefer the new PostCSS plugin package
  tailwindPlugin = require('@tailwindcss/postcss');
} catch (e) {
  // Fallback to the older `tailwindcss` export if the new package isn't installed yet
  tailwindPlugin = require('tailwindcss');
}

module.exports = {
  plugins: [
    tailwindPlugin,
    require('autoprefixer'),
  ],
};

