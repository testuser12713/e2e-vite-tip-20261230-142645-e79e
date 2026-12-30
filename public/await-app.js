// Classic script in the head, so it runs before the browser paints the prerendered page.
// That page holds the start values and the content of its own path. Where the app is about to
// show something else, the content stays hidden until src/main.tsx has taken over.
;(() => {
  const root = document.documentElement

  function hasRememberedInputs() {
    try {
      // The key of src/calculator/rememberedInputs.ts.
      return localStorage.getItem('trinkgeld-rechner') !== null
    } catch {
      return false
    }
  }

  // Addresses with "#/" are those of earlier versions, which can lead from any page to another.
  const isOldAddress = location.hash.startsWith('#/')
  if (!isOldAddress && !hasRememberedInputs()) return

  // A constructed style sheet, because the Content-Security-Policy forbids <style> elements.
  const sheet = new CSSStyleSheet()
  // Remembered values concern the calculator alone.
  const hidden = isOldAddress ? '#root' : "#root[data-route='calculator']"
  sheet.insertRule(`[data-awaiting-app] ${hidden} { visibility: hidden }`)
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
  root.setAttribute('data-awaiting-app', '')
  // If the app fails to load, the prerendered page is shown after all.
  window.addEventListener('load', () => root.removeAttribute('data-awaiting-app'))
})()
