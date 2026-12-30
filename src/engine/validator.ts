import type { StoryEdge, StoryNode, ValidationWarning } from '../types/story';

/**
 * Validates the story graph for structural issues:
 * (a) missing root node
 * (b) orphan nodes with zero incoming edges (excluding root nodes)
 * (c) soft-lock nodes (non-ending nodes with zero outgoing edges)
 */
export function validateStoryGraph(
  nodes: StoryNode[],
  edges: StoryEdge[]
): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];

  const rootNodes = nodes.filter((n) => n.data.isRoot);
  if (rootNodes.length === 0) {
    warnings.push({
      id: 'missing-root',
      type: 'missing-root',
      message: 'No Root chapter is set. Reader Mode needs a starting chapter.',
    });
  }

  const incomingCounts = new Map<string, number>();
  const outgoingCounts = new Map<string, number>();

  for (const node of nodes) {
    incomingCounts.set(node.id, 0);
    outgoingCounts.set(node.id, 0);
  }

  for (const edge of edges) {
    incomingCounts.set(edge.target, (incomingCounts.get(edge.target) ?? 0) + 1);
    outgoingCounts.set(edge.source, (outgoingCounts.get(edge.source) ?? 0) + 1);
  }

  for (const node of nodes) {
    const incoming = incomingCounts.get(node.id) ?? 0;
    const outgoing = outgoingCounts.get(node.id) ?? 0;

    if (!node.data.isRoot && incoming === 0) {
      warnings.push({
        id: `orphan-${node.id}`,
        type: 'orphan-node',
        nodeId: node.id,
        message: `"${node.data.title}" has no incoming choices (unreachable).`,
      });
    }

    if (!node.data.isEnding && outgoing === 0) {
      warnings.push({
        id: `softlock-${node.id}`,
        type: 'soft-lock',
        nodeId: node.id,
        message: `"${node.data.title}" is not marked as an Ending and has no outgoing choices (soft-lock).`,
      });
    }
  }

  return warnings;
}
