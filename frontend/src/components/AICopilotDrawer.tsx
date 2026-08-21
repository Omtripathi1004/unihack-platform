'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, X, ChevronRight, Zap, CheckCircle2, RefreshCw, AlertTriangle, ArrowRight, MessageSquareCode } from 'lucide-react';
import { api } from '../services/api';
import { TabId } from './NavTabs';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actionExecuted?: string;
  suggestedActions?: Array<{ label: string; tab?: string; action?: string; query?: string }>;
  confidence?: number;
}

interface AICopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: TabId) => void;
  onRefreshCatalog: () => void;
}

export const AICopilotDrawer: React.FC<AICopilotDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
  onRefreshCatalog
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `### 🤖 OmniData AI Copilot Engine Active\n\nI am connected to your **Master Catalog**, **LightGBM ML Predictor**, **UNSPSC Taxonomy Radar**, and **B2B Part Interchange Engine**.\n\nAsk me anything or select a rapid action below:`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedActions: [
        { label: '🛡️ Audit Catalog Health', query: 'Audit catalog health and syndication readiness' },
        { label: '⚡ Run LightGBM Predictions', tab: 'prediction' },
        { label: '✨ Synthesize 3 Golden SKUs', query: 'Generate 3 synthetic industrial products' },
        { label: '🔀 Deduplicate Master Feeds', query: 'Find duplicate supplier feeds and merge into golden records' }
      ],
      confidence: 0.99
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (queryText?: string) => {
    const q = (queryText || inputQuery).trim();
    if (!q || isLoading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsLoading(true);

    try {
      const response = await api.queryCopilot({ query: q });

      // If action executed was synthetic creation, refresh catalog
      if (response.action_executed === 'SYNTHETIC_DATA_GENERATED') {
        onRefreshCatalog();
      }

      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: response.response_markdown,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionExecuted: response.action_executed,
        suggestedActions: response.suggested_actions,
        confidence: response.confidence
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: `⚠️ **Copilot Error**: ${err.message || 'Unable to complete AI inference request.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClick = (action: { label: string; tab?: string; action?: string; query?: string }) => {
    if (action.tab) {
      onNavigateTab(action.tab as TabId);
      onClose();
    } else if (action.query) {
      handleSend(action.query);
    } else if (action.action === 'auto_fix_all') {
      handleSend('Auto-fix all catalog anomalies');
    }
  };

  // Simple Markdown text renderer for bold, lists, and code blocks
  const renderMarkdown = (content: string) => {
    const lines = content.split('\n');
    return (
      <div style={{ lineHeight: '1.6', fontSize: '13px' }}>
        {lines.map((line, idx) => {
          if (line.startsWith('### ')) {
            return (
              <h4 key={idx} style={{ color: '#38bdf8', margin: '8px 0 4px', fontSize: '14px', fontWeight: 600 }}>
                {line.replace('### ', '')}
              </h4>
            );
          }
          if (line.startsWith('- ')) {
            return (
              <div key={idx} style={{ display: 'flex', gap: '6px', margin: '3px 0' }}>
                <span style={{ color: '#38bdf8' }}>•</span>
                <span dangerouslySetInnerHTML={{ __html: formatInline(line.replace('- ', '')) }} />
              </div>
            );
          }
          if (line.trim() === '') {
            return <div key={idx} style={{ height: '6px' }} />;
          }
          return (
            <p key={idx} style={{ margin: '3px 0' }} dangerouslySetInnerHTML={{ __html: formatInline(line) }} />
          );
        })}
      </div>
    );
  };

  const formatInline = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color: #f8fafc">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em style="color: #cbd5e1">$1</em>')
      .replace(/`(.*?)`/g, '<code style="background: rgba(255,255,255,0.08); padding: 1px 5px; border-radius: 4px; color: #38bdf8; font-family: monospace; font-size: 12px">$1</code>');
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'flex-end',
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.2s ease',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 'min(460px, 100vw)',
          height: '100%',
          background: '#090d14',
          borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.7)',
          animation: 'slideInRight 0.25s ease',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            background: 'rgba(15, 23, 42, 0.8)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                boxShadow: '0 0 16px rgba(56, 189, 248, 0.4)',
              }}
            >
              <Sparkles size={20} />
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>OmniData Copilot</span>
                <span className="badge badge-primary" style={{ fontSize: '10px' }}>v3.5 GBDT</span>
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                Autonomous Catalog Agent & Data Assistant
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Message Stream */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                gap: '4px',
              }}
            >
              <div
                style={{
                  maxWidth: '88%',
                  padding: '12px 16px',
                  borderRadius: msg.sender === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  background: msg.sender === 'user' ? 'linear-gradient(135deg, #0284c7, #0369a1)' : 'rgba(30, 41, 59, 0.65)',
                  border: msg.sender === 'user' ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: '#f8fafc',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                }}
              >
                {msg.sender === 'assistant' ? renderMarkdown(msg.text) : <span>{msg.text}</span>}

                {/* Suggested Action Chips */}
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#64748b', fontWeight: 600 }}>
                      Quick Actions:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {msg.suggestedActions.map((act, i) => (
                        <button
                          key={i}
                          onClick={() => handleActionClick(act)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '6px 10px',
                            fontSize: '11px',
                            fontWeight: 500,
                            borderRadius: '6px',
                            background: 'rgba(56, 189, 248, 0.12)',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                            color: '#38bdf8',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <span>{act.label}</span>
                          <ArrowRight size={11} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <span style={{ fontSize: '10px', color: '#64748b', margin: '0 4px' }}>
                {msg.timestamp}
              </span>
            </div>
          ))}

          {isLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontSize: '12px', padding: '8px 12px' }}>
              <RefreshCw size={14} className="spin" />
              <span>Analyzing catalog telemetry & inference models...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Query Input Box */}
        <div
          style={{
            padding: '16px',
            background: 'rgba(15, 23, 42, 0.9)',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '10px',
              padding: '6px 12px',
            }}
          >
            <input
              type="text"
              placeholder="Ask Copilot (e.g. Audit readiness, LightGBM demand forecast)..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                color: '#fff',
                fontSize: '13px',
                outline: 'none',
                fontFamily: 'inherit',
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={isLoading || !inputQuery.trim()}
              style={{
                background: inputQuery.trim() ? '#0284c7' : 'rgba(255,255,255,0.08)',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputQuery.trim() ? 'pointer' : 'default',
                transition: 'all 0.15s ease',
              }}
            >
              <Send size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '10px', color: '#64748b' }}>
            <span>Press Enter to query</span>
            <span>Shortcut: <kbd style={{ background: 'rgba(255,255,255,0.1)', padding: '1px 4px', borderRadius: '3px' }}>Ctrl + J</kbd></span>
          </div>
        </div>
      </div>
    </div>
  );
};
