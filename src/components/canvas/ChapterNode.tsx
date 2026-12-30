import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AlertTriangle, Flag, Sparkles, FileText } from 'lucide-react';
import type { StoryNode } from '../../types/story';

export interface ChapterNodeExtraProps {
  hasWarning?: boolean;
  warningMessage?: string;
}

export function ChapterNode({
  data,
  selected,
}: NodeProps<StoryNode> & ChapterNodeExtraProps) {
  const wordCount = data.content.trim()
    ? data.content.trim().split(/\s+/).length
    : 0;

  const hasWarning = Boolean((data as Record<string, unknown>)._hasWarning);
  const warningMessage = (data as Record<string, unknown>)._warningMessage as
    | string
    | undefined;

  return (
    <div
      className={`min-w-[210px] max-w-[250px] rounded-xl border bg-zinc-900/95 p-3.5 shadow-lg transition-all ${
        selected
          ? 'border-indigo-500 ring-2 ring-indigo-500/30'
          : hasWarning
            ? 'border-amber-500/70'
            : 'border-zinc-700/80 hover:border-zinc-500'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-3 !w-3 !border-2 !border-zinc-900 !bg-indigo-400"
      />

      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-zinc-100 leading-snug line-clamp-2">
          {data.title || 'Untitled Chapter'}
        </h3>
        {hasWarning && (
          <span
            title={warningMessage || 'Graph validation warning'}
            className="shrink-0 text-amber-400"
          >
            <AlertTriangle className="h-4 w-4" />
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {data.isRoot && (
          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300 border border-indigo-500/30">
            <Sparkles className="h-2.5 w-2.5" />
            ROOT
          </span>
        )}
        {data.isEnding && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 border border-amber-500/30">
            <Flag className="h-2.5 w-2.5" />
            ENDING
          </span>
        )}
        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
          <FileText className="h-2.5 w-2.5" />
          {wordCount} words
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-3 !w-3 !border-2 !border-zinc-900 !bg-amber-400"
      />
    </div>
  );
}
