import type { Node, Edge } from '../types';

// Version history interfaces
interface NodeVersion {
  id: string;
  timestamp: Date;
  description: string;
  data: Node['data'];
  position: Node['position'];
  dimensions: { width?: number; height?: number };
}

interface NodeWithHistory extends Node {
  history: NodeVersion[];
  maxHistoryLength?: number;
}

// Generate a unique version ID
const generateVersionId = (nodeId: string): string => {
  return `${nodeId}-v-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

// Create a new version of a node
export const createNodeVersion = (node: Node, description: string): NodeVersion => {
  return {
    id: generateVersionId(node.id),
    timestamp: new Date(),
    description,
    data: JSON.parse(JSON.stringify(node.data)), // Deep copy of data to handle nested structures
    position: { ...node.position },
    dimensions: node.width !== undefined && node.height !== undefined 
      ? { width: node.width, height: node.height } 
      : {},
  };
}

// Add a version to a node's history
export const addNodeVersion = <T extends Node>(node: T, version: NodeVersion): T & NodeWithHistory => {
  const { maxHistoryLength = 10 } = node as any;
  const history = [...((node as any).history || []), version];
  
  // Keep only the last maxHistoryLength versions
  if (history.length > maxHistoryLength) {
    history.shift();
  }
  
  return {
    ...node,
    history,
  } as T & NodeWithHistory;
}

// Roll back to a specific version
export const rollbackNodeVersion = (node: Node, versionId: string): { node: Node; version: NodeVersion } => {
  if (!('history' in node) || !(node as NodeWithHistory).history) {
    throw new Error('Node has no version history');
  }
  
  const historyNode = node as NodeWithHistory;
  const version = historyNode.history.find(v => v.id === versionId);
  
  if (!version) {
    throw new Error(`Version ${versionId} not found`);
  }
  
  // Create a new node with the version's data and position
  const rolledBackNode: Node = {
    ...node,
    data: JSON.parse(JSON.stringify(version.data)), // Deep copy to avoid reference issues
    position: { ...version.position },
    width: version.dimensions.width,
    height: version.dimensions.height,
  };
  
  // Remove versions after the rolled back one from history
  const newHistory = historyNode.history.slice(0, historyNode.history.indexOf(version) + 1);
  
  return {
    node: { ...rolledBackNode, history: newHistory } as NodeWithHistory,
    version,
  };
}

// Clear a node's version history
export const clearNodeHistory = <T extends Node>(node: T): T => {
  const { history, maxHistoryLength, ...rest } = node as T & NodeWithHistory;
  return rest as T;
}

// Update a node and create a new version
export const updateNodeWithHistory = <T extends Node>(
  node: T,
  updates: Partial<Omit<Node, 'id' | 'type' | 'history'>>,
  description: string
): T & NodeWithHistory => {
  // Create a version of the current node before updating
  const version = createNodeVersion(node, description);
  
  // Apply the updates
  const updatedNode = {
    ...node,
    ...updates,
  };
  
  // Add the version to the new node's history
  return addNodeVersion(updatedNode as T, version);
}