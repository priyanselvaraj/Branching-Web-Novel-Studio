import { useMemo, useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  BookOpen,
  Sparkles,
  Flag,
  ArrowRight,
} from 'lucide-react';
import { useStoryStore } from '../../store/useStoryStore';
import type { ConditionOperator, LoreEntry } from '../../types/story';

export function ChapterEditorDrawer() {
  const project = useStoryStore((s) => s.project);
  const selectedNodeId = useStoryStore((s) => s.selectedNodeId);
  const setSelectedNodeId = useStoryStore((s) => s.setSelectedNodeId);
  const updateChapter = useStoryStore((s) => s.updateChapter);
  const deleteChapter = useStoryStore((s) => s.deleteChapter);
  const addChoiceEdge = useStoryStore((s) => s.addChoiceEdge);
  const updateChoiceEdge = useStoryStore((s) => s.updateChoiceEdge);
  const deleteChoiceEdge = useStoryStore((s) => s.deleteChoiceEdge);

  const [activeLore, setActiveLore] = useState<LoreEntry | null>(null);

  const node = useMemo(
    () => project?.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [project, selectedNodeId]
  );

  const outgoingEdges = useMemo(
    () =>
      project?.edges.filter((e) => e.source === selectedNodeId) ?? [],
    [project, selectedNodeId]
  );

  const otherNodes = useMemo(
    () => project?.nodes.filter((n) => n.id !== selectedNodeId) ?? [],
    [project, selectedNodeId]
  );

  // Highlight terms matching Lore Codex in a live preview strip
  const highlightedPreview = useMemo(() => {
    if (!node || !project) return null;
    const text = node.data.content;
    const loreList = project.lore.filter((l) => l.name.trim().length > 0);
    if (loreList.length === 0) return [text];

    const escaped = loreList.map((l) =>
      l.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    );
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const matchedLore = loreList.find(
        (l) => l.name.toLowerCase() === part.toLowerCase()
      );
      if (matchedLore) {
        return (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveLore(matchedLore)}
            className="inline rounded bg-indigo-500/20 px-1 text-indigo-300 underline decoration-indigo-400/60 underline-offset-2 hover:bg-indigo-500/30"
          >
            {part}
          </button>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  }, [node, project]);

  if (!node || !project) return null;

  return (
    <aside className="fixed right-0 top-14 bottom-0 z-30 flex w-[420px] max-w-full flex-col border-l border-zinc-800 bg-zinc-900/95 shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-indigo-500" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Chapter Editor
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => deleteChapter(node.id)}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-400"
            title="Delete chapter"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedNodeId(null)}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            title="Close editor"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {/* Title */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
            Chapter Title
          </label>
          <input
            type="text"
            value={node.data.title}
            onChange={(e) => updateChapter(node.id, { title: e.target.value })}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Root & Ending Toggles */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              updateChapter(node.id, { isRoot: !node.data.isRoot })
            }
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
              node.data.isRoot
                ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300'
                : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-600'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Root Chapter
          </button>
          <button
            type="button"
            onClick={() =>
              updateChapter(node.id, { isEnding: !node.data.isEnding })
            }
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
              node.data.isEnding
                ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                : 'border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-600'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            Ending Chapter
          </button>
        </div>

        {/* Markdown Prose */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-400">
            Chapter Prose (Markdown)
          </label>
          <textarea
            rows={7}
            value={node.data.content}
            onChange={(e) =>
              updateChapter(node.id, { content: e.target.value })
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm leading-relaxed text-zinc-100 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Live Lore-Highlighted Preview */}
        <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
            <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
            Lore Codex Highlights (click highlighted terms)
          </div>
          <div className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-300">
            {highlightedPreview}
          </div>
          {activeLore && (
            <div className="mt-2.5 rounded-md border border-indigo-500/30 bg-indigo-950/40 p-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-indigo-200">
                  {activeLore.name}{' '}
                  <span className="ml-1 rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] text-indigo-300">
                    {activeLore.category}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveLore(null)}
                  className="text-zinc-400 hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-zinc-300">{activeLore.description}</p>
            </div>
          )}
        </div>

        {/* Outgoing Choices */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-400">
              Outgoing Choices ({outgoingEdges.length})
            </label>
            {otherNodes.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  addChoiceEdge(node.id, otherNodes[0].id, 'New Choice')
                }
                className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-indigo-500"
              >
                <Plus className="h-3 w-3" />
                Add Choice
              </button>
            )}
          </div>

          <div className="space-y-3">
            {outgoingEdges.map((edge) => {
              const data = edge.data;
              if (!data) return null;
              return (
                <div
                  key={edge.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={data.label}
                      onChange={(e) =>
                        updateChoiceEdge(edge.id, { label: e.target.value })
                      }
                      placeholder="Choice label..."
                      className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-100 focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => deleteChoiceEdge(edge.id)}
                      className="rounded p-1 text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                      title="Delete choice"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Target Chapter */}
                  <div className="flex items-center gap-2 text-xs">
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    <select
                      value={edge.target}
                      onChange={(e) =>
                        updateChoiceEdge(edge.id, { target: e.target.value })
                      }
                      className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
                    >
                      {project.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.data.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Condition Builder */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <select
                      value={data.conditionStat ?? ''}
                      onChange={(e) =>
                        updateChoiceEdge(edge.id, {
                          conditionStat: e.target.value || undefined,
                          conditionOperator: data.conditionOperator ?? '>=',
                          conditionValue: data.conditionValue ?? 1,
                        })
                      }
                      className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300"
                    >
                      <option value="">No Condition</option>
                      {project.variables.map((v) => (
                        <option key={v.name} value={v.name}>
                          If {v.name}
                        </option>
                      ))}
                    </select>

                    {data.conditionStat && (
                      <>
                        <select
                          value={data.conditionOperator ?? '>='}
                          onChange={(e) =>
                            updateChoiceEdge(edge.id, {
                              conditionOperator: e.target
                                .value as ConditionOperator,
                            })
                          }
                          className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300"
                        >
                          <option value=">=">&gt;=</option>
                          <option value="<=">&lt;=</option>
                          <option value="==">==</option>
                          <option value=">">&gt;</option>
                        </select>
                        <input
                          type="number"
                          value={data.conditionValue ?? 0}
                          onChange={(e) =>
                            updateChoiceEdge(edge.id, {
                              conditionValue: Number(e.target.value),
                            })
                          }
                          className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-200"
                        />
                      </>
                    )}
                  </div>

                  {/* Reward Builder */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={data.rewardStat ?? ''}
                      onChange={(e) =>
                        updateChoiceEdge(edge.id, {
                          rewardStat: e.target.value || undefined,
                          rewardDelta: data.rewardDelta ?? 1,
                        })
                      }
                      className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300"
                    >
                      <option value="">No Stat Reward</option>
                      {project.variables.map((v) => (
                        <option key={v.name} value={v.name}>
                          Modify {v.name}
                        </option>
                      ))}
                    </select>

                    {data.rewardStat && (
                      <input
                        type="number"
                        value={data.rewardDelta ?? 0}
                        onChange={(e) =>
                          updateChoiceEdge(edge.id, {
                            rewardDelta: Number(e.target.value),
                          })
                        }
                        placeholder="Delta (+/-)"
                        className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-200"
                      />
                    )}
                  </div>
                </div>
              );
            })}
            {outgoingEdges.length === 0 && (
              <p className="text-xs text-zinc-500">
                No outgoing choices yet. Connect nodes on the canvas or click
                "Add Choice".
              </p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
