import { useState, useCallback, useRef } from 'react'
import { streamClaude } from '../utils/api.js'

export function useClaude() {
  const [text, setText] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState(null)
  const abortRef = useRef(false)

  const stream = useCallback(({ type, message, history, onDone } = {}) => {
    setText('')
    setError(null)
    setStreaming(true)
    abortRef.current = false

    streamClaude({
      type,
      message,
      history,
      onChunk: (chunk) => {
        if (!abortRef.current) setText(prev => prev + chunk)
      },
      onDone: () => {
        setStreaming(false)
        onDone?.()
      },
      onError: (err) => {
        setError(typeof err === 'string' ? err : err?.message ?? 'Unknown error')
        setStreaming(false)
      },
    })
  }, [])

  const reset = useCallback(() => {
    abortRef.current = true
    setText('')
    setError(null)
    setStreaming(false)
  }, [])

  return { text, streaming, error, stream, reset, setText }
}
