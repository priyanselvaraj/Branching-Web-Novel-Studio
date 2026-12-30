import { useState } from 'react';
import { X, Plus, Trash2, BookOpen, Variable } from 'lucide-react';
import { useStoryStore } from '../../store/useStoryStore';
import type { LoreCategory } from '../../types/story';

interface LoreCodexModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoreCodexModal({ isOpen, onClose }: LoreCodexModalProps) {
  const project = useStoryStore((s) => s.project);
  const addVariable = useStoryStore((s) => s.addVariable);
  const deleteVariable = useStoryStore((s) => s.deleteVariable);
  const addLoreEntry = useStoryStore((s) => s.addLoreEntry);
  const deleteLoreEntry = useStoryStore((s) => s.deleteLoreEntry);

  const [tab, setTab] = useState<'lore' | 'variables'>('lore');
  const [varName, setVarName] = useState('');
  const [varInitial, setVarInitial] = useState(0);

  const [loreName, setLoreName] = useState('');
  const [loreCategory, setLoreCategory] = useState<LoreCategory>('Character');
  const [loreDesc, setLoreDesc] = useState('');

  if (!isOpen || !project) return null;

  const handleAddVariable = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = varName.trim().replace(/\s+/g, '_').toLowerCase();
    if (!cleaned) return;
    addVariable({ name: cleaned, initialValue: varInitial });
    setVarName('');
    setVarInitial(0);
  };

  const handleAddLore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loreName.trim()) return;
    addLoreEntry({
      name: loreName.trim(),
      category: loreCategory,
      description: loreDesc.trim(),
    });
    setLoreName('');
    setLoreDesc('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setTab('lore')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === 'lore'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Lore Codex ({project.lore.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('variables')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === 'variables'
                  ? 'bg-amber-600 text-white'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <Variable className="h-3.5 w-3.5" />
              Story Variables ({project.variables.length})
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'lore' ? (
            <div className="space-y-5">
              <form
                onSubmit={handleAddLore}
                className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3"
              >
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Entry name (e.g. Elder Shen)"
                    value={loreName}
                    onChange={(e) => setLoreName(e.target.value)}
                    className="col-span-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 focus:border-indigo-500 focus:outline-none"
                  />
                  <select
                    value={loreCategory}
                    onChange={(e) =>
                      setLoreCategory(e.target.value as LoreCategory)
                    }
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-2 text-xs text-zinc-200"
                  >
                    <option value="Character">Character</option>
                    <option value="Location">Location</option>
                    <option value="Item">Item</option>
                    <option value="Concept">Concept</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="Description..."
                  value={loreDesc}
                  onChange={(e) => setLoreDesc(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-xs text-zinc-100 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Lore Entry
                </button>
              </form>

              <div className="space-y-2.5">
                {project.lore.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-100">
                          {entry.name}
                        </span>
                        <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300">
                          {entry.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {entry.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteLoreEntry(entry.id)}
                      className="rounded p-1 text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <form
                onSubmit={handleAddVariable}
                className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-4"
              >
                <input
                  type="text"
                  placeholder="Variable name (e.g. karma)"
                  value={varName}
                  onChange={(e) => setVarName(e.target.value)}
                  className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="number"
                  value={varInitial}
                  onChange={(e) => setVarInitial(Number(e.target.value))}
                  className="w-24 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs font-medium text-white hover:bg-amber-500"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Variable
                </button>
              </form>

              <div className="space-y-2">
                {project.variables.map((v) => (
                  <div
                    key={v.name}
                    className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-amber-300">
                        {v.name}
                      </span>
                      <span className="text-xs text-zinc-400">
                        Initial: {v.initialValue}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteVariable(v.name)}
                      className="rounded p-1 text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
