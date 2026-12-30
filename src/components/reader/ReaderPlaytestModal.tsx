import { useEffect, useState } from 'react';
import {
  X,
  RotateCcw,
  Undo2,
  Lock,
  Flag,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useStoryStore } from '../../store/useStoryStore';
import {
  applyChoiceReward,
  evaluateChoiceCondition,
  formatConditionBadge,
  type PlayerStats,
} from '../../engine/evaluator';
import type { ChoiceEdgeData } from '../../types/story';

interface ReaderPlaytestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface HistorySnapshot {
  nodeId: string;
  stats: PlayerStats;
}

export function ReaderPlaytestModal({
  isOpen,
  onClose,
}: ReaderPlaytestModalProps) {
  const project = useStoryStore((s) => s.project);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [stats, setStats] = useState<PlayerStats>({});
  const [history, setHistory] = useState<HistorySnapshot[]>([]);

  const resetPlaytest = () => {
    if (!project) return;
    const rootNode = project.nodes.find((n) => n.data.isRoot) ?? project.nodes[0];
    const initialStats: PlayerStats = {};
    for (const v of project.variables) {
      initialStats[v.name] = v.initialValue;
    }
    setCurrentNodeId(rootNode?.id ?? null);
    setStats(initialStats);
    setHistory([]);
  };

  useEffect(() => {
    if (isOpen) {
      resetPlaytest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen || !project) return null;

  const currentNode = project.nodes.find((n) => n.id === currentNodeId) ?? null;
  const outgoingChoices = project.edges.filter(
    (e) => e.source === currentNodeId
  );

  const handleSelectChoice = (choice: ChoiceEdgeData) => {
    if (!currentNodeId) return;
    setHistory((prev) => [...prev, { nodeId: currentNodeId, stats: { ...stats } }]);
    const nextStats = applyChoiceReward(choice, stats);
    setStats(nextStats);
    setCurrentNodeId(choice.target);
  };

  const handleRewind = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCurrentNodeId(last.nodeId);
    setStats(last.stats);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
              Reader Mode Playtest
            </span>
            <h2 className="text-base font-bold text-zinc-100">
              {project.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRewind}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Rewind
            </button>
            <button
              type="button"
              onClick={resetPlaytest}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active Player Variables Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 bg-zinc-950/70 px-6 py-2.5">
          <span className="text-[11px] font-medium text-zinc-500">
            Active Stats:
          </span>
          {Object.entries(stats).map(([key, val]) => (
            <span
              key={key}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-xs text-amber-300"
            >
              {key}: <strong className="text-amber-200">{val}</strong>
            </span>
          ))}
        </div>

        {/* Story Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {currentNode ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                {currentNode.data.isRoot && (
                  <span className="inline-flex items-center gap-1 rounded bg-indigo-500/20 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                    <Sparkles className="h-3 w-3" />
                    Prologue
                  </span>
                )}
                {currentNode.data.isEnding && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                    <Flag className="h-3 w-3" />
                    Ending
                  </span>
                )}
              </div>

              <h3 className="text-xl font-bold text-zinc-100">
                {currentNode.data.title}
              </h3>

              <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-300">
                {currentNode.data.content}
              </div>

              {/* Choices */}
              <div className="space-y-2.5 pt-4 border-t border-zinc-800">
                {outgoingChoices.map((edge) => {
                  const data = edge.data;
                  if (!data) return null;
                  const unlocked = evaluateChoiceCondition(data, stats);
                  const condBadge = formatConditionBadge(data);

                  return (
                    <button
                      key={edge.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => handleSelectChoice(data)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${
                        unlocked
                          ? 'border-zinc-700 bg-zinc-800/70 text-zinc-100 hover:border-indigo-500 hover:bg-indigo-950/40'
                          : 'cursor-not-allowed border-zinc-800 bg-zinc-950/60 text-zinc-500 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {unlocked ? (
                          <ChevronRight className="h-4 w-4 text-indigo-400" />
                        ) : (
                          <Lock className="h-4 w-4 text-zinc-500" />
                        )}
                        <span className="font-medium">{data.label}</span>
                      </div>
                      {condBadge && (
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[11px] ${
                            unlocked
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-red-500/15 text-red-300'
                          }`}
                        >
                          Requires {condBadge}
                        </span>
                      )}
                    </button>
                  );
                })}

                {outgoingChoices.length === 0 && (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-center text-xs text-zinc-400">
                    {currentNode.data.isEnding
                      ? 'You have reached an ending. Click Restart or Rewind to explore other branches.'
                      : 'No outgoing choices from this chapter.'}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-400">
              No chapters found. Add a chapter to begin playtesting.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
