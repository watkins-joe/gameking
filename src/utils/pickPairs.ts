import type {
  PickPairsRound,
  PickPairsStackId,
} from "../config/pickPairsConfig";

export function createPickPairsRound(
  cardIds: readonly number[],
): PickPairsRound {
  if (cardIds.length !== 8) {
    throw new RangeError("A Pick a Pair deal must contain exactly 8 cards.");
  }
  if (
    cardIds.some(
      (cardId) =>
        !Number.isInteger(cardId) || cardId < 0 || cardId > 51,
    )
  ) {
    throw new RangeError("Card IDs must be integers from 0 through 51.");
  }
  if (new Set(cardIds).size !== 8) {
    throw new Error("A Pick a Pair deal cannot contain duplicate cards.");
  }

  const [baseCardA, baseCardB, stackACard1, stackACard2, stackACard3,
    stackBCard1, stackBCard2, stackBCard3] = cardIds;

  if (
    baseCardA === undefined ||
    baseCardB === undefined ||
    stackACard1 === undefined ||
    stackACard2 === undefined ||
    stackACard3 === undefined ||
    stackBCard1 === undefined ||
    stackBCard2 === undefined ||
    stackBCard3 === undefined
  ) {
    throw new RangeError("A Pick a Pair deal must contain exactly 8 cards.");
  }

  return {
    baseCardIds: [baseCardA, baseCardB],
    stacks: {
      A: [stackACard1, stackACard2, stackACard3],
      B: [stackBCard1, stackBCard2, stackBCard3],
    },
    selectedStack: null,
  };
}

export function getPickPairsFinalCardIds(
  round: PickPairsRound,
  stackId: PickPairsStackId,
): readonly [number, number, number, number, number] {
  const [baseCard1, baseCard2] = round.baseCardIds;
  const [stackCard1, stackCard2, stackCard3] = round.stacks[stackId];

  return [baseCard1, baseCard2, stackCard1, stackCard2, stackCard3];
}
