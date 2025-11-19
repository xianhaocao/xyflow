import React, { useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { SubflowNodeData } from '../types/nodes';
import type { SubflowNode } from '../types/nodes';
import './SubflowNode.css';

export default function SubflowNode({ data, selected }: NodeProps<SubflowNode>) {
  const [expanded, setExpanded] = useState(data.expanded || false);

  return (
    <div
      className={`subflow-node ${selected ? 'selected' : ''} ${expanded ? 'expanded' : ''}`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Top handle for incoming edges */}
      <Handle
        type="target"
        position={Position.Top}
      />

      {/* Header */}
      <div className="subflow-node__header">
        <span>{data.label}</span>
        <span className="subflow-node__expand-icon">{expanded ? '▼' : '▶'}</span>
      </div>

      {/* Content */}
      <div className="subflow-node__content">
        {/* Subflow content goes here */}
        {expanded && (
          <div>
            <p>Subflow nodes and edges will be rendered here</p>
            <p>This area can contain a nested ReactFlow instance</p>
          </div>
        )}
      </div>

      {/* Bottom handle for outgoing edges */}
      <Handle
        type="source"
        position={Position.Bottom}
      />
    </div>
  );
}