import React, { PropsWithChildren } from 'react'
import { Header, Box } from '@mantine/core'

export default function LayoutShell({ children }: PropsWithChildren) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 320px', gap: 16, alignItems: 'start' }}>
      <Header height={60} style={{ gridColumn: '1 / 4', display: 'flex', alignItems: 'center', padding: '0 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, background: '#0ea5e9', borderRadius: 6 }} />
          <div style={{ fontWeight: 700 }}>OpenAPI Viewer</div>
        </div>
      </Header>

      <Box component="nav" style={{ padding: 12, height: 'calc(100vh - 84px)', overflow: 'auto', borderRight: '1px solid rgba(255,255,255,0.04)' }}>
        {/** left nav will be injected by parent */}
      </Box>

      <main style={{ padding: 12, maxHeight: 'calc(100vh - 84px)', overflow: 'auto' }}>{children}</main>

      <aside style={{ padding: 12, position: 'relative', maxHeight: 'calc(100vh - 84px)', overflow: 'auto' }}>{/* right pane injected by parent */}</aside>
    </div>
  )
}
