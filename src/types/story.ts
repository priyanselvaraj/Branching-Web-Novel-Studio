import type { Node, Edge } from '@xyflow/react';

export type ConditionOperator = '>=' | '<=' | '==' | '>';

export type LoreCategory = 'Character' | 'Location' | 'Item' | 'Concept';

export interface ChapterNodeData extends Record<string, unknown> {
  id: string;
  title: string;
  content: string;
  isRoot: boolean;
  isEnding: boolean;
  tags: string[];
}

export interface ChoiceEdgeData extends Record<string, unknown> {
  id: string;
  source: string;
  target: string;
  label: string;
  conditionStat?: string;
  conditionOperator?: ConditionOperator;
  conditionValue?: number;
  rewardStat?: string;
  rewardDelta?: number;
}

export interface StoryVariable {
  name: string;
  initialValue: number;
}

export interface LoreEntry {
  id: string;
  name: string;
  category: LoreCategory;
  description: string;
}

export type StoryNode = Node<ChapterNodeData, 'chapter'>;
export type StoryEdge = Edge<ChoiceEdgeData, 'choice'>;

export interface StoryProject {
  id: string;
  title: string;
  nodes: StoryNode[];
  edges: StoryEdge[];
  variables: StoryVariable[];
  lore: LoreEntry[];
  updatedAt: number;
}

export type ValidationWarningType = 'missing-root' | 'orphan-node' | 'soft-lock';

export interface ValidationWarning {
  id: string;
  type: ValidationWarningType;
  nodeId?: string;
  message: string;
}
