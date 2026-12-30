import Dexie, { type Table } from 'dexie';
import type { StoryProject } from '../types/story';

export class StoryDatabase extends Dexie {
  projects!: Table<StoryProject, string>;

  constructor() {
    super('BranchingWebNovelStudioDB');
    this.version(1).stores({
      projects: 'id, updatedAt',
    });
  }
}

export const db = new StoryDatabase();

export const DEFAULT_PROJECT_ID = 'default-shattered-meridian';

export function createSeedProject(): StoryProject {
  return {
    id: DEFAULT_PROJECT_ID,
    title: 'The Shattered Meridian',
    updatedAt: Date.now(),
    variables: [
      { name: 'qi_level', initialValue: 1 },
      { name: 'silver', initialValue: 10 },
    ],
    lore: [
      {
        id: 'lore-1',
        name: 'Azure Meridian',
        category: 'Concept',
        description:
          'A dormant spiritual pathway running through the body. Awakening it allows a cultivator to channel ambient Qi.',
      },
      {
        id: 'lore-2',
        name: 'Elder Shen',
        category: 'Character',
        description:
          'The blind gatekeeper of the Jade Pavilion who tests wandering disciples with riddles and silver tolls.',
      },
    ],
    nodes: [
      {
        id: 'ch-1',
        type: 'chapter',
        position: { x: 250, y: 40 },
        data: {
          id: 'ch-1',
          title: '1. The Broken Gate',
          content:
            'Rain lashes the mossy steps of the Jade Pavilion. Elder Shen waits beneath the eaves, his staff resting against a cracked lantern.\n\n"Few seek the Azure Meridian in a storm," he murmurs. "Show me your resolve, or pay the ferryman\'s toll."',
          isRoot: true,
          isEnding: false,
          tags: ['prologue', 'pavilion'],
        },
      },
      {
        id: 'ch-2',
        type: 'chapter',
        position: { x: 60, y: 260 },
        data: {
          id: 'ch-2',
          title: '2. The Spirit Spring',
          content:
            'You meditate beside the pavilion\'s hidden spring. Warm mist curls around your wrists as the Azure Meridian hums to life, surging through your veins.',
          isRoot: false,
          isEnding: false,
          tags: ['cultivation'],
        },
      },
      {
        id: 'ch-3',
        type: 'chapter',
        position: { x: 440, y: 260 },
        data: {
          id: 'ch-3',
          title: '3. The Inner Sanctum',
          content:
            'Elder Shen steps aside, allowing you past the bronze doors. Inside, a starlit astrolabe floats above an altar of jade.',
          isRoot: false,
          isEnding: false,
          tags: ['sanctum'],
        },
      },
      {
        id: 'ch-4',
        type: 'chapter',
        position: { x: 250, y: 480 },
        data: {
          id: 'ch-4',
          title: '4. Awakening',
          content:
            'Channeling your gathered Qi into the astrolabe, the chamber erupts in sapphire light. Your Azure Meridian is fully restored—a new legend begins.',
          isRoot: false,
          isEnding: true,
          tags: ['ending', 'triumph'],
        },
      },
    ],
    edges: [
      {
        id: 'edge-1-2',
        source: 'ch-1',
        target: 'ch-2',
        type: 'choice',
        data: {
          id: 'edge-1-2',
          source: 'ch-1',
          target: 'ch-2',
          label: 'Meditate at the Spirit Spring',
          rewardStat: 'qi_level',
          rewardDelta: 2,
        },
      },
      {
        id: 'edge-1-3',
        source: 'ch-1',
        target: 'ch-3',
        type: 'choice',
        data: {
          id: 'edge-1-3',
          source: 'ch-1',
          target: 'ch-3',
          label: 'Bribe Elder Shen (5 Silver)',
          conditionStat: 'silver',
          conditionOperator: '>=',
          conditionValue: 5,
          rewardStat: 'silver',
          rewardDelta: -5,
        },
      },
      {
        id: 'edge-2-4',
        source: 'ch-2',
        target: 'ch-4',
        type: 'choice',
        data: {
          id: 'edge-2-4',
          source: 'ch-2',
          target: 'ch-4',
          label: 'Channel Qi into the Astrolabe',
          conditionStat: 'qi_level',
          conditionOperator: '>=',
          conditionValue: 3,
        },
      },
      {
        id: 'edge-3-4',
        source: 'ch-3',
        target: 'ch-4',
        type: 'choice',
        data: {
          id: 'edge-3-4',
          source: 'ch-3',
          target: 'ch-4',
          label: 'Touch the Jade Altar (Requires Qi >= 3)',
          conditionStat: 'qi_level',
          conditionOperator: '>=',
          conditionValue: 3,
        },
      },
    ],
  };
}
