export const ROYAL_FLUSH_DEBUG_HAND = [8, 9, 10, 11, 12] as const;
export const THREE_OF_A_KIND_DEBUG_HAND = [5, 18, 31, 12, 8] as const;
export const FOUR_OF_A_KIND_DEBUG_HAND = [7, 20, 33, 0, 14] as const;
export const FOUR_DEUCES_DEBUG_HAND = [0, 13, 26, 39, 1] as const;

export function parseDebugHand(input: string): number[] {
  let value = input.trim();
  const startsWithBracket = value.startsWith("[");
  const endsWithBracket = value.endsWith("]");
  if (startsWithBracket !== endsWithBracket) {
    throw new Error("A custom hand array must have matching brackets.");
  }
  if (startsWithBracket) {
    value = value.slice(1, -1).trim();
  }

  const cardIdTokens = value.split(",").map((token) => token.trim());
  if (
    cardIdTokens.length !== 5 ||
    cardIdTokens.some((token) => !/^\d+$/.test(token))
  ) {
    throw new Error("A custom hand must contain exactly five numeric card IDs.");
  }

  const cardIds = cardIdTokens.map(Number);
  if (cardIds.some((cardId) => cardId < 0 || cardId > 51)) {
    throw new RangeError("Custom card IDs must be integers from 0 through 51.");
  }
  if (new Set(cardIds).size !== cardIds.length) {
    throw new Error("A custom hand cannot contain duplicate card IDs.");
  }

  return cardIds;
}
