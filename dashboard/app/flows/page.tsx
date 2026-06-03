'use client';

import { useCallback, useState } from 'react';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Connection,
  Node,
} from 'reactflow';
import 'reactflow/dist/style.css';
import Link from 'next/link';
import { apiPost } from '../../lib/api';
import CustomNode from './CustomNode';
import NodePanel from './NodePanel';

const NODE_TYPES = { custom: CustomNode };

const STEP_TYPES = [
  { type: 'trigger',       label: 'Trigger',       color: '#185FA5', desc: 'Start the flow' },
  { type: 'filter',        label: 'Filter',        color: '#639922', desc: 'Condition check' },
  { type: 'send_message',  label: 'Send message',  color: '#0F6E56', desc: 'Email or SMS' },
  { type: 'wait',          label: 'Wait',          color: '#BA7517', desc: 'Delay execution' },
  { type: 'webhook',       label: 'Webhook',       color: '#993C1D', desc: 'Call external URL' },
  { type: 'create_ticket', label: 'Create ticket', color: '#534AB7', desc: 'Create a support ticket' },
];

const INITIAL_NODES: Node[] = [
  {
    id: '1',
    type: 'custom',
    position: { x: 80, y: 180 },
    data: { stepType: 'trigger', label: 'User signup', config: { event: 'user.created' } },
  },
];

let nodeId = 2;

export default function FlowsPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [flowName, setFlowName] = useState('My Flow');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const onConnect = useCallback(
    (connection: Connection) =>
      setEdges(eds => addEdge({ ...connection, animated: true }, eds)),
    [setEdges],
  );

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const stepType = e.dataTransfer.getData('stepType');
    if (!stepType) return;
    const bounds = (e.target as HTMLElement).closest('.react-flow')!.getBoundingClientRect();
    const meta = STEP_TYPES.find(s => s.type === stepType)!;
    setNodes(ns => [...ns, {
      id: String(nodeId++),
      type: 'custom',
      position: { x: e.clientX - bounds.left - 70, y: e.clientY - bounds.top - 30 },
      data: { stepType, label: meta.label, config: {} },
    }]);
  }

  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }

  function updateNode(id: string, data: any) {
    setNodes(ns => ns.map(n => n.id === id ? { ...n, data: { ...n.data, ...data } } : n));
  }

  function deleteNode(id: string) {
    setNodes(ns => ns.filter(n => n.id !== id));
    setEdges(es => es.filter(e => e.source !== id && e.target !== id));
    setSelectedNode(null);
  }

  async function saveFlow() {
    setSaving(true);
    const steps = nodes.map(n => ({
      id: n.id, type: n.data.stepType, label: n.data.label,
      config: n.data.config, position: n.position,
    }));
    const connections = edges.map(e => ({ from: e.source, to: e.target }));
    await apiPost('/flows', { name: flowName, steps, connections });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    setSaving(false);
  }

  function exportFlow() {
    const n8nFlow = {
      name: flowName,
      nodes: nodes.map(n => ({
        id: n.id, name: n.data.label,
        type: `n8n-nodes-base.${n.data.stepType}`,
        position: [n.position.x, n.position.y],
        parameters: n.data.config,
      })),
      connections: edges.reduce((acc: any, e) => {
        if (!acc[e.source]) acc[e.source] = { main: [[]] };
        acc[e.source].main[0].push({ node: e.target, type: 'main', index: 0 });
        return acc;
      }, {}),
    };
    const blob = new Blob([JSON.stringify(n8nFlow, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${flowName.replace(/\s+/g, '-')}.json`;
    a.click();
  }

  function importFlow(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        setFlowName(data.name ?? 'Imported Flow');
        setNodes((data.nodes ?? []).map((n: any) => ({
          id: n.id, type: 'custom',
          position: { x: n.position?.[0] ?? 100, y: n.position?.[1] ?? 100 },
          data: {
            stepType: n.type?.replace('n8n-nodes-base.', '') ?? 'trigger',
            label: n.name ?? 'Step',
            config: n.parameters ?? {},
          },
        })));
        setEdges([]);
      } catch {
        alert('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f9fafb' }}>

      {/* Top bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 16px', background: '#fff', borderBottom: '1px solid #e5e7eb',
      }}>
        <Link href="/campaigns" style={{ fontSize: 13, color: '#6b7280', textDecoration: 'none' }}>
          ← Campaigns
        </Link>
        <input
          value={flowName}
          onChange={e => setFlowName(e.target.value)}
          style={{
            fontSize: 16, fontWeight: 600, border: 'none', outline: 'none',
            background: 'transparent', color: '#111',
          }}
        />
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <label style={{
            padding: '6px 12px', borderRadius: 8, border: '1px solid #e5e7eb',
            background: '#fff', fontSize: 13, cursor: 'pointer', color: '#374151',
          }}>
            Import
            <input type="file" accept=".json" onChange={importFlow} style={{ display: 'none' }} />
          </label>
          <button
            onClick={exportFlow}
            style={{
              padding: '6px 12px', borderRadius: 8, border: '1px solid #e5e7eb',
              background: '#fff', fontSize: 13, cursor: 'pointer', color: '#374151',
            }}
          >
            Export JSON
          </button>
          <button
            onClick={saveFlow}
            disabled={saving}
            style={{
              padding: '6px 16px', borderRadius: 8, border: 'none',
              background: saving ? '#93c5fd' : '#2563eb',
              color: '#fff', fontSize: 13, fontWeight: 500, cursor: 'pointer',
            }}
          >
            {saved ? '✓ Saved' : saving ? 'Saving...' : 'Save flow'}
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Left sidebar — node palette */}
        <div style={{
          width: 180, background: '#fff', borderRight: '1px solid #e5e7eb',
          padding: 12, display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          <p style={{
            fontSize: 11, fontWeight: 600, color: '#6b7280',
            textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4,
          }}>
            Drag to canvas
          </p>
          {STEP_TYPES.map(step => (
            <div
              key={step.type}
              draggable
              onDragStart={e => e.dataTransfer.setData('stepType', step.type)}
              style={{
                padding: '8px 10px', borderRadius: 8, border: '1px solid #e5e7eb',
                background: '#f9fafb', cursor: 'grab', display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: step.color, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 500, color: '#111' }}>{step.label}</div>
                <div style={{ fontSize: 11, color: '#6b7280' }}>{step.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Canvas */}
        <div style={{ flex: 1 }} onDrop={onDrop} onDragOver={onDragOver}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_: any, node: Node) => setSelectedNode(node)}
            nodeTypes={NODE_TYPES}
            fitView
          >
            <Background color="#e5e7eb" gap={20} />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </div>

        {/* Right panel */}
        {selectedNode && (
          <NodePanel
            node={selectedNode}
            onUpdate={updateNode}
            onDelete={deleteNode}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>
    </div>
  );
}
