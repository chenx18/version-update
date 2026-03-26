import type { CheckerEventMap } from './types'

type Handler<T = unknown> = (payload: T) => void

/**
 * Lightweight typed event emitter.
 * No external dependencies.
 */
export class EventEmitter {
  private listeners = new Map<string, Set<Handler>>()

  on<E extends keyof CheckerEventMap>(event: E, handler: Handler<CheckerEventMap[E]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(handler as Handler)
    return () => this.off(event, handler)
  }

  off<E extends keyof CheckerEventMap>(event: E, handler: Handler<CheckerEventMap[E]>): void {
    this.listeners.get(event)?.delete(handler as Handler)
  }

  emit<E extends keyof CheckerEventMap>(event: E, payload: CheckerEventMap[E]): void {
    this.listeners.get(event)?.forEach((handler) => {
      try {
        handler(payload)
      } catch (err) {
        console.error(`[cxkit] Error in "${event}" handler:`, err)
      }
    })
  }

  removeAll(): void {
    this.listeners.clear()
  }
}
