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

export { isFlush, isStraight } from "./handEvaluationUtils";

export function evaluateTripleDoubleBonusHand(
  cardIds: readonly number[],
): HandType {
  validateFiveCardHand(cardIds);

  const ranks = getCardRanks(cardIds);
  const suits = getCardSuits(cardIds);
  const rankCounts = countRanks(ranks);

  const flush = isFlush(suits);
  const straight = isStraight(ranks);
  const royalFlush = isRoyalFlush(ranks, suits);
  const quadRank = findRankWithCount(rankCounts, 4);
  const kickerRank = findRankWithCount(rankCounts, 1);

  if (royalFlush) return H.ROYAL_FLUSH;
  if (
    quadRank === 14 &&
    kickerRank !== undefined &&
    [2, 3, 4].includes(kickerRank)
  ) {
    return H.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR;
  }
  if (quadRank === 14) return H.FOUR_ACES;
  if (
    quadRank !== undefined &&
    [2, 3, 4].includes(quadRank) &&
    kickerRank !== undefined
  ) {
    return [2, 3, 4, 14].includes(kickerRank)
      ? H.FOUR_TWOS_THREES_FOURS_WITH_ACE_TWO_THREE_FOUR
      : H.FOUR_TWOS_THREES_FOURS;
  }
  if (quadRank !== undefined && quadRank >= 5 && quadRank <= 13) {
    return H.FOUR_FIVES_THRU_KINGS;
  }
  if (flush && straight) return H.STRAIGHT_FLUSH;
  if (hasRankCountPattern(rankCounts, [2, 3])) return H.FULL_HOUSE;
  if (flush) return H.FLUSH;
  if (straight) return H.STRAIGHT;
  if (hasRankCountPattern(rankCounts, [1, 1, 3])) {
    return H.THREE_OF_A_KIND;
  }
  if (hasRankCountPattern(rankCounts, [1, 2, 2])) {
    return H.TWO_PAIR;
  }
  const pairRank = findRankWithCount(rankCounts, 2);
  if (pairRank !== undefined && pairRank >= 11) {
    return H.JACKS_OR_BETTER;
  }
  return H.HIGH_CARD;
}
