import React from 'react';
import { Bot, ShieldCheck, Clock } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import { MULTI_AGENT_PIPELINE } from '../data/mockData';

export default function AIAgentMonitoringPage() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Agent Monitoring (LangGraph)</h1>
          <p className="page-subtitle">
            Live status, execution latency, and reasoning logs for all 7 autonomous agents.
          </p>
        </div>
        <StatusBadge variant="success" icon={<ShieldCheck size={13} />} label="Shared State Synced" />
      </div>

      <div className="grid-3">
        {MULTI_AGENT_PIPELINE.map((agent) => (
          <div key={agent.id} className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bot size={18} color="#38bdf8" />
                <strong style={{ fontSize: 14 }}>{agent.name}</strong>
              </div>
              <StatusBadge
                variant={agent.status === 'Verified' ? 'info' : 'success'}
                label={agent.status}
              />
            </div>
            <p style={{ fontSize: 12.5, color: '#94a3b8', marginBottom: 12 }}>
              {agent.role}
            </p>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: '#091120',
                border: '1px solid #1c2c4a',
                fontSize: 12.5,
                marginBottom: 12,
              }}
            >
              {agent.lastAction}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
              <Clock size={13} />
              <span className="mono">Latency: {agent.latency}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
