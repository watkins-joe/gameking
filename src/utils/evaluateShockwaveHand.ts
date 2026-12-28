import { H, type HandType } from "../constants/handCatalog";
import {
  countRanks,
  findRankWithCount,
  getCardRanks,
  getCardSuits,
  hasRankCountPattern,
  isFlush,
  isRoyalFlush,
  isStraight,
  validateFiveCardHand,
} from "./handEvaluationUtils";

export function evaluateShockwaveHand(cardIds: readonly number[]): HandType {
  validateFiveCardHand(cardIds);

  const ranks = getCardRanks(cardIds);
  const suits = getCardSuits(cardIds);
  const rankCounts = countRanks(ranks);
  const flush = isFlush(suits);
  const straight = isStraight(ranks);

  if (isRoyalFlush(ranks, suits)) return H.ROYAL_FLUSH;
  if (flush && straight) return H.STRAIGHT_FLUSH;
  if (findRankWithCount(rankCounts, 4) !== undefined) {
    // TODO: If !isShockwaveModeActive, enable.
    // If already active and hits again, end shockwave mode bonus.
    return H.FOUR_OF_A_KIND;
  }
  if (hasRankCountPattern(rankCounts, [2, 3])) return H.FULL_HOUSE;
  if (flush) return H.FLUSH;
  if (straight) return H.STRAIGHT;
  if (hasRankCountPattern(rankCounts, [1, 1, 3])) return H.THREE_OF_A_KIND;
  if (hasRankCountPattern(rankCounts, [1, 2, 2])) return H.TWO_PAIR;

  const pairRank = findRankWithCount(rankCounts, 2);
  if (pairRank !== undefined && pairRank >= 11) return H.JACKS_OR_BETTER;

  return H.HIGH_CARD;
}
