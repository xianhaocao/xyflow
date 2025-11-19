import React, { useCallback } from 'react';
import ReactFlow, {
  useNodesState,
  useEdgesState,
  addEdge,
  Controls,
  Background,
  MiniMap,
  NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import SubflowNode from '../components/SubflowNode';
import { useReactFlow } from '../hooks/useReactFlow';

const nodeTypes: NodeTypes = {
  subflow: SubflowNode,
};

const initialNodes = [
  {
    id: 'parent-node-1',
    type: 'subflow',
    position: { x: 100, y: 100 },
    data: { label: 'Parent Subflow', expanded: true },
  },
  {
    id: 'parent-node-2',
    type: 'subflow',
    position: { x: 400, y: 100 },
    data: { label: 'Another Subflow', expanded: false },
  },
  {
    id: 'parent-node-3',
    type: 'default',
    position: { x: 250, y: 300 },
    data: { label: 'Regular Node' },
  },
];

const initialEdges = [
  {
    id: 'edge-1',
    source: 'parent-node-1',
    target: 'parent-node-2',
    animated: true,
  },
  {
    id: 'edge-2',
    source: 'parent-node-2',
    target: 'parent-node-3',
    animated: true,
  },
];

// Nested flow inside the subflow node
const nestedInitialNodes = [
  {
    id: 'child-node-1',
    type: 'default',
    position: { x: 50, y: 50 },
    data: { label: 'Nested Node 1' },
  },
  {
    id: 'child-node-2',
    type: 'default',
    position: { x: 150, y: 150 },
    data: { label: 'Nested Node 2' },
  },
];

const nestedInitialEdges = [
  {
    id: 'nested-edge-1',
    source: 'child-node-1',
    target: 'child-node-2',
    animated: true,
  },
];

// Mock component that demonstrates nested ReactFlow
const NestedFlow = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(nestedInitialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(nestedInitialEdges);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      fitView
    >
      <Background />
    </ReactFlow>
  );
};

const NestedFlowExample = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const { getNodes, updateNodeData, createNodeVersion, rollbackNodeVersion } = useReactFlow();

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  // Example usage of version history
  const handleVersionExample = () => {
    const parentNode = getNodes().find((node) => node.id === 'parent-node-1');
    if (parentNode) {
      // Create a version before updating
      const version = createNodeVersion(parentNode, 'Before update');
      
      // Update the node
      updateNodeData('parent-node-1', { label: 'Updated Subflow', value: 100 });
      
      // Roll back after 2 seconds
      setTimeout(() => {
        rollbackNodeVersion('parent-node-1', version.id);
      }, 2000);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <div style={{ padding: '10px', background: '#f0f0f0' }}>
        <button onClick={handleVersionExample} style={{ padding: '8px 16px', marginRight: '8px' }}>
          Demo Version History
        </button>
        <span style={{ fontSize: '12px', color: '#666' }}>
          Click to update node and rollback after 2 seconds
        </span>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
      >
        <Controls />
        <Background />
        <MiniMap />
      </ReactFlow>
    </div>
  );
};

export default NestedFlowExample;