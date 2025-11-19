import { createNodeVersion, addNodeVersion, rollbackNodeVersion, clearNodeHistory, updateNodeWithHistory } from './versionHistory';

describe('versionHistory', () => {
  const testNode = {
    id: 'node-1',
    type: 'default',
    position: { x: 100, y: 100 },
    data: { label: 'Test Node', value: 42 },
    width: 100,
    height: 50,
  };

  describe('createNodeVersion', () => {
    it('should create a version with correct properties', () => {
      const version = createNodeVersion(testNode, 'Initial version');
      
      expect(version.id).toStartWith('node-1-v');
      expect(version.timestamp).toBeInstanceOf(Date);
      expect(version.description).toBe('Initial version');
      expect(version.data).toEqual(testNode.data);
      expect(version.position).toEqual(testNode.position);
      expect(version.dimensions).toEqual({ width: 100, height: 50 });
    });
  });

  describe('addNodeVersion', () => {
    it('should add a version to a node', () => {
      const version = createNodeVersion(testNode, 'Version 1');
      const nodeWithHistory = addNodeVersion(testNode, version);
      
      expect(nodeWithHistory.history).toHaveLength(1);
      expect(nodeWithHistory.history?.[0]).toEqual(version);
    });

    it('should respect maxHistoryLength', () => {
      let nodeWithHistory = addNodeVersion(testNode, createNodeVersion(testNode, 'Version 1'));
      nodeWithHistory = addNodeVersion(nodeWithHistory, createNodeVersion(testNode, 'Version 2'));
      nodeWithHistory = addNodeVersion(nodeWithHistory, createNodeVersion(testNode, 'Version 3'));
      
      // Add a node with maxHistoryLength
      const nodeWithLimitedHistory = addNodeVersion({
        ...testNode,
        maxHistoryLength: 2,
      }, createNodeVersion(testNode, 'Version 1'));
      const nodeWithLimitedHistory2 = addNodeVersion(nodeWithLimitedHistory, createNodeVersion(testNode, 'Version 2'));
      const nodeWithLimitedHistory3 = addNodeVersion(nodeWithLimitedHistory2, createNodeVersion(testNode, 'Version 3'));
      
      expect(nodeWithLimitedHistory3.history).toHaveLength(2);
      expect(nodeWithLimitedHistory3.history?.[0].id).toContain('Version 2');
      expect(nodeWithLimitedHistory3.history?.[1].id).toContain('Version 3');
    });
  });

  describe('rollbackNodeVersion', () => {
    it('should roll back to a previous version', () => {
      // Create a node with some history
      let nodeWithHistory = addNodeVersion(testNode, createNodeVersion(testNode, 'Initial'));
      
      // Update the node data
      const updatedNode = { ...nodeWithHistory, data: { label: 'Updated Node', value: 99 } };
      const version2 = createNodeVersion(updatedNode, 'Updated data');
      nodeWithHistory = addNodeVersion(updatedNode, version2);
      
      // Roll back
      const { node: rolledBackNode, version } = rollbackNodeVersion(nodeWithHistory, nodeWithHistory.history?.[0].id!);
      
      expect(rolledBackNode.data).toEqual(testNode.data);
      expect(rolledBackNode.position).toEqual(testNode.position);
      expect(version.id).toBe(nodeWithHistory.history?.[0].id);
    });

    it('should throw error if node has no history', () => {
      expect(() => rollbackNodeVersion(testNode, 'non-existent-version')).toThrow('Node has no version history');
    });

    it('should throw error if version not found', () => {
      const nodeWithHistory = addNodeVersion(testNode, createNodeVersion(testNode, 'Initial'));
      expect(() => rollbackNodeVersion(nodeWithHistory, 'non-existent-version')).toThrow('Version non-existent-version not found');
    });
  });

  describe('clearNodeHistory', () => {
    it('should clear all version history', () => {
      const nodeWithHistory = addNodeVersion(testNode, createNodeVersion(testNode, 'Initial'));
      const nodeWithoutHistory = clearNodeHistory(nodeWithHistory);
      
      expect((nodeWithoutHistory as any).history).toBeUndefined();
    });
  });

  describe('updateNodeWithHistory', () => {
    it('should update node and add version to history', () => {
      const updatedNode = updateNodeWithHistory(testNode, { data: { label: 'Updated' } }, 'Updated label');
      
      expect(updatedNode.data).toEqual({ label: 'Updated', value: 42 });
      expect(updatedNode.history).toHaveLength(1);
      expect(updatedNode.history?.[0].description).toBe('Updated label');
      expect(updatedNode.history?.[0].data).toEqual(testNode.data);
    });
  });
});