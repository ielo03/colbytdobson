const deviceDark = matchMedia('(prefers-color-scheme: dark)')
let themeChoice
try { themeChoice = localStorage.getItem('portfolio-theme') } catch {}
function applyTheme() {
  const dark = themeChoice ? themeChoice === 'dark' : deviceDark.matches
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0b1029' : '#f8f7f3'
  return dark
}
applyTheme()
