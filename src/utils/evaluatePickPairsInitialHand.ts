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

  if (
    gameId !== "pick-a-pair-double-double-bonus" &&
    gameId !== "pick-a-pair-deuces-wild"
  ) {
    return null;
  }

  const [baseCardA, baseCardB, stackACard, stackBCard] = cardIds;
  if (
    baseCardA === undefined ||
    baseCardB === undefined ||
    stackACard === undefined ||
    stackBCard === undefined
  ) {
    return null;
  }

  const candidateRanks = [
    evaluateCandidateHand(gameId, [baseCardA, baseCardB, stackACard]),
    evaluateCandidateHand(gameId, [baseCardA, baseCardB, stackBCard]),
  ];
  return getHighestRank(gameId, candidateRanks);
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

function evaluateCandidateHand(
  gameId: GameId,
  cardIds: readonly number[],
): HandRank | null {
  return gameId === "pick-a-pair-double-double-bonus"
    ? evaluateDoubleDoubleBonusCandidate(cardIds)
    : evaluateDeucesWildCandidate(cardIds);
}

function evaluateDoubleDoubleBonusCandidate(
  cardIds: readonly number[],
): HandRank | null {
  const rankCounts = countRanks(cardIds);
  if ([...rankCounts.values()].some((count) => count === 3)) {
    return HAND_TYPES.THREE_OF_A_KIND;
  }

  const pairRank = [...rankCounts].find(([, count]) => count === 2)?.[0];
  if (pairRank === undefined) return null;
  if (pairRank >= 11) return HAND_TYPES.JACKS_OR_BETTER;
  if (pairRank === 9 || pairRank === 10) {
    return PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS;
  }
  return null;
}

function evaluateDeucesWildCandidate(
  cardIds: readonly number[],
): HandRank | null {
  const wildCount = cardIds.filter((cardId) => cardId % 13 === 0).length;
  const rankCounts = countRanks(cardIds, true);
  const highestKindCount =
    Math.max(0, ...rankCounts.values()) + wildCount;
  if (highestKindCount >= 3) return DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND;
  if ((rankCounts.get(14) ?? 0) + wildCount >= 2) {
    return PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES;
  }
  return null;
}

function getHighestRank(
  gameId: GameId,
  candidateRanks: readonly (HandRank | null)[],
): HandRank | null {
  const rankOrder: readonly HandRank[] =
    gameId === "pick-a-pair-double-double-bonus"
      ? [
          HAND_TYPES.THREE_OF_A_KIND,
          HAND_TYPES.JACKS_OR_BETTER,
          PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS,
        ]
      : [
          DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND,
          PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES,
        ];

  let highestRank: HandRank | null = null;
  let highestPriority = Number.POSITIVE_INFINITY;
  for (const rank of candidateRanks) {
    if (rank === null) continue;
    const priority = rankOrder.indexOf(rank);
    if (priority >= 0 && priority < highestPriority) {
      highestRank = rank;
      highestPriority = priority;
    }
  }
  return highestRank;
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
