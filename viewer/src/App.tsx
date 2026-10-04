import React, { useState, useEffect } from 'react'
import { Container, Title, Button, Text, ScrollArea } from '@mantine/core'
import SpecLoader from './components/SpecLoader'
import TryItRunner from './components/TryItRunner'
import LayoutShell from './components/LayoutShell'
import LeftNav from './components/LeftNav'
import RightPanel from './components/RightPanel'
import OperationCard from './components/OperationCard'

export default function App() {
  const [paths, setPaths] = useState<string[] | null>(null)
  const [spec, setSpec] = useState<any | null>(null)
  const proxyUrl = import.meta.env.VITE_PROXY_URL || null
  const [ops, setOps] = useState<Array<any>>([])
  const [selectedOpKey, setSelectedOpKey] = useState<string | null>(null)

  useEffect(() => {
    if (!spec || !spec.paths) {
      setOps([])
      return
    }
    const out: any[] = []
    Object.entries(spec.paths).forEach(([path, methods]: any) => {
      Object.entries(methods || {}).forEach(([m, op]: any) => {
        const methodUpper = m.toUpperCase()
        if (!['GET','POST','PUT','PATCH','DELETE','HEAD','OPTIONS'].includes(methodUpper)) return
        out.push({ key: `${methodUpper} ${path}`, method: methodUpper, path, summary: op?.summary || op?.operationId || '', description: op?.description || '', parameters: op?.parameters || [], requestBody: op?.requestBody })
      })
    })
    setOps(out)
  }, [spec])

  return (
    <Container size="lg" style={{ padding: 0 }}>
      <SpecLoader onPaths={(p) => setPaths(p)} onSpec={(d) => setSpec(d)} />

      <div style={{ padding: 16 }}>
        <Title order={2} style={{ marginBottom: 12 }}>OpenAPI Viewer — Prototype</Title>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 320px', gap: 16, padding: 16 }}>
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.04)', paddingRight: 12 }}>
          <LeftNav ops={ops} onSelect={(k) => { setSelectedOpKey(k); const el = document.getElementById(k.replace(/\s+/g, '_')); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} />
        </div>

        <main style={{ paddingLeft: 12, paddingRight: 12 }}>
          {ops.length === 0 && <Text color="dimmed">Load a spec to view operations.</Text>}
          {ops.map(op => (
            <OperationCard key={op.key} op={op} base={spec?.servers?.[0]?.url || null} proxyUrl={proxyUrl} />
          ))}
        </main>

        <div>
          <RightPanel currentOp={ops.find(o => o.key === selectedOpKey) || null} />
        </div>
      </div>
    </Container>
  )
}
