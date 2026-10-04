import React from 'react'
import { Button, Group, FileInput, Text } from '@mantine/core'
import YAML from 'js-yaml'

type Props = {
  onPaths?: (paths: string[] | null) => void
  onSpec?: (doc: any | null) => void
}

export default function SpecLoader({ onPaths, onSpec }: Props) {
  const handleFile = async (file: File | null) => {
    if (!file) return
    const text = await file.text()
    try {
      let doc: any
      if (file.name.endsWith('.json')) {
        doc = JSON.parse(text)
      } else {
        doc = YAML.load(text)
      }
      const paths = doc?.paths ? Object.keys(doc.paths) : null
      onPaths?.(paths)
      onSpec?.(doc)
    } catch (e) {
      console.error('Failed to parse spec', e)
      onPaths?.(null)
      onSpec?.(null)
    }
  }

  return (
    <Group>
      <FileInput
        placeholder="Choose OpenAPI YAML/JSON"
        onChange={(f) => handleFile(f)}
        accept=".yaml,.yml,.json"
      />
      <Text color="dimmed" size="sm">Or drag & drop file into the input</Text>
    </Group>
  )
}
