import React from 'react'
import { useVersionUpdate } from './hooks'

export interface VersionUpdateBannerProps {
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  className?: string
  style?: React.CSSProperties
}

/**
 * A simple, plug-and-play notification banner for React apps.
 * Render this at the root layout of your app.
 */
export function VersionUpdateBanner({
  title = '发现新版本',
  message = '系统已有新版本发布，建议立即刷新以获取最新体验。',
  confirmText = '立即更新',
  cancelText = '稍后提醒',
  className,
  style
}: VersionUpdateBannerProps) {
  const { hasPendingUpdate, confirm, defer, latestVersion } = useVersionUpdate()

  if (!hasPendingUpdate) {
    return null
  }

  const defaultStyles: React.CSSProperties = {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    padding: '20px',
    width: '320px',
    zIndex: 9999,
    border: '1px solid #eee',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  }

  return (
    <div style={{ ...defaultStyles, ...style }} className={className}>
      <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#111827' }}>
        {title} {latestVersion && <span style={{ color: '#f97316', fontSize: '14px' }}>v{latestVersion}</span>}
      </h3>
      <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#4b5563', lineHeight: 1.5 }}>
        {message}
      </p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
        <button
          onClick={() => defer()}
          style={{
            padding: '8px 16px',
            background: '#f3f4f6',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            color: '#4b5563'
          }}
        >
          {cancelText}
        </button>
        <button
          onClick={confirm}
          style={{
            padding: '8px 16px',
            background: '#2563eb',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            color: '#fff',
            fontWeight: 500
          }}
        >
          {confirmText}
        </button>
      </div>
    </div>
  )
}
