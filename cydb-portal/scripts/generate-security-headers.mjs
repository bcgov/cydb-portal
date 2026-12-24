/**
 * Generates the Nginx security-header template during the production build.
 * The design system and React Aria inject styles at runtime, so their hashes
 * are added to the CSP to allow those styles without allowing arbitrary inline
 * CSS. Nginx substitutes the configured middleware origin at startup.
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// The design-system package injects its CSS on import rather than exporting it.
const styles = []
globalThis.window = { screen: { orientation: {} } }
globalThis.document = {
  readyState: 'loading',
  addEventListener() {},
  head: {
    appendChild(style) {
      styles.push(style)
    },
  },
  createElement() {
    return {
      appendChild(text) {
        this.textContent = text
      },
    }
  },
  createTextNode(text) {
    return text
  },
}

await import('@bcgov/design-system-react-components')

if (styles.length === 0 || styles.some((style) => !style.textContent)) {
  throw new Error('Failed to capture the design-system styles for the CSP.')
}

// React Aria also inserts these styles during interaction and iOS scroll locking.
const reactAriaStyles = [
  `@layer {
  [data-react-aria-pressable] {
    touch-action: pan-x pan-y pinch-zoom;
  }
}`,
  `@layer {
  * {
    overscroll-behavior: contain;
  }
}`,
]

// The design system appends an empty style element before adding its CSS.
const hashes = ['', ...styles.map((style) => style.textContent), ...reactAriaStyles]
  .map((css) => `'sha256-${createHash('sha256').update(css).digest('base64')}'`)
  .join(' ')
const template = await readFile('snippets/security-headers.conf', 'utf8')
if (!template.includes('__STYLE_HASHES__')) {
  throw new Error('The CSP template is missing its style hashes placeholder.')
}
await mkdir('node_modules/.tmp', { recursive: true })
await writeFile(
  'node_modules/.tmp/security-headers.conf.template',
  template.replace('__STYLE_HASHES__', hashes),
)
