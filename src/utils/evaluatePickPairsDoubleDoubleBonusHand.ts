import { HAND_TYPES } from "../config/gameConfig";
import { PICK_PAIRS_HAND_TYPES } from "../config/pickPairsConfig";
import { evaluateHand } from "./evaluateHands";

export function evaluatePickPairsDoubleDoubleBonusHand(
  cardIds: readonly number[],
): string {
  const rank = evaluateHand(cardIds);
  if (rank !== HAND_TYPES.HIGH_CARD) return rank;

  const rankCounts = new Map<number, number>();
  for (const cardId of cardIds) {
    const cardRank = (cardId % 13) + 2;
    rankCounts.set(cardRank, (rankCounts.get(cardRank) ?? 0) + 1);
  }

  const qualifyingPair = [...rankCounts].some(
    ([cardRank, count]) => count === 2 && (cardRank === 9 || cardRank === 10),
  );
  return qualifyingPair
    ? PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS
    : rank;
}
