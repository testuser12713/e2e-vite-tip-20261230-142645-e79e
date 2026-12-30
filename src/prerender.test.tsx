import { act, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import template from '../index.html?raw'
import awaitApp from '../public/await-app.js?raw'
import { saveRememberedInputs } from './calculator/rememberedInputs.ts'
import { prerenderFiles } from './prerender.tsx'
import { ROUTES } from './routes.ts'

const REMEMBERED = { tip: '12,5', people: '4', rounding: 'tenCents' } as const

function prerendered(fileName: string): Document {
  const file = prerenderFiles(template).find((entry) => entry.fileName === fileName)
  if (!file) throw new Error(`${fileName} is not prerendered`)
  return new DOMParser().parseFromString(file.html, 'text/html')
}

function valueOf(page: Document, id: string) {
  return page.querySelector(`input#${id}`)?.getAttribute('value')
}

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
  document.documentElement.removeAttribute('data-awaiting-app')
  window.history.replaceState(null, '', '/')
})

describe('prerenderFiles', () => {
  it('makes one document per route and one for unknown addresses', () => {
    expect(prerenderFiles(template).map(({ fileName }) => fileName)).toEqual([
      'index.html',
      'impressum/index.html',
      'datenschutz/index.html',
      '404.html',
    ])
  })

  it.each([
    ['index.html', 'calculator', 'Trinkgeld-Rechner'],
    ['impressum/index.html', 'imprint', 'Impressum'],
    ['datenschutz/index.html', 'privacy', 'Datenschutzerklärung'],
    ['404.html', 'calculator', 'Trinkgeld-Rechner'],
  ] as const)('gives %s the title, language and content of its route', (file, route, heading) => {
    const page = prerendered(file)

    expect(page.title).toBe(ROUTES[route].title)
    expect(page.documentElement.lang).toBe('de')
    expect([...page.querySelectorAll('h1')].map((h1) => h1.textContent)).toEqual([heading])
    expect(page.querySelectorAll('main, footer')).toHaveLength(2)
    // The Content-Security-Policy forbids both.
    expect(page.querySelector('script:not([src]), style, [style]')).toBeNull()
  })

  it('ignores the address and the remembered entry of the environment', () => {
    window.history.replaceState(null, '', ROUTES.privacy.path)
    saveRememberedInputs(REMEMBERED)

    const page = prerendered('index.html')

    expect(valueOf(page, 'amount')).toBe('')
    expect(valueOf(page, 'tip')).toBe('10')
    expect(valueOf(page, 'people')).toBe('1')
    const checked = page.querySelector('input[type="radio"][checked]')
    expect(checked?.getAttribute('value')).toBe('exact')
  })

  it('refuses a template it cannot fill', () => {
    expect(() => prerenderFiles('<title>x</title><div id="app"></div>')).toThrow(/index\.html/)
  })
})

describe('start of the app on a prerendered document', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  async function start(fileName: string, address: string) {
    window.history.replaceState(null, '', address)
    document.body.innerHTML = prerendered(fileName).body.innerHTML
    const heading = document.querySelector('h1')
    const logged = vi.spyOn(console, 'error')
    await act(() => import('./main.tsx'))
    expect(logged).not.toHaveBeenCalled()
    return { reused: heading?.isConnected }
  }

  it.each([
    ['index.html', '/', 'Trinkgeld-Rechner'],
    ['impressum/index.html', '/impressum/', 'Impressum'],
    ['404.html', '/gibt-es-nicht', 'Trinkgeld-Rechner'],
  ])('takes over %s at %s', async (file, address, heading) => {
    expect(await start(file, address)).toEqual({ reused: true })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(heading)
  })

  it('replaces the calculator by the page of an old address', async () => {
    expect(await start('index.html', '/#/impressum')).toEqual({ reused: false })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Impressum')
    expect(window.location.pathname).toBe('/impressum')
  })

  it('reveals the page once the remembered values are in the fields', async () => {
    saveRememberedInputs(REMEMBERED)
    document.documentElement.setAttribute('data-awaiting-app', '')

    await start('index.html', '/')

    expect(screen.getByRole('textbox', { name: 'Trinkgeld in Prozent' })).toHaveValue('12,5')
    expect(document.documentElement).not.toHaveAttribute('data-awaiting-app')
  })
})

describe('await-app.js', () => {
  function runScript() {
    // jsdom runs no script elements here, so the text is called as a function.
    new Function(awaitApp)()
    return document.documentElement.hasAttribute('data-awaiting-app')
  }

  it('leaves the prerendered page visible on a first visit', () => {
    expect(runScript()).toBe(false)
  })

  it('hides it while remembered values are pending, at the latest until the page has loaded', () => {
    saveRememberedInputs(REMEMBERED)
    expect(runScript()).toBe(true)

    window.dispatchEvent(new Event('load'))
    expect(document.documentElement).not.toHaveAttribute('data-awaiting-app')
  })

  it.each(['/#/impressum', '/impressum#/'])('hides every page at the old address %s', (address) => {
    window.history.replaceState(null, '', address)
    expect(runScript()).toBe(true)

    const rule = document.adoptedStyleSheets.at(-1)?.cssRules[0]
    expect((rule as CSSStyleRule).selectorText).toBe('[data-awaiting-app] #root')
  })

  it('leaves it visible while the storage throws', () => {
    vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(runScript()).toBe(false)
  })
})
