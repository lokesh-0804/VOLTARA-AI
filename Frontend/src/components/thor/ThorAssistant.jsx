import React, { useState, useRef, useEffect } from 'react';
import {
  RefreshCw,
  Settings,
  Maximize2,
  Minimize2,
  Minus,
  BarChart3,
  BookOpen,
  Brain,
  Volume2,
  VolumeX,
  Trash2,
  Mic,
  MicOff,
  Send,
  Copy,
  Check,
} from 'lucide-react';
import { energyApi } from '../../services/api';

const formatTime = (date = new Date()) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const INITIAL_ASSISTANT_MSG = {
  id: 'welcome',
  role: 'assistant',
  timestamp: formatTime(),
  content:
    "Hello! I'm your Energy Assistant. Ask me anything about your uploaded electricity datasets, peak demand, costs, AI predictions, or how to reduce energy consumption.",
};

export default function ThorAssistant({ activeDataset }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [messages, setMessages] = useState([INITIAL_ASSISTANT_MSG]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [voiceOutput, setVoiceOutput] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const speakText = (text) => {
    if (!voiceOutput || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (textOverride = null) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: text,
      timestamp: formatTime(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const res = await energyApi.assistantChat({
        message: text,
        dataset_id: activeDataset?.id || null,
        history: nextHistory
          .filter((m) => m.id !== 'welcome')
          .map((m) => ({ role: m.role, content: m.content })),
      });
      const replyText = res.data.reply;
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: replyText,
          timestamp: formatTime(),
        },
      ]);
      speakText(replyText);
    } catch (err) {
      const errDetail =
        err.response?.data?.error ||
        'Unable to reach the NVIDIA AI backend. Ensure Django is running and NVIDIA_API_KEY is set in Backend/.env.';
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: `⚠️ ${errDetail}`,
          timestamp: formatTime(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: 'assistant',
          content: '⚠️ Voice input is not supported in this browser. Please type your question.',
          timestamp: formatTime(),
        },
      ]);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        sendMessage(transcript);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  const handleClearMemory = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setMessages([
      {
        ...INITIAL_ASSISTANT_MSG,
        timestamp: formatTime(),
      },
    ]);
  };

  const handleCopy = async (id, content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1400);
    } catch {
      // ignore
    }
  };

  const turnCount = messages.filter((m) => m.role === 'user').length;

  if (!isOpen) {
    return (
      <button
        type="button"
        className="ea-launcher-btn"
        onClick={() => setIsOpen(true)}
        title="Open Energy Assistant"
        aria-label="Open Energy Assistant"
      >
        <img
          src="/energy-assistant-float.png"
          alt="Energy Assistant"
          className="ea-launcher-float-img"
        />
        <span className="ea-launcher-tag">
          <span className="ea-launcher-dot" />
          Energy Assistant
        </span>
      </button>
    );
  }

  return (
    <section
      className={`ea-floating-window ${isExpanded ? 'expanded' : ''}`}
      aria-label="Energy Assistant Floating Chatbot"
    >
      {/* 1. Header */}
      <div className="ea-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="ea-avatar-ring">
            <img
              src="/energy-assistant-portrait.png"
              alt="Energy Assistant Portrait"
              className="ea-avatar-img"
            />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 15, color: '#f8fafc' }}>Energy Assistant</strong>
              <span className="ea-online-pill">
                <span className="ea-online-dot" />
                ONLINE
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              Intelligent Energy Companion
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: 6 }}
            onClick={handleClearMemory}
            title="Refresh conversation"
          >
            <RefreshCw size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: 6 }}
            onClick={() => setShowSettings((prev) => !prev)}
            title="Assistant settings"
          >
            <Settings size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: 6 }}
            onClick={() => setIsExpanded((prev) => !prev)}
            title={isExpanded ? 'Restore size' : 'Expand window'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: 6 }}
            onClick={() => setIsOpen(false)}
            title="Minimize chatbot"
          >
            <Minus size={14} />
          </button>
        </div>
      </div>

      {/* Optional Settings Popover */}
      {showSettings && (
        <div
          style={{
            padding: '10px 16px',
            background: 'rgba(3, 10, 8, 0.96)',
            borderBottom: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: 12,
            color: '#cbd5e1',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>
            Active Dataset:{' '}
            <strong className="mono" style={{ color: '#34d399' }}>
              {activeDataset ? activeDataset.original_filename : 'None'}
            </strong>
          </span>
          <span className="mono" style={{ color: '#94a3b8' }}>NVIDIA AI API</span>
        </div>
      )}

      {/* 2. Quick-Access Buttons */}
      <div className="ea-quick-bar">
        <button
          type="button"
          className="ea-quick-btn"
          onClick={() =>
            sendMessage(
              'Analyze my uploaded energy dataset: summarize total kWh, electricity cost, peak consumption hours, and highest-consuming equipment.'
            )
          }
        >
          <BarChart3 size={15} />
          Energy Analysis
        </button>
        <button
          type="button"
          className="ea-quick-btn"
          onClick={() =>
            sendMessage(
              'Provide an Energy Guide: explain kW vs kWh, how to read my dashboard charts, and top ways to reduce peak electricity costs.'
            )
          }
        >
          <BookOpen size={15} />
          Energy Guide
        </button>
      </div>

      {/* 3. Memory and Conversation Section */}
      <div className="ea-memory-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#34d399', fontWeight: 600 }}>
            <Brain size={14} /> AI Memory
          </span>
          <span className="mono" style={{ color: '#94a3b8' }}>
            {turnCount} {turnCount === 1 ? 'turn' : 'turns'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{
              padding: '4px 9px',
              fontSize: 11.5,
              borderColor: voiceOutput ? '#10b981' : undefined,
              color: voiceOutput ? '#34d399' : undefined,
            }}
            onClick={() => setVoiceOutput((prev) => !prev)}
          >
            {voiceOutput ? <Volume2 size={13} /> : <VolumeX size={13} />}
            {voiceOutput ? 'Voice On' : 'Voice Off'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: '4px 9px', fontSize: 11.5 }}
            onClick={handleClearMemory}
          >
            <Trash2 size={13} /> Clear Memory
          </button>
        </div>
      </div>

      {/* 4. Chat Messages */}
      <div className="ea-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`ea-msg-group ${msg.role}`}>
            <div className="ea-msg-meta">
              {msg.role === 'assistant' && (
                <strong style={{ color: '#34d399' }}>Energy Assistant</strong>
              )}
              <span className="mono">{msg.timestamp}</span>
            </div>
            <div className={`ea-bubble ${msg.role}`}>{msg.content}</div>
            {msg.role === 'assistant' && msg.id !== 'welcome' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ padding: '2px 8px', fontSize: 11 }}
                onClick={() => handleCopy(msg.id, msg.content)}
              >
                {copiedId === msg.id ? <Check size={11} color="#10b981" /> : <Copy size={11} />}
                {copiedId === msg.id ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
        ))}

        {loading && (
          <div className="thor-typing" style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}>
            <span style={{ background: '#10b981' }} />
            <span style={{ background: '#00f0ff' }} />
            <span style={{ background: '#10b981' }} />
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* 5. Bottom Message Input */}
      <div className="ea-input-bar">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{
            padding: '9px 10px',
            borderColor: isListening ? '#ef4444' : undefined,
            color: isListening ? '#ef4444' : '#34d399',
          }}
          onClick={handleVoiceInput}
          title={isListening ? 'Listening...' : 'Voice input'}
          disabled={loading}
        >
          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>

        <input
          type="text"
          className="form-control"
          style={{ flex: 1, background: 'rgba(6, 16, 12, 0.9)', borderColor: 'rgba(16, 185, 129, 0.3)' }}
          placeholder={isListening ? 'Listening...' : 'Ask anything about energy...'}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          disabled={loading}
        />

        <button
          type="button"
          className="ea-send-btn"
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          title="Send message"
        >
          <Send size={16} />
        </button>
      </div>
    </section>
  );
}
