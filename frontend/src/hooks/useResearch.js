import { useState, useCallback, useRef } from 'react'
import { streamResearch, streamFollowUp } from '../api/client'
import { v4 as uuidv4 } from 'uuid'

// Simple uuid fallback
function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function useResearch() {
  const [sessionId, setSessionId] = useState(null)
  const [stage, setStage] = useState(null)
  const [status, setStatus] = useState('')
  const [subtasks, setSubtasks] = useState([])
  const [sources, setSources] = useState([])
  const [report, setReport] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [metadata, setMetadata] = useState(null)

  const startResearch = useCallback((topic, existingSessionId = null) => {
    const sid = existingSessionId || generateId()
    setSessionId(sid)
    setStage('planning')
    setStatus('Starting research...')
    setSubtasks([])
    setSources([])
    setReport(null)
    setError(null)
    setIsLoading(true)

    streamResearch(
      topic,
      sid,
      (chunk) => {
        setStage(chunk.stage || stage)
        if (chunk.type === 'status') {
          setStatus(chunk.content)
        } else if (chunk.type === 'plan') {
          setSubtasks(chunk.subtasks || [])
          setStatus(chunk.content)
        } else if (chunk.type === 'sources') {
          setSources(chunk.sources || [])
          setStatus(chunk.content)
        } else if (chunk.type === 'report') {
          setReport(chunk.content)
          setSources(chunk.sources || [])
          setMetadata(chunk.metadata)
          setStage('complete')
        } else if (chunk.type === 'error') {
          setError(chunk.content)
          setIsLoading(false)
        }
      },
      (err) => {
        setError(err)
        setIsLoading(false)
      },
      () => {
        setIsLoading(false)
        setStage('complete')
      }
    )

    return sid
  }, [])

  const sendFollowUp = useCallback((question) => {
    if (!sessionId) return
    setStage('researching')
    setStatus('Processing follow-up...')
    setIsLoading(true)

    streamFollowUp(
      sessionId,
      question,
      (chunk) => {
        setStage(chunk.stage || stage)
        if (chunk.type === 'status') {
          setStatus(chunk.content)
        } else if (chunk.type === 'sources') {
          setSources(prev => {
            const existing = new Set(prev.map(s => s.url))
            const newSources = (chunk.sources || []).filter(s => !existing.has(s.url))
            return [...prev, ...newSources]
          })
        } else if (chunk.type === 'report') {
          setReport(chunk.content)
          setMetadata(chunk.metadata)
          setStage('complete')
        } else if (chunk.type === 'error') {
          setError(chunk.content)
          setIsLoading(false)
        }
      },
      (err) => {
        setError(err)
        setIsLoading(false)
      },
      () => {
        setIsLoading(false)
        setStage('complete')
      }
    )
  }, [sessionId])

  const reset = useCallback(() => {
    setSessionId(null)
    setStage(null)
    setStatus('')
    setSubtasks([])
    setSources([])
    setReport(null)
    setError(null)
    setIsLoading(false)
    setMetadata(null)
  }, [])

  return {
    sessionId,
    stage,
    status,
    subtasks,
    sources,
    report,
    error,
    isLoading,
    metadata,
    startResearch,
    sendFollowUp,
    reset,
    setSessionId,
    setReport,
    setSources,
    setStage,
  }
}
