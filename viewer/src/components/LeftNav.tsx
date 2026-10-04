import React from 'react'
import { TextInput, ScrollArea, Text, UnstyledButton } from '@mantine/core'

type Op = { key: string; method: string; path: string; summary?: string }

export default function LeftNav({ ops, onSelect }: { ops: Op[]; onSelect: (key: string) => void }) {
  const [filter, setFilter] = React.useState('')
  const visible = ops.filter(o => (o.key + ' ' + (o.summary || '')).toLowerCase().includes(filter.toLowerCase()))

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <TextInput placeholder="Search routes" value={filter} onChange={(e) => setFilter(e.currentTarget.value)} />
      </div>
      <ScrollArea style={{ height: 'calc(100vh - 160px)' }}>
        <div>
          {visible.map(o => (
            <UnstyledButton key={o.key} onClick={() => onSelect(o.key)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 6px', borderRadius: 6 }}>
              <Text size="sm"><strong>{o.method}</strong> <span style={{ color: '#0ea5e9' }}>{o.path}</span></Text>
              <Text size="xs" color="dimmed">{o.summary}</Text>
            </UnstyledButton>
          ))}
        </div>
      </ScrollArea>
      <div style={{ marginTop: 12, color: 'dimgray' }}>
        <Text size="xs">© {new Date().getFullYear()} OpenAPI Viewer</Text>
      </div>
    </div>
  )
}
