import type { ChoiceEdgeData } from '../types/story';

export type PlayerStats = Record<string, number>;

/**
 * Evaluates whether a choice's condition is satisfied by the active player stats.
 * Returns true if no condition is configured.
 */
export function evaluateChoiceCondition(
  choice: ChoiceEdgeData,
  stats: PlayerStats
): boolean {
  if (
    !choice.conditionStat ||
    !choice.conditionOperator ||
    choice.conditionValue === undefined ||
    choice.conditionValue === null
  ) {
    return true;
  }

  const currentValue = stats[choice.conditionStat] ?? 0;
  const targetValue = choice.conditionValue;

  switch (choice.conditionOperator) {
    case '>=':
      return currentValue >= targetValue;
    case '<=':
      return currentValue <= targetValue;
    case '==':
      return currentValue === targetValue;
    case '>':
      return currentValue > targetValue;
    default:
      return true;
  }
}

/**
 * Returns a new PlayerStats object with the choice's reward delta applied.
 */
export function applyChoiceReward(
  choice: ChoiceEdgeData,
  stats: PlayerStats
): PlayerStats {
  if (!choice.rewardStat || choice.rewardDelta === undefined || choice.rewardDelta === 0) {
    return { ...stats };
  }

  const currentValue = stats[choice.rewardStat] ?? 0;
  return {
    ...stats,
    [choice.rewardStat]: currentValue + choice.rewardDelta,
  };
}

/**
 * Formats a human-readable condition badge string, e.g. "qi_level >= 3".
 */
export function formatConditionBadge(choice: ChoiceEdgeData): string | null {
  if (
    !choice.conditionStat ||
    !choice.conditionOperator ||
    choice.conditionValue === undefined
  ) {
    return null;
  }
  return `${choice.conditionStat} ${choice.conditionOperator} ${choice.conditionValue}`;
}
