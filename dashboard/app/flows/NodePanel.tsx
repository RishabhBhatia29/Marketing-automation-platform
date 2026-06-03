'use client';

import { Node } from 'reactflow';

const CONFIGS: Record<string, { label: string; fields: string[] }> = {
  trigger:       { label: 'Trigger',       fields: ['event'] },
  filter:        { label: 'Filter',        fields: ['field', 'operator', 'value'] },
  send_message:  { label: 'Send message',  fields: ['template', 'channel'] },
  wait:          { label: 'Wait',          fields: ['duration', 'unit'] },
  webhook:       { label: 'Webhook',       fields: ['url', 'method'] },
  create_ticket: { label: 'Create ticket', fields: ['subject', 'priority'] },
};

export default function NodePanel({ node, onUpdate, onDelete, onClose }: {
  node: Node;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  const meta = CONFIGS[node.data.stepType] ?? { label: 'Step', fields: [] };
  const config = node.data.config ?? {};

  function handleChange(field: string, value: string) {
    onUpdate(node.id, { config: { ...config, [field]: value } });
  }

  return (
    <div style={{
      width: 220, background: '#fff', borderLeft: '1px solid #e5e7eb',
      display: 'flex', flexDirection: 'column',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 14px', borderBottom: '1px solid #e5e7eb',
      }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#111' }}>
          {meta.label} properties
        </span>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: '#6b7280' }}
        >
          ×
        </button>
      </div>

      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        <div>
          <label style={{
            display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280',
            textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4,
          }}>
            Label
          </label>
          <input
            value={node.data.label}
            onChange={e => onUpdate(node.id, { label: e.target.value })}
            style={{
              width: '100%', padding: '6px 8px', borderRadius: 6,
              border: '1px solid #e5e7eb', fontSize: 13, color: '#111', boxSizing: 'border-box',
            }}
          />
        </div>

        {meta.fields.map(field => (
          <div key={field}>
            <label style={{
              display: 'block', fontSize: 11, fontWeight: 600, color: '#6b7280',
              textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4,
            }}>
              {field}
            </label>
            <input
              value={config[field] ?? ''}
              onChange={e => handleChange(field, e.target.value)}
              placeholder={`Enter ${field}...`}
              style={{
                width: '100%', padding: '6px 8px', borderRadius: 6,
                border: '1px solid #e5e7eb', fontSize: 13, color: '#111', boxSizing: 'border-box',
              }}
            />
          </div>
        ))}
      </div>

      <div style={{ padding: 14, borderTop: '1px solid #e5e7eb' }}>
        <button
          onClick={() => onDelete(node.id)}
          style={{
            width: '100%', padding: '7px', borderRadius: 8,
            border: '1px solid #fca5a5', background: '#fff',
            color: '#dc2626', fontSize: 13, fontWeight: 500, cursor: 'pointer',
          }}
        >
          Delete node
        </button>
      </div>
    </div>
  );
}
