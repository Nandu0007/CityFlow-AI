import { useState, useEffect, useRef } from 'react'
import { X, Send, Bot, Minimize2, Maximize2, ChevronDown } from 'lucide-react'

const QUICK_PROMPTS = [
  'Show congested zones',
  'Optimize downtown signals',
  'Active incidents summary',
  'Predict peak hour traffic',
  'Reroute Harbor Blvd',
  'Emergency vehicle status',
]

const AI_RESPONSES = {
  'show congested': '🔴 Currently **4 congested zones**: Harbor Blvd (88%), Airport Rd E (75%), Industrial Ring (76%), Broadway-Park Row (60%). AI is rerouting 1,240 vehicles via alternate routes.',
  'optimize downtown': '⚡ Optimizing 4 downtown intersections... Done! Cycle times adjusted:\n• INT-001: 53s → 45s\n• INT-002: 86s → 72s\n• Estimated delay reduction: **23%**',
  'active incidents': '🚨 **4 active incidents:**\n• INC-2401: Road Accident — Main St (High)\n• INC-2404: Flooding — Riverside Dr S (High)\n• INC-2406: Emergency — Broadway (High)\n• INC-2402: Road Work — Harbor Blvd (Medium)',
  'predict peak': '🔮 AI Prediction for today:\n• **Peak at 17:30** — expected 5,100 vehicles/hr\n• Confidence: 91%\n• Recommend: Pre-configure Airport Rd corridor at 17:00',
  'reroute harbor': '🗺 Rerouting Harbor Blvd traffic...\n• 680 vehicles redirected via Northern Ring Rd\n• 3 signals pre-configured on alternate route\n• Estimated clearance: **18 minutes**',
  'emergency vehicle': '🚑 **2 active emergency vehicles:**\n• AMB-01: Ambulance — ETA 4 min (corridor cleared)\n• FIRE-02: Fire Truck — ETA 7 min (corridor queued)\n• 4 intersections pre-empted',
  default: '🤖 I can help with:\n• Signal optimization\n• Incident management\n• Route planning\n• Traffic predictions\n• Emergency coordination\n\nTry asking: *"Show congested zones"* or *"Predict peak hour"*',
}

