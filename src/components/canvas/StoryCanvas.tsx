import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type NodeTypes,
  type EdgeTypes,
} from '@xyflow/react';
import { useStoryStore } from '../../store/useStoryStore';
import { ChapterNode } from './ChapterNode';
import { ChoiceEdge } from './ChoiceEdge';
import type { ValidationWarning } from '../../types/story';

interface StoryCanvasProps {
  warnings: ValidationWarning[];
}

const nodeTypes: NodeTypes = {
  chapter: ChapterNode,
};

const edgeTypes: EdgeTypes = {
  choice: ChoiceEdge,
};

export function StoryCanvas({ warnings }: StoryCanvasProps) {
  const project = useStoryStore((s) => s.project);
  const onNodesChange = useStoryStore((s) => s.onNodesChange);
  const onEdgesChange = useStoryStore((s) => s.onEdgesChange);
  const onConnect = useStoryStore((s) => s.onConnect);
  const setSelectedNodeId = useStoryStore((s) => s.setSelectedNodeId);

  const nodesWithWarnings = useMemo(() => {
    if (!project) return [];
    const warningByNode = new Map<string, string[]>();
    for (const w of warnings) {
      if (w.nodeId) {
        const list = warningByNode.get(w.nodeId) ?? [];
        list.push(w.message);
        warningByNode.set(w.nodeId, list);
      }
    }
    return project.nodes.map((node) => {
      const msgs = warningByNode.get(node.id);
      if (!msgs || msgs.length === 0) return node;
      return {
        ...node,
        data: {
          ...node.data,
          _hasWarning: true,
          _warningMessage: msgs.join(' | '),
        },
      };
    });
  }, [project, warnings]);

  if (!project) return null;

  return (
    <div className="h-full w-full bg-zinc-950">
      <ReactFlow
        nodes={nodesWithWarnings}
        edges={project.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        onPaneClick={() => setSelectedNodeId(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#27272a"
        />
        <Controls />
        <MiniMap
          nodeColor={(n) => {
            const d = n.data as Record<string, unknown>;
            if (d?.isRoot) return '#6366f1';
            if (d?.isEnding) return '#f59e0b';
            return '#3f3f46';
          }}
          maskColor="rgba(9, 9, 11, 0.75)"
        />
      </ReactFlow>
    </div>
  );
}
