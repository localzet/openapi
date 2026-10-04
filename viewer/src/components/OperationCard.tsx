import React from 'react'
import { Paper, Title, Text, Badge, Button, Group } from '@mantine/core'
import TryItRunner from './TryItRunner'

export default function OperationCard({ op, base, proxyUrl }: { op: any, base?: string | null, proxyUrl?: string | null }) {
  return (
    <Paper withBorder p="md" style={{ marginBottom: 12 }} id={op.key.replace(/\s+/g, '_')}>
      <Group position="apart">
        <div>
          <Title order={5}>{op.summary || op.key}</Title>
          <Text color="dimmed">{op.method} <code>{op.path}</code></Text>
        </div>
        <Badge color="blue">{op.method}</Badge>
      </Group>

      <div style={{ marginTop: 8 }}>
        <Text size="sm">{op.description || ''}</Text>
      </div>

      <div style={{ marginTop: 12 }}>
        <Button size="sm" onClick={() => { const el = document.getElementById(op.key.replace(/\s+/g, '_')); if(el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>Anchor</Button>
      </div>

      <div style={{ marginTop: 12 }}>
        <TryItRunner defaultBase={base} proxyUrl={proxyUrl} initialMethod={op.method} initialPath={op.path} initialParamsValues={(op.parameters || []).reduce((acc:any,p:any)=>{acc[p.in+':'+p.name]='';return acc;},{})} initialBody={''} />
      </div>
    </Paper>
  )
}
