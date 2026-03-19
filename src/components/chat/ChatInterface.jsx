import { useState, useRef, useEffect } from 'react'
import { streamClaude } from '../../utils/api.js'
import { renderMarkdown } from '../../utils/markdown.js'

const STARTERS = [
  'What should I focus on today?',
  'How are my projects looking?',
  'Help me prioritize my tasks',
  'What blockers should I address first?',
  'Give me a quick status summary',
]

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 12,
    }}>
      <div style={{
        maxWidth: '78%',
        padding: '10px 14px',
        borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
        background: isUser ? 'var(--accent)' : 'var(--bg-elevated)',
        border: isUser ? 'none' : '1px solid var(--border)',
        fontSize: 13,
        lineHeight: 1.6,
        color: isUser ? '#fff' : 'var(--text-secondary)',
      }}>
        {isUser ? (
          msg.content
        ) : (
          <div
            className="prose"
            style={{ fontSize: 13 }}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
          />
        )}
      </div>
    </div>
  )
}

export default function ChatInterface() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingText])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function send(text) {
    const msg = text || input.trim()
    if (!msg || streaming) return
    setInput('')

    const userMsg = { role: 'user', content: msg }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setStreamingText('')
    setStreaming(true)

    let accumulated = ''
    streamClaude({
      type: 'chat',
      message: msg,
      history: messages.map(m => ({ role: m.role, content: m.content })),
      onChunk: (chunk) => {
        accumulated += chunk
        setStreamingText(accumulated)
      },
      onDone: () => {
        setMessages(prev => [...prev, { role: 'assistant', content: accumulated }])
        setStreamingText('')
        setStreaming(false)
      },
      onError: (err) => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Error: ${err}. Check your API key in .env.`
        }])
        setStreamingText('')
        setStreaming(false)
      },
    })
  }

  function clear() {
    setMessages([])
    setStreamingText('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1>Chat</h1>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Claude has full context of your projects, tasks, and logs.
          </p>
        </div>
        {messages.length > 0 && (
          <button className="btn btn-ghost" onClick={clear} style={{ fontSize: 12 }}>
            Clear
          </button>
        )}
      </div>

      {/* Messages area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '4px 0',
        marginBottom: 16,
      }}>
        {messages.length === 0 && !streaming && (
          <div style={{ paddingTop: 24 }}>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16, textAlign: 'center' }}>
              Ask anything. Claude knows your full context.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {STARTERS.map(s => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="btn btn-ghost"
                  style={{ fontSize: 12 }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => <Message key={i} msg={msg} />)}

        {streamingText && (
          <Message msg={{ role: 'assistant', content: streamingText }} />
        )}

        {streaming && !streamingText && (
          <div style={{ display: 'flex', gap: 4, padding: '8px 14px' }}>
            {[0, 1, 2].map(i => (
              <div key={i} className="animate-pulse" style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--text-muted)',
                animationDelay: `${i * 0.2}s`,
              }} />
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        display: 'flex',
        gap: 8,
        padding: '12px 14px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <input
          ref={inputRef}
          className="input"
          placeholder="Ask Claude anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
          style={{ flex: 1, background: 'transparent', border: 'none', padding: 0 }}
          disabled={streaming}
        />
        <button
          className="btn btn-primary"
          onClick={() => send()}
          disabled={streaming || !input.trim()}
          style={{ padding: '7px 16px' }}
        >
          {streaming ? '...' : '↑'}
        </button>
      </div>
    </div>
  )
}
