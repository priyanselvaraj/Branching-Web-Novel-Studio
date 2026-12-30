import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react';
import type { StoryEdge } from '../../types/story';
import { formatConditionBadge } from '../../engine/evaluator';

export function ChoiceEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<StoryEdge>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const conditionText = data ? formatConditionBadge(data) : null;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: selected ? '#818cf8' : '#52525b',
          strokeWidth: selected ? 2.5 : 1.75,
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan flex flex-col items-center gap-0.5"
        >
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium shadow-sm ${
              selected
                ? 'border-indigo-500 bg-indigo-950/90 text-indigo-200'
                : 'border-zinc-700 bg-zinc-900/95 text-zinc-200'
            }`}
          >
            {data?.label || 'Choice'}
          </span>
          {conditionText && (
            <span className="rounded bg-amber-500/20 border border-amber-500/30 px-1.5 py-0.2 text-[9px] font-mono text-amber-300">
              {conditionText}
            </span>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
