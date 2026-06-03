'use client';

import { Handle, Position } from 'reactflow';

const TYPE_COLORS: Record<string, string> = {
  trigger:       '#185FA5',
  filter:        '#639922',
  send_message:  '#0F6E56',
  wait:          '#BA7517',
  webhook:       '#993C1D',
  create_ticket: '#534AB7',
};

export default function CustomNode({ data, selected }: any) {
  const color = TYPE_COLORS[data.stepType] ?? '#888';

  return (
    <div style={{
      background: '#fff',
      border: `1.5px solid ${selected ? color : '#e5e7eb'}`,
      borderRadius: 10,
      padding: '10px 14px',
      minWidth: 150,
      boxShadow: selected ? `0 0 0 3px ${color}22` : 'none',
      transition: 'all 0.15s',
    }}>
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: color, width: 10, height: 10, border: '2px solid #fff' }}
      />
      <div style={{
        fontSize: 10, fontWeight: 600, textTransform: 'uppercase',
        letterSpacing: '0.05em', color, marginBottom: 4,
      }}>
        {data.stepType.replace('_', ' ')}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#111', marginBottom: 2 }}>
        {data.label}
      </div>
      {data.config?.event && (
        <div style={{ fontSize: 11, color: '#6b7280' }}>{data.config.event}</div>
      )}
      {data.config?.url && (
        <div style={{ fontSize: 11, color: '#6b7280' }}>{data.config.url}</div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: color, width: 10, height: 10, border: '2px solid #fff' }}
      />
    </div>
  );
}
