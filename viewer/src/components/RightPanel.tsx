import React from 'react'
import { Paper, Select, Text, Title } from '@mantine/core'

export default function RightPanel({ currentOp }: { currentOp: any | null }) {
  const [lang, setLang] = React.useState('curl')

  const renderSample = () => {
    if (!currentOp) return <Text color="dimmed">Select an operation to see examples.</Text>
    const method = currentOp.method
    const path = currentOp.path
    const base = currentOp.base || ''
    if (lang === 'curl') {
      return (
        <pre style={{ whiteSpace: 'pre-wrap', padding: 8 }}>
{`curl -X ${method} "${base}${path}" -H "Accept: application/json"`}
        </pre>
      )
    }
    if (lang === 'js') {
      return (
        <pre style={{ whiteSpace: 'pre-wrap', padding: 8 }}>
{`fetch('${base}${path}', { method: '${method}' }).then(r => r.json()).then(console.log)`}
        </pre>
      )
    }
    return null
  }

  return (
    <Paper withBorder p="sm" style={{ position: 'sticky', top: 84 }}>
      <Title order={6}>Examples</Title>
      <Select value={lang} onChange={(v) => setLang(v || 'curl')} data={[{value: 'curl', label: 'curl'},{value: 'js', label: 'fetch (JS)'}]} mt="xs" />
      <div style={{ marginTop: 8 }}>{renderSample()}</div>
      <div style={{ marginTop: 12 }}>
        <Text size="sm" color="dimmed">Response and schema tables can appear here.</Text>
      </div>
    </Paper>
  )
}