function getResponse(msg) {
  const lower = msg.toLowerCase()
  for (const [key, val] of Object.entries(AI_RESPONSES)) {
    if (key !== 'default' && lower.includes(key)) return val
  }
  if (lower.includes('hello') || lower.includes('hi')) return '👋 Hello! I\'m the CityFlow AI Assistant. I monitor all 12 intersections, 6 traffic zones, and can optimize signal timings in real time. How can I help?'
  if (lower.includes('sensor')) return '📡 **Sensor Status:**\n• 11/12 nodes online\n• Sensor Node 7 (Harbor West): 340ms lag\n• Last full sync: 2 seconds ago\n• Video analytics: Active on 12 cameras'
  if (lower.includes('carbon') || lower.includes('emission')) return '🌿 **Today\'s Emissions Impact:**\n• Idle reduction from AI signals: **-18.4 tons CO₂**\n• Optimal routing savings: **-6.2 tons CO₂**\n• Total reduction vs baseline: **-24.6 tons CO₂ today**'
  return AI_RESPONSES.default
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: 4, padding: '6px 0', alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-cyan)',
          animation: 'pulse 1.4s infinite', animationDelay: `${i * 0.2}s`
        }} />
      ))}
    </div>
  )
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { role: 'ai', text: '👋 CityFlow AI Assistant ready. I have real-time access to all traffic sensors, signals, and incident data. Ask me anything!' }
  ])
  const [typing, setTyping] = useState(false)
  const [unread, setUnread] = useState(0)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  // Periodic AI nudges
  useEffect(() => {
    const t = setTimeout(() => {
      if (!open) {
        setUnread(u => u + 1)
      }
    }, 12000)
    return () => clearTimeout(t)
  }, [open])

  const send = (text) => {
    const msg = text || input.trim()
    if (!msg) return
    setInput('')
    setUnread(0)
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages(prev => [...prev, { role: 'ai', text: getResponse(msg) }])
    }, 800 + Math.random() * 600)
  }

  return (
    <>
      {/* Floating Toggle Button */}
      {!open && (
        <button
          onClick={() => { setOpen(true); setUnread(0) }}
          style={{
            position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, #00c8ff, #0070f3)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 24px rgba(0,200,255,0.5)',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 6px 32px rgba(0,200,255,0.7)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,200,255,0.5)' }}
        >
          <Bot size={24} color="#fff" />
          {unread > 0 && (
            <div style={{
              position: 'absolute', top: 0, right: 0, width: 18, height: 18,
              background: 'var(--accent-red)', borderRadius: '50%',
              fontSize: 10, fontWeight: 800, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--bg-primary)'
            }}>{unread}</div>
          )}
        </button>
      )}

      {/* Chat Panel */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
          width: 380, height: minimized ? 60 : 520,
          background: 'rgba(8,15,30,0.97)',
          border: '1px solid rgba(0,200,255,0.25)',
          borderRadius: 16, overflow: 'hidden',
          boxShadow: '0 16px 60px rgba(0,0,0,0.6), 0 0 40px rgba(0,200,255,0.15)',
          display: 'flex', flexDirection: 'column',
          transition: 'height 0.3s ease',
          backdropFilter: 'blur(20px)',
        }}>
          {/* Header */}
          <div style={{
            padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10,
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            background: 'linear-gradient(90deg, rgba(0,200,255,0.08), rgba(0,112,243,0.08))',
            flexShrink: 0, cursor: 'default'
          }}>
            <div style={{
              width: 34, height: 34, background: 'linear-gradient(135deg,#00c8ff,#0070f3)',
              borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Bot size={18} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>CityFlow AI Assistant</div>
              <div style={{ fontSize: 10, color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span className="status-dot green" style={{ width: 5, height: 5 }} /> Live · All systems monitored
              </div>
            </div>
            <button onClick={() => setMinimized(x => !x)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
              {minimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
            </button>
            <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
              <X size={16} />
            </button>
          </div>

          {!minimized && (
            <>
              {/* Quick prompts */}
              <div style={{
                padding: '8px 12px', display: 'flex', gap: 6, flexWrap: 'wrap',
                borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0
              }}>
                {QUICK_PROMPTS.map(q => (
                  <button key={q} onClick={() => send(q)} style={{
                    fontSize: 10, padding: '3px 9px', borderRadius: 12, cursor: 'pointer',
                    background: 'rgba(0,200,255,0.08)', border: '1px solid rgba(0,200,255,0.2)',
                    color: 'var(--accent-cyan)', fontWeight: 600, transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,200,255,0.18)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,200,255,0.08)'}
                  >{q}</button>
                ))}
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.map((msg, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '82%', padding: '8px 12px', borderRadius: 12,
                      fontSize: 12, lineHeight: 1.6,
                      background: msg.role === 'user' ? 'linear-gradient(135deg,#00c8ff22,#0070f322)' : 'rgba(255,255,255,0.04)',
                      border: msg.role === 'user' ? '1px solid rgba(0,200,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
                      color: 'var(--text-primary)',
                      whiteSpace: 'pre-wrap',
                    }}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {typing && (
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <div style={{ padding: '8px 14px', borderRadius: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <TypingIndicator />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div style={{
                padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', gap: 8, flexShrink: 0
              }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                  placeholder="Ask about traffic, signals, incidents…"
                  style={{
                    flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 10, padding: '8px 12px', color: 'var(--text-primary)', fontSize: 12, outline: 'none',
                  }}
                />
                <button onClick={() => send()} style={{
                  width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#00c8ff,#0070f3)',
                  border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Send size={15} color="#fff" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
