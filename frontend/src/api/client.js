import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
})

export async function fetchSessions() {
  const res = await api.get('/sessions')
  return res.data.sessions
}

export async function fetchSession(sessionId) {
  const res = await api.get(`/sessions/${sessionId}`)
  return res.data
}

export async function deleteSession(sessionId) {
  await api.delete(`/sessions/${sessionId}`)
}

export function streamResearch(topic, sessionId, onChunk, onError, onDone) {
  const url = `${BASE_URL}/research`

  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, session_id: sessionId }),
  }).then(async (response) => {
    if (!response.ok) {
      onError('Failed to start research')
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        onDone()
        break
      }

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            onChunk(data)
            if (data.type === 'done') {
              onDone()
              return
            }
          } catch (e) {
            // skip malformed
          }
        }
      }
    }
  }).catch((err) => {
    onError(err.message || 'Network error')
  })
}

export function streamFollowUp(sessionId, question, onChunk, onError, onDone) {
  const url = `${BASE_URL}/followup`

  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, question }),
  }).then(async (response) => {
    if (!response.ok) {
      onError('Follow-up request failed')
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) {
        onDone()
        break
      }

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6))
            onChunk(data)
            if (data.type === 'done') {
              onDone()
              return
            }
          } catch (e) {}
        }
      }
    }
  }).catch((err) => {
    onError(err.message || 'Network error')
  })
}

export function getExportUrl(sessionId) {
  return `${BASE_URL}/export/${sessionId}`
}
