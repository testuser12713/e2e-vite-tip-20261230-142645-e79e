// Classic script in the head, so it runs before the browser paints the prerendered page.
// That page holds the start values and the content of its own path. Where the app is about to
// show something else, the calculator stays hidden until src/main.tsx has taken over.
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

  // Addresses with "#/" are those of earlier versions, which lead to another page.
  if (!hasRememberedInputs() && !location.hash.startsWith('#/')) return

  // A constructed style sheet, because the Content-Security-Policy forbids <style> elements.
  const sheet = new CSSStyleSheet()
  sheet.insertRule(
    "[data-awaiting-app] #root[data-route='calculator'] { visibility: hidden }",
  )
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
  root.setAttribute('data-awaiting-app', '')
  // If the app fails to load, the prerendered page is shown after all.
  window.addEventListener('load', () => root.removeAttribute('data-awaiting-app'))
})()
