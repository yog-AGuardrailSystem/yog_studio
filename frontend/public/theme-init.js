// Set the saved theme before the first paint so the page never flashes the wrong one (see src/lib/theme.ts).
// An external file, not an inline script: the CSP allows only same-origin scripts.
(function () {
  var theme = 'dark'
  try { if (localStorage.getItem('yog.theme') === 'light') theme = 'light' } catch (e) { /* storage blocked: dark */ }
  document.documentElement.dataset.theme = theme
})()
