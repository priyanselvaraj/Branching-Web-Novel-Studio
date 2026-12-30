import { create } from 'zustand';
import type {
  OnNodesChange,
  OnEdgesChange,
  Connection,
} from '@xyflow/react';
import { db, createSeedProject, DEFAULT_PROJECT_ID } from '../db/db';
import type {
  ChapterNodeData,
  ChoiceEdgeData,
  LoreEntry,
  StoryEdge,
  StoryNode,
  StoryProject,
  StoryVariable,
} from '../types/story';

interface StoryStoreState {
  project: StoryProject | null;
  isLoading: boolean;
  selectedNodeId: string | null;

  initStore: () => Promise<void>;
  setSelectedNodeId: (id: string | null) => void;
  setProjectTitle: (title: string) => void;

  // React Flow handlers
  onNodesChange: OnNodesChange<StoryNode>;
  onEdgesChange: OnEdgesChange<StoryEdge>;
  onConnect: (connection: Connection) => void;

  // Chapter CRUD
  addChapter: () => void;
  updateChapter: (id: string, patch: Partial<ChapterNodeData>) => void;
  deleteChapter: (id: string) => void;

  // Choice Edge CRUD
  addChoiceEdge: (source: string, target: string, label?: string) => void;
  updateChoiceEdge: (id: string, patch: Partial<ChoiceEdgeData>) => void;
  deleteChoiceEdge: (id: string) => void;

  // Variables CRUD
  addVariable: (variable: StoryVariable) => void;
  updateVariable: (oldName: string, variable: StoryVariable) => void;
  deleteVariable: (name: string) => void;

  // Lore CRUD
  addLoreEntry: (entry: Omit<LoreEntry, 'id'>) => void;
  updateLoreEntry: (id: string, patch: Partial<LoreEntry>) => void;
  deleteLoreEntry: (id: string) => void;

  // Import / Export
  exportProjectJson: () => string;
  importProjectJson: (jsonStr: string) => Promise<{ ok: boolean; error?: string }>;
}

async function persistProject(project: StoryProject) {
  await db.projects.put({
    ...project,
    updatedAt: Date.now(),
  });
}

