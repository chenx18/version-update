import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createVersionManifestPlugin, versionManifest } from '../src/index'

describe('Vite Plugin - versionManifest', () => {
  it('versionManifest returns define and plugin', () => {
    const result = versionManifest('1.2.3')
    
    expect(result.define).toHaveProperty('__APP_VERSION__')
    expect(result.define['__APP_VERSION__']).toBe('"1.2.3"')
    expect(result.plugin.name).toBe('cxkit-version-manifest')
  })

  it('plugin transformIndexHtml injects globals by default', () => {
    const result = versionManifest('1.2.3')
    const htmlObj = (result.plugin as any).transformIndexHtml('<html></html>')
    
    expect(htmlObj.html).toBe('<html></html>')
    expect(htmlObj.tags[0].tag).toBe('script')
    expect(htmlObj.tags[0].injectTo).toBe('head-prepend')
    expect(htmlObj.tags[0].children).toContain('__APP_VERSION__":"1.2.3"')
  })

  it('plugin transformIndexHtml respects disable option', () => {
    const result = versionManifest('1.2.3', { injectRuntimeGlobals: false })
    const htmlObj = (result.plugin as any).transformIndexHtml('<html></html>')
    
    // When disabled, plugin just escapes and returns original HTML without tags wrapper
    expect(htmlObj).toBe('<html></html>')
  })
})
