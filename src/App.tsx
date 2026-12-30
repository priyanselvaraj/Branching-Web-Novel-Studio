import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  BookOpen,
  ShieldAlert,
  Play,
  Download,
  Upload,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useStoryStore } from './store/useStoryStore';
import { validateStoryGraph } from './engine/validator';
import { StoryCanvas } from './components/canvas/StoryCanvas';
import { ChapterEditorDrawer } from './components/editor/ChapterEditorDrawer';
import { LoreCodexModal } from './components/codex/LoreCodexModal';
import { ReaderPlaytestModal } from './components/reader/ReaderPlaytestModal';

export function App() {
  const project = useStoryStore((s) => s.project);
  const isLoading = useStoryStore((s) => s.isLoading);
  const initStore = useStoryStore((s) => s.initStore);
  const setProjectTitle = useStoryStore((s) => s.setProjectTitle);
  const addChapter = useStoryStore((s) => s.addChapter);
  const setSelectedNodeId = useStoryStore((s) => s.setSelectedNodeId);
  const exportProjectJson = useStoryStore((s) => s.exportProjectJson);
  const importProjectJson = useStoryStore((s) => s.importProjectJson);

  const [isCodexOpen, setIsCodexOpen] = useState(false);
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isValidationOpen, setIsValidationOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void initStore();
  }, [initStore]);

  const warnings = useMemo(() => {
    if (!project) return [];
    return validateStoryGraph(project.nodes, project.edges);
  }, [project]);

  const handleExport = () => {
    const json = exportProjectJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(project?.title || 'story').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importProjectJson(text);
    if (!res.ok) {
      setImportError(res.error || 'Import failed.');
    } else {
      setImportError(null);
    }
    e.target.value = '';
  };

  if (isLoading || !project) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-zinc-400">
        Loading Branching Web Novel Studio...
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-950 text-zinc-100">
      {/* Top Toolbar */}
      <header className="z-20 flex h-14 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/95 px-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white shadow-sm">
            B
          </div>
          <input
            type="text"
            value={project.title}
            onChange={(e) => setProjectTitle(e.target.value)}
            aria-label="Project Title"
            className="rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-zinc-100 hover:border-zinc-700 focus:border-indigo-500 focus:bg-zinc-950 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addChapter}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Chapter
          </button>

          <button
            type="button"
            onClick={() => setIsCodexOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition"
          >
            <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
            Variables &amp; Lore
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsValidationOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                warnings.length > 0
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                  : 'border-zinc-700 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              {warnings.length > 0 ? (
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
              Validate Graph
              <span
                className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                  warnings.length > 0
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {warnings.length}
              </span>
            </button>

            {isValidationOpen && (
              <div className="absolute right-0 top-11 z-40 w-80 rounded-xl border border-zinc-700 bg-zinc-900 p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">
                    Graph Validation ({warnings.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsValidationOpen(false)}
                    className="text-zinc-400 hover:text-zinc-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {warnings.length === 0 ? (
                  <p className="text-xs text-emerald-400">
                    All checks passed! No missing root, orphan nodes, or
                    soft-locks.
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-60 overflow-y-auto">
                    {warnings.map((w) => (
                      <li
                        key={w.id}
                        onClick={() => {
                          if (w.nodeId) setSelectedNodeId(w.nodeId);
                          setIsValidationOpen(false);
                        }}
                        className="cursor-pointer rounded-lg border border-amber-500/20 bg-amber-500/10 p-2 text-[11px] text-amber-200 hover:bg-amber-500/20"
                      >
                        {w.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsReaderOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-500 transition"
          >
            <Play className="h-3.5 w-3.5" />
            Playtest Story
          </button>

          <div className="ml-1 flex items-center gap-1 border-l border-zinc-800 pl-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition"
              title="Export JSON"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700 transition"
              title="Import JSON"
            >
              <Upload className="h-3.5 w-3.5" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
      </header>

      {importError && (
        <div className="flex items-center justify-between bg-red-500/15 px-4 py-2 text-xs text-red-300 border-b border-red-500/30">
          <span>Import error: {importError}</span>
          <button
            type="button"
            onClick={() => setImportError(null)}
            className="text-red-200 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Canvas */}
      <main className="relative flex-1 overflow-hidden">
        <StoryCanvas warnings={warnings} />
        <ChapterEditorDrawer />
      </main>

      {/* Modals */}
      <LoreCodexModal
        isOpen={isCodexOpen}
        onClose={() => setIsCodexOpen(false)}
      />
      <ReaderPlaytestModal
        isOpen={isReaderOpen}
        onClose={() => setIsReaderOpen(false)}
      />
    </div>
  );
}

export default App;
