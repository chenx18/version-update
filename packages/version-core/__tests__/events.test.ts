import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { EventEmitter } from '../src/events'
import type { CheckerEventMap } from '../src/types'

describe('EventEmitter Module', () => {
  let emitter: EventEmitter
  
  beforeEach(() => {
    emitter = new EventEmitter()
  })

  afterEach(() => {
    emitter.removeAll()
  })

  it('should register and trigger listeners', () => {
    const handler = vi.fn()
    emitter.on('state-change', handler)

    const payload = { initialized: true, checking: false, hasPendingUpdate: false, latestBuildId: '', latestVersion: '', latestBuildTime: '', remindAt: 0 }
    emitter.emit('state-change', payload)
    
    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler).toHaveBeenCalledWith(payload)
  })

  it('should support multiple listeners for the same event', () => {
    const handler1 = vi.fn()
    const handler2 = vi.fn()
    
    emitter.on('error', handler1)
    emitter.on('error', handler2)
    
    const err = new Error('test')
    emitter.emit('error', err)
    
    expect(handler1).toHaveBeenCalledWith(err)
    expect(handler2).toHaveBeenCalledWith(err)
  })

  it('should unsubscribe listeners correctly', () => {
    const handler = vi.fn()
    const off = emitter.on('state-change', handler)
    
    off()
    
    const payload = { initialized: true, checking: false, hasPendingUpdate: false, latestBuildId: '', latestVersion: '', latestBuildTime: '', remindAt: 0 }
    emitter.emit('state-change', payload)
    
    expect(handler).not.toHaveBeenCalled()
  })

  it('should catch handler errors so emit doesn\'t throw', () => {
    const defaultConsoleError = console.error
    console.error = vi.fn() // Silence console.error in tests

    const badHandler = () => { throw new Error('handler crashed') }
    const goodHandler = vi.fn()

    emitter.on('error', badHandler)
    emitter.on('error', goodHandler)

    emitter.emit('error', new Error('test payload'))

    expect(goodHandler).toHaveBeenCalledTimes(1)
    expect(console.error).toHaveBeenCalled()

    console.error = defaultConsoleError
  })
})
