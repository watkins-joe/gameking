import { DEUCES_WILD_HAND_TYPES } from "../config/deucesWildConfig";
import { HAND_TYPES } from "../config/gameConfig";
import { PICK_PAIRS_DEUCES_WILD_HAND_TYPES } from "../config/pickPairsDeucesWildConfig";
import { PICK_PAIRS_HAND_TYPES } from "../config/pickPairsConfig";
import type { GameId, HandRank } from "../config/games";

const INITIAL_FACE_UP_CARD_COUNT = 4;
const DECK_SIZE = 52;

export function evaluatePickPairsInitialHand(
  gameId: GameId,
  cardIds: readonly number[],
): HandRank | null {
  validateInitialCards(cardIds);

  if (gameId === "pick-a-pair-double-double-bonus") {
    return evaluateDoubleDoubleBonusInitialHand(cardIds);
  }
  if (gameId === "pick-a-pair-deuces-wild") {
    return evaluateDeucesWildInitialHand(cardIds);
  }
  return null;
}

function validateInitialCards(cardIds: readonly number[]): void {
  if (cardIds.length !== INITIAL_FACE_UP_CARD_COUNT) {
    throw new RangeError(
      `An initial Pick a Pair view must contain exactly ${INITIAL_FACE_UP_CARD_COUNT} face-up cards.`,
    );
  }
  if (
    cardIds.some(
      (cardId) =>
        !Number.isInteger(cardId) || cardId < 0 || cardId >= DECK_SIZE,
    )
  ) {
    throw new RangeError("Card IDs must be integers from 0 through 51.");
  }
  if (new Set(cardIds).size !== INITIAL_FACE_UP_CARD_COUNT) {
    throw new Error("An initial Pick a Pair view cannot contain duplicate cards.");
  }
}

function evaluateDoubleDoubleBonusInitialHand(
  cardIds: readonly number[],
): HandRank | null {
  const rankCounts = countRanks(cardIds);
  const fourOfAKindRank = [...rankCounts].find(([, count]) => count === 4)?.[0];
  if (fourOfAKindRank === 14) return HAND_TYPES.FOUR_ACES;
  if (fourOfAKindRank !== undefined && fourOfAKindRank <= 4) {
    return HAND_TYPES.FOUR_TWOS_THREE_FOURS;
  }
  if (fourOfAKindRank !== undefined) {
    return HAND_TYPES.FOUR_FIVES_THRU_KINGS;
  }
  if ([...rankCounts.values()].some((count) => count === 3)) {
    return HAND_TYPES.THREE_OF_A_KIND;
  }

  const pairRanks = [...rankCounts]
    .filter(([, count]) => count === 2)
    .map(([rank]) => rank);
  if (pairRanks.length > 1) return HAND_TYPES.TWO_PAIR;

  const pairRank = pairRanks[0];
  if (pairRank === undefined) return null;
  if (pairRank >= 11) return HAND_TYPES.JACKS_OR_BETTER;
  if (pairRank === 9 || pairRank === 10) {
    return PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS;
  }
  return null;
}

function evaluateDeucesWildInitialHand(
  cardIds: readonly number[],
): HandRank | null {
  const wildCount = cardIds.filter((cardId) => cardId % 13 === 0).length;
  if (wildCount === 4) return DEUCES_WILD_HAND_TYPES.FOUR_DEUCES;

  const rankCounts = countRanks(cardIds, true);
  const highestKindCount =
    Math.max(0, ...rankCounts.values()) + wildCount;
  if (highestKindCount >= 4) return DEUCES_WILD_HAND_TYPES.FOUR_OF_A_KIND;
  if (highestKindCount >= 3) return DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND;

  const pairCount = [...rankCounts.values()].filter(
    (count) => count === 2,
  ).length;
  if (pairCount > 1) return PICK_PAIRS_DEUCES_WILD_HAND_TYPES.TWO_PAIR;
  if (wildCount > 0 || rankCounts.get(14) === 2) {
    return PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES;
  }
  return null;
}

function countRanks(
  cardIds: readonly number[],
  excludeDeuces = false,
): Map<number, number> {
  const counts = new Map<number, number>();
  for (const cardId of cardIds) {
    const rank = (cardId % 13) + 2;
    if (excludeDeuces && rank === 2) continue;
    counts.set(rank, (counts.get(rank) ?? 0) + 1);
  }
  return counts;
}
