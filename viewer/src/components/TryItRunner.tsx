import React, { useEffect, useState } from 'react'
import { Button, Group, Select, Textarea, TextInput, Paper, Title, Code, Text, Stack, SegmentedControl, ActionIcon, Menu } from '@mantine/core'

type Props = {
  spec?: any | null
  defaultBase?: string | null
  proxyUrl?: string | null
  initialMethod?: string | null
  initialPath?: string | null
  initialParamsValues?: Record<string,string> | null
  initialBody?: string | null
  initialHeaders?: string | null
  initialAuth?: { type: string; payload?: any } | null
}

type HistoryEntry = {
  id: string
  method: string
  target: string
  headersText: string
  bodyText: string
  auth: { type: string; payload?: any } | null
  ts: number
}

const HISTORY_KEY = 'openapi_tryit_history_v1'

export default function TryItRunner({ spec, defaultBase, proxyUrl, initialMethod, initialPath, initialParamsValues, initialBody, initialHeaders, initialAuth }: Props) {
  const [specOps, setSpecOps] = useState<Array<any>>([])
  const [selectedOpKey, setSelectedOpKey] = useState<string | null>(null)
  const [paramsValues, setParamsValues] = useState<Record<string, string>>({})
  const [bodyFields, setBodyFields] = useState<Record<string,string> | null>(null)

  // derive operations from spec
  useEffect(() => {
    const s = spec
    if (!s || !s.paths) {
      setSpecOps([])
      return
    }
    const ops: any[] = []
    Object.entries(s.paths).forEach(([path, methods]: any) => {
      Object.entries(methods || {}).forEach(([m, op]: any) => {
        // skip non-method keys
        const methodUpper = m.toUpperCase()
        if (!['GET','POST','PUT','PATCH','DELETE','HEAD','OPTIONS'].includes(methodUpper)) return
        ops.push({ key: `${methodUpper} ${path}`, method: methodUpper, path, summary: op?.summary || op?.operationId || '', parameters: (op?.parameters || []), requestBody: op?.requestBody })
      })
    })
    setSpecOps(ops)
  }, [spec])
  const [method, setMethod] = useState('GET')
  const [pathOrUrl, setPathOrUrl] = useState('')
  const [headersText, setHeadersText] = useState('')
  const [bodyText, setBodyText] = useState('')
  const [response, setResponse] = useState<{ status: number; headers: string; body: string } | null>(null)
  const [busy, setBusy] = useState(false)

  // auth
  const [authType, setAuthType] = useState<'none' | 'apiKey' | 'bearer' | 'basic'>('none')
  const [apiKeyHeaderName, setApiKeyHeaderName] = useState('x-api-key')
  const [apiKeyValue, setApiKeyValue] = useState('')
  const [bearerToken, setBearerToken] = useState('')
  const [basicUser, setBasicUser] = useState('')
  const [basicPass, setBasicPass] = useState('')

  // history
  const [history, setHistory] = useState<HistoryEntry[]>([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY)
      if (raw) setHistory(JSON.parse(raw))
    } catch (e) {}
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)))
    } catch (e) {}
  }, [history])

  const buildTarget = () => {
    // If an operation is selected, build from that path using paramsValues
    const op = specOps.find(o => o.key === selectedOpKey)
    if (op) {
      let base = defaultBase || ''
      let p = op.path
      // replace path params
      (op.parameters || []).filter((pr: any) => pr.in === 'path').forEach((pr: any) => {
        const val = paramsValues[`path:${pr.name}`] || ''
        p = p.replace(new RegExp(`{${pr.name}}`, 'g'), encodeURIComponent(val))
      })
      // build query string
      const queryParams = new URLSearchParams()
      (op.parameters || []).filter((pr: any) => pr.in === 'query').forEach((pr: any) => {
        const v = paramsValues[`query:${pr.name}`]
        if (v !== undefined && v !== '') queryParams.append(pr.name, v)
      })
      const urlNoQuery = (base ? base.replace(/\/$/, '') + p : p)
      const qs = queryParams.toString()
      return qs ? `${urlNoQuery}${urlNoQuery.includes('?') ? '&' : '?'}${qs}` : urlNoQuery
    }

    if (!pathOrUrl) return ''
    try {
      const u = new URL(pathOrUrl)
      return u.toString()
    } catch (e) {
      if (defaultBase) return (defaultBase.replace(/\/$/, '') + '/' + pathOrUrl.replace(/^\//, ''))
      return pathOrUrl
    }
  }

  // initialize from initial props (run once)
  useEffect(() => {
    if (initialMethod) setMethod(initialMethod)
    if (initialPath) setPathOrUrl(initialPath)
    if (initialParamsValues) setParamsValues(initialParamsValues)
    if (initialBody) setBodyText(initialBody)
    if (initialHeaders) setHeadersText(initialHeaders)
    if (initialAuth) {
      const ia = initialAuth
      setAuthType(ia.type || 'none')
      if (ia.type === 'apiKey') { setApiKeyHeaderName(ia.payload?.name || 'x-api-key'); setApiKeyValue(ia.payload?.value || '') }
      if (ia.type === 'bearer') setBearerToken(ia.payload?.token || '')
      if (ia.type === 'basic') { setBasicUser(ia.payload?.user || ''); setBasicPass(ia.payload?.pass || '') }
    }
  }, [])

  const mergeAuthIntoHeaders = (hdrs: Record<string, string>) => {
    const out = Object.assign({}, hdrs)
    if (authType === 'apiKey' && apiKeyValue) {
      out[apiKeyHeaderName] = apiKeyValue
    } else if (authType === 'bearer' && bearerToken) {
      out['Authorization'] = `Bearer ${bearerToken}`
    } else if (authType === 'basic' && (basicUser || basicPass)) {
      const token = btoa(`${basicUser}:${basicPass}`)
      out['Authorization'] = `Basic ${token}`
    }
    return out
  }

  // Build headers from parameter-type 'header' too
  const buildHeadersFromParams = (hdrs: Record<string,string>) => {
    const out = Object.assign({}, hdrs)
    const op = specOps.find(o => o.key === selectedOpKey)
    if (op) {
      (op.parameters || []).filter((pr: any) => pr.in === 'header').forEach((pr: any) => {
        const val = paramsValues[`header:${pr.name}`]
        if (val !== undefined) out[pr.name] = val
      })
    }
    return out
  }

  const parseHeaders = (txt: string) => {
    try {
      if (!txt) return {}
      return JSON.parse(txt)
    } catch (e) {
      return {}
    }
  }

  const saveToHistory = (entry: Omit<HistoryEntry, 'id' | 'ts'>) => {
    const e: HistoryEntry = { id: String(Date.now()) + '-' + Math.random().toString(36).slice(2), ts: Date.now(), ...entry }
    setHistory(prev => [e, ...prev].slice(0, 50))
  }

  const loadFromHistory = (e: HistoryEntry) => {
    setMethod(e.method)
    setPathOrUrl(e.target)
    setHeadersText(e.headersText)
    setBodyText(e.bodyText)
    if (e.auth) {
      setAuthType(e.auth.type as any)
      if (e.auth.type === 'apiKey') {
        setApiKeyHeaderName(e.auth.payload?.name || 'x-api-key')
        setApiKeyValue(e.auth.payload?.value || '')
      } else if (e.auth.type === 'bearer') {
        setBearerToken(e.auth.payload?.token || '')
      } else if (e.auth.type === 'basic') {
        setBasicUser(e.auth.payload?.user || '')
        setBasicPass(e.auth.payload?.pass || '')
      }
    } else setAuthType('none')
  }

  const doRequest = async () => {
    const target = buildTarget()
    if (!target) {
      setResponse({ status: 0, headers: '', body: 'No target specified' })
      return
    }
    setBusy(true)
    setResponse(null)
    const parsed = parseHeaders(headersText)
    const headersFromParams = buildHeadersFromParams(parsed)
    const headers = mergeAuthIntoHeaders(headersFromParams)

    // persist to history (without large bodies)
    try {
      saveToHistory({ method, target, headersText, bodyText: bodyText ? (bodyText.length > 2000 ? bodyText.slice(0, 2000) + '...[truncated]' : bodyText) : '', auth: authType === 'none' ? null : { type: authType, payload: authType === 'apiKey' ? { name: apiKeyHeaderName, value: apiKeyValue } : authType === 'bearer' ? { token: bearerToken } : { user: basicUser, pass: basicPass } } })
    } catch (e) {}

    try {
      let start = Date.now()
      // if bodyFields exist and bodyText is empty, prefer serialized bodyFields
      const bodyToSend = (bodyFields && (!bodyText || bodyText.trim() === '')) ? JSON.stringify(bodyFields) : bodyText || undefined
      if (proxyUrl) {
        const proxyResp = await fetch(proxyUrl, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ url: target, method, headers, body: bodyToSend })
        })
        const text = await proxyResp.text()
        const duration = Date.now() - start
        setResponse({ status: proxyResp.status, headers: `proxied (duration ${duration}ms)`, body: text })
      } else {
        const resp = await fetch(target, {
          method,
          headers,
          body: ['GET', 'HEAD'].includes(method.toUpperCase()) ? undefined : bodyToSend
        })
        const text = await resp.text()
        const hdrs: any = {}
        resp.headers.forEach((v, k) => (hdrs[k] = v))
        const duration = Date.now() - start
        setResponse({ status: resp.status, headers: JSON.stringify(hdrs, null, 2) + `\n(duration ${duration}ms)`, body: text })
      }
    } catch (err: any) {
      setResponse({ status: 0, headers: '', body: String(err?.message || err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Paper shadow="sm" p="md">
      <Stack spacing="xs">
        <Title order={5}>Try It</Title>

        <Group grow style={{ marginTop: 8 }}>
          <Select
            data={specOps.map(o => ({ value: o.key, label: `${o.method} ${o.path} ${o.summary ? ' — ' + o.summary : ''}` }))}
            placeholder="Choose operation"
            value={selectedOpKey}
            onChange={(v) => {
              setSelectedOpKey(v)
              const op = specOps.find(o => o.key === v)
              if (op) {
                setMethod(op.method)
                setPathOrUrl(op.path)
                // initialize params values
                const initial: Record<string,string> = {}
                (op.parameters || []).forEach((p: any) => {
                  const key = `${p.in}:${p.name}`
                  initial[key] = p.example ?? p.schema?.default ?? ''
                })
                setParamsValues(initial)
                // initialize body fields from JSON schema (shallow)
                const rb = op.requestBody
                if (rb && rb.content && rb.content['application/json'] && rb.content['application/json'].schema && rb.content['application/json'].schema.properties) {
                  const props = rb.content['application/json'].schema.properties
                  const bf: Record<string,string> = {}
                  Object.entries(props).forEach(([k, v]: any) => {
                    bf[k] = (v && (v.example || v.default)) ? String(v.example || v.default) : ''
                  })
                  setBodyFields(bf)
                } else {
                  setBodyFields(null)
                }
                // try to prefill body if example exists
                if (rb && rb.content && rb.content['application/json']) {
                  const ex = rb.content['application/json'].example || rb.content['application/json'].examples?.[Object.keys(rb.content['application/json'].examples || {})[0]]?.value
                  if (ex) setBodyText(typeof ex === 'string' ? ex : JSON.stringify(ex, null, 2))
                }
              }
            }}
            style={{ minWidth: 240 }}
          />
          <TextInput placeholder={defaultBase ? `${defaultBase}/pets` : 'https://api.example.com/path'} value={pathOrUrl} onChange={(e) => setPathOrUrl(e.currentTarget.value)} />
          <Button onClick={doRequest} loading={busy}>Send</Button>
        </Group>

        <Group grow>
          <div style={{ flex: 1 }}>
            {/* Parameters generated from selected operation */}
            {selectedOpKey && (
              <div>
                <Text weight={500}>Parameters</Text>
                <div style={{ marginTop: 8 }}>
                  {specOps.find(o => o.key === selectedOpKey)?.parameters?.map((p: any) => (
                    <div key={`${p.in}:${p.name}`} style={{ marginBottom: 8 }}>
                      <Text size="xs" color="dimmed">{p.name} — {p.in}{p.required ? ' (required)' : ''}</Text>
                      <TextInput value={paramsValues[`${p.in}:${p.name}`] || ''} onChange={(e) => setParamsValues(prev => ({ ...prev, [`${p.in}:${p.name}`]: e.currentTarget.value }))} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Textarea mt="sm" label="Headers (JSON)" minRows={3} value={headersText} onChange={(e) => setHeadersText(e.currentTarget.value)} />
            {bodyFields ? (
              <div style={{ marginTop: 8 }}>
                <Text weight={500}>Request body (generated)</Text>
                {Object.keys(bodyFields).map(key => (
                  <div key={key} style={{ marginTop: 6 }}>
                    <Text size="xs" color="dimmed">{key}</Text>
                    <TextInput value={bodyFields[key] || ''} onChange={(e) => setBodyFields(prev => ({ ...(prev || {}), [key]: e.currentTarget.value }))} />
                  </div>
                ))}
                <Button size="xs" style={{ marginTop: 8 }} onClick={() => setBodyText(JSON.stringify(bodyFields, null, 2))}>Serialize to JSON</Button>
              </div>
            ) : (
              <Textarea mt="sm" label="Body" minRows={6} value={bodyText} onChange={(e) => setBodyText(e.currentTarget.value)} />
            )}
          </div>

          <div style={{ width: 320 }}>
            <Text weight={500}>Auth</Text>
            <SegmentedControl
              value={authType}
              onChange={(v: any) => setAuthType(v)}
              data={[ { label: 'None', value: 'none' }, { label: 'API Key', value: 'apiKey' }, { label: 'Bearer', value: 'bearer' }, { label: 'Basic', value: 'basic' } ]}
              mt="xs"
            />

            {authType === 'apiKey' && (
              <div style={{ marginTop: 8 }}>
                <TextInput label="Header name" value={apiKeyHeaderName} onChange={(e) => setApiKeyHeaderName(e.currentTarget.value)} />
                <TextInput label="API key" mt="xs" value={apiKeyValue} onChange={(e) => setApiKeyValue(e.currentTarget.value)} />
              </div>
            )}

            {authType === 'bearer' && (
              <div style={{ marginTop: 8 }}>
                <TextInput label="Bearer token" value={bearerToken} onChange={(e) => setBearerToken(e.currentTarget.value)} />
              </div>
            )}

            {authType === 'basic' && (
              <div style={{ marginTop: 8 }}>
                <TextInput label="Username" value={basicUser} onChange={(e) => setBasicUser(e.currentTarget.value)} />
                <TextInput label="Password" mt="xs" value={basicPass} onChange={(e) => setBasicPass(e.currentTarget.value)} />
              </div>
            )}

            <div style={{ marginTop: 12 }}>
              <Text weight={500}>History</Text>
              <div style={{ maxHeight: 220, overflow: 'auto', marginTop: 8 }}>
                {history.length === 0 && <Text color="dimmed">No history yet.</Text>}
                {history.map(h => (
                  <Paper key={h.id} withBorder p="xs" style={{ marginBottom: 6 }}>
                    <Group position="apart">
                      <div>
                        <Text size="sm"><strong>{h.method}</strong> <code style={{ color: '#0ea5e9' }}>{h.target}</code></Text>
                        <Text size="xs" color="dimmed">{new Date(h.ts).toLocaleString()}</Text>
                      </div>
                      <Group>
                        <Button size="xs" onClick={() => loadFromHistory(h)}>Load</Button>
                        <Menu>
                          <Menu.Target>
                            <ActionIcon>
                              •••
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item color="red" onClick={() => setHistory(prev => prev.filter(x => x.id !== h.id))}>Delete</Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      </Group>
                    </Group>
                  </Paper>
                ))}
              </div>
            </div>
          </div>
        </Group>

        <div>
          <Text weight={500}>Response</Text>
          {response ? (
            <div>
              <div style={{ marginTop: 8 }}><Code>HTTP {response.status}</Code></div>
              <pre style={{ whiteSpace: 'pre-wrap', background: '#0f1720', color: '#d1d5db', padding: 8, borderRadius: 4, marginTop: 8 }}>{response.headers}</pre>
              <pre style={{ whiteSpace: 'pre-wrap', background: '#020617', color: '#e6edf3', padding: 8, borderRadius: 4, marginTop: 8 }}>{response.body}</pre>
            </div>
          ) : (
            <Text color="dimmed">No response yet.</Text>
          )}
        </div>
      </Stack>
    </Paper>
  )
}
