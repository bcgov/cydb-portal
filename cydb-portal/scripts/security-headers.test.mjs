// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it, vi } from 'vitest'

function styleHash(css) {
  return `'sha256-${createHash('sha256').update(css).digest('base64')}'`
}

describe('generated security headers', () => {
  let headers

  beforeAll(() => {
    execFileSync(process.execPath, ['scripts/generate-security-headers.mjs'])
    headers = readFileSync(
      'node_modules/.tmp/security-headers.conf.template',
      'utf8',
    )
  })

  it('allows the injected design-system styles', async () => {
    const styles = []
    vi.stubGlobal('window', { screen: { orientation: {} } })
    vi.stubGlobal('document', {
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
          textContent: '',
        }
      },
      createTextNode(text) {
        return text
      },
    })

    try {
      await import('@bcgov/design-system-react-components')
      expect(styles.length).toBeGreaterThan(0)
      for (const style of styles) {
        expect(style.textContent).toBeTruthy()
        expect(headers).toContain(styleHash(style.textContent ?? ''))
      }
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('allows React Aria styles without allowing arbitrary inline styles', () => {
    const componentSource = readFileSync(
      'node_modules/@bcgov/design-system-react-components/dist/esm/index.js',
      'utf8',
    )
    expect(componentSource).toContain("'data-react-aria-pressable'")
    expect(componentSource).toContain(
      `touch-action: pan-x pan-y pinch-zoom;
  }
}`,
    )
    expect(componentSource).toContain(`@layer {
  * {
    overscroll-behavior: contain;
  }
}`)
    expect(headers).toContain(styleHash(''))
    expect(headers).toContain(
      styleHash(`@layer {
  [data-react-aria-pressable] {
    touch-action: pan-x pan-y pinch-zoom;
  }
}`),
    )
    expect(headers).toContain(
      styleHash(`@layer {
  * {
    overscroll-behavior: contain;
  }
}`),
    )
    expect(headers).not.toContain(styleHash('body { display: none; }'))
    expect(headers).not.toContain("'unsafe-inline'")
    expect(headers).not.toContain('__STYLE_HASHES__')
  })

  it('allows connections to the configured middleware origin', () => {
    expect(headers).toContain("connect-src 'self' ${SOCIAL_MIDDLEWARE_ORIGIN}")
  })
})