export const useStoryStore = create<StoryStoreState>((set, get) => ({
  project: null,
  isLoading: true,
  selectedNodeId: null,

  initStore: async () => {
    set({ isLoading: true });
    let existing = await db.projects.get(DEFAULT_PROJECT_ID);
    if (!existing) {
      const all = await db.projects.toArray();
      existing = all[0];
    }
    if (!existing) {
      existing = createSeedProject();
      await db.projects.put(existing);
    }
    set({ project: existing, isLoading: false });
  },

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  setProjectTitle: (title) => {
    const { project } = get();
    if (!project) return;
    const updated = { ...project, title, updatedAt: Date.now() };
    set({ project: updated });
    void persistProject(updated);
  },

  onNodesChange: (changes) => {
    const { project } = get();
    if (!project) return;
    const changeList = Array.isArray(changes) ? changes : [];
    let nextNodes = [...project.nodes];
    for (const change of changeList) {
      if (change.type === 'position' && change.position) {
        nextNodes = nextNodes.map((n) =>
          n.id === change.id ? { ...n, position: change.position! } : n
        );
      } else if (change.type === 'select') {
        nextNodes = nextNodes.map((n) =>
          n.id === change.id ? { ...n, selected: change.selected } : n
        );
      } else if (change.type === 'remove') {
        nextNodes = nextNodes.filter((n) => n.id !== change.id);
      }
    }
    const updated = { ...project, nodes: nextNodes, updatedAt: Date.now() };
    set({ project: updated });
    void persistProject(updated);
  },

  onEdgesChange: (changes) => {
    const { project } = get();
    if (!project) return;
    const changeList = Array.isArray(changes) ? changes : [];
    let nextEdges = [...project.edges];
    for (const change of changeList) {
      if (change.type === 'select') {
        nextEdges = nextEdges.map((e) =>
          e.id === change.id ? { ...e, selected: change.selected } : e
        );
      } else if (change.type === 'remove') {
        nextEdges = nextEdges.filter((e) => e.id !== change.id);
      }
    }
    const updated = { ...project, edges: nextEdges, updatedAt: Date.now() };
    set({ project: updated });
    void persistProject(updated);
  },

  onConnect: (connection) => {
    if (!connection.source || !connection.target) return;
    get().addChoiceEdge(connection.source, connection.target, 'Continue');
  },

  addChapter: () => {
    const { project } = get();
    if (!project) return;
    const id = `ch-${Date.now()}`;
    const count = project.nodes.length + 1;
    const newNode: StoryNode = {
      id,
      type: 'chapter',
      position: {
        x: 160 + (count % 3) * 220,
        y: 120 + Math.floor(count / 3) * 180,
      },
      data: {
        id,
        title: `Chapter ${count}`,
        content: 'Write your chapter prose here...',
        isRoot: project.nodes.length === 0,
        isEnding: false,
        tags: [],
      },
    };
    const updated = {
      ...project,
      nodes: [...project.nodes, newNode],
      updatedAt: Date.now(),
    };
    set({ project: updated, selectedNodeId: id });
    void persistProject(updated);
  },

  updateChapter: (id, patch) => {
    const { project } = get();
    if (!project) return;

    const nextNodes = project.nodes.map((node) => {
      if (node.id === id) {
        return {
          ...node,
          data: { ...node.data, ...patch },
        };
      }
      // Ensure only one root node if isRoot is toggled on
      if (patch.isRoot === true && node.data.isRoot) {
        return {
          ...node,
          data: { ...node.data, isRoot: false },
        };
      }
      return node;
    });

    const updated = { ...project, nodes: nextNodes, updatedAt: Date.now() };
    set({ project: updated });
    void persistProject(updated);
  },

  deleteChapter: (id) => {
    const { project, selectedNodeId } = get();
    if (!project) return;
    const nextNodes = project.nodes.filter((n) => n.id !== id);
    const nextEdges = project.edges.filter(
      (e) => e.source !== id && e.target !== id
    );
    const updated = {
      ...project,
      nodes: nextNodes,
      edges: nextEdges,
      updatedAt: Date.now(),
    };
    set({
      project: updated,
      selectedNodeId: selectedNodeId === id ? null : selectedNodeId,
    });
    void persistProject(updated);
  },

  addChoiceEdge: (source, target, label = 'New Choice') => {
    const { project } = get();
    if (!project) return;
    const id = `edge-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newEdge: StoryEdge = {
      id,
      source,
      target,
      type: 'choice',
      data: {
        id,
        source,
        target,
        label,
      },
    };
    const updated = {
      ...project,
      edges: [...project.edges, newEdge],
      updatedAt: Date.now(),
    };
    set({ project: updated });
    void persistProject(updated);
  },

  updateChoiceEdge: (id, patch) => {
    const { project } = get();
    if (!project) return;
    const nextEdges = project.edges.map((edge) => {
      if (edge.id !== id || !edge.data) return edge;
      return {
        ...edge,
        target: patch.target ?? edge.target,
        data: { ...edge.data, ...patch },
      };
    });
    const updated = { ...project, edges: nextEdges, updatedAt: Date.now() };
    set({ project: updated });
    void persistProject(updated);
  },

  deleteChoiceEdge: (id) => {
    const { project } = get();
    if (!project) return;
    const nextEdges = project.edges.filter((e) => e.id !== id);
    const updated = { ...project, edges: nextEdges, updatedAt: Date.now() };
    set({ project: updated });
    void persistProject(updated);
  },

  addVariable: (variable) => {
    const { project } = get();
    if (!project) return;
    if (project.variables.some((v) => v.name === variable.name)) return;
    const updated = {
      ...project,
      variables: [...project.variables, variable],
      updatedAt: Date.now(),
    };
    set({ project: updated });
    void persistProject(updated);
  },

  updateVariable: (oldName, variable) => {
    const { project } = get();
    if (!project) return;
    const updated = {
      ...project,
      variables: project.variables.map((v) =>
        v.name === oldName ? variable : v
      ),
      updatedAt: Date.now(),
    };
    set({ project: updated });
    void persistProject(updated);
  },

  deleteVariable: (name) => {
    const { project } = get();
    if (!project) return;
    const updated = {
      ...project,
      variables: project.variables.filter((v) => v.name !== name),
      updatedAt: Date.now(),
    };
    set({ project: updated });
    void persistProject(updated);
  },

  addLoreEntry: (entry) => {
    const { project } = get();
    if (!project) return;
    const newEntry: LoreEntry = {
      ...entry,
      id: `lore-${Date.now()}`,
    };
    const updated = {
      ...project,
      lore: [...project.lore, newEntry],
      updatedAt: Date.now(),
    };
    set({ project: updated });
    void persistProject(updated);
  },

  updateLoreEntry: (id, patch) => {
    const { project } = get();
    if (!project) return;
    const updated = {
      ...project,
      lore: project.lore.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      updatedAt: Date.now(),
    };
    set({ project: updated });
    void persistProject(updated);
  },

  deleteLoreEntry: (id) => {
    const { project } = get();
    if (!project) return;
    const updated = {
      ...project,
      lore: project.lore.filter((l) => l.id !== id),
      updatedAt: Date.now(),
    };
    set({ project: updated });
    void persistProject(updated);
  },

  exportProjectJson: () => {
    const { project } = get();
    return JSON.stringify(project, null, 2);
  },

  importProjectJson: async (jsonStr) => {
    try {
      const parsed = JSON.parse(jsonStr) as StoryProject;
      if (
        !parsed ||
        typeof parsed.title !== 'string' ||
        !Array.isArray(parsed.nodes) ||
        !Array.isArray(parsed.edges)
      ) {
        return { ok: false, error: 'Invalid story project JSON structure.' };
      }
      const normalized: StoryProject = {
        ...parsed,
        id: DEFAULT_PROJECT_ID,
        variables: Array.isArray(parsed.variables) ? parsed.variables : [],
        lore: Array.isArray(parsed.lore) ? parsed.lore : [],
        updatedAt: Date.now(),
      };
      await db.projects.put(normalized);
      set({ project: normalized, selectedNodeId: null });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to parse JSON.',
      };
    }
  },
}));
