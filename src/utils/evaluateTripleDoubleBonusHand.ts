import {
  TRIPLE_DOUBLE_BONUS_HAND_TYPES,
  type TripleDoubleBonusHand,
} from "../config/tripleDoubleBonus";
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
): TripleDoubleBonusHand {
  validateFiveCardHand(cardIds);

  const ranks = getCardRanks(cardIds);
  const suits = getCardSuits(cardIds);
  const rankCounts = countRanks(ranks);

  const flush = isFlush(suits);
  const straight = isStraight(ranks);
  const royalFlush = isRoyalFlush(ranks, suits);
  const quadRank = findRankWithCount(rankCounts, 4);
  const kickerRank = findRankWithCount(rankCounts, 1);

  if (royalFlush) return TRIPLE_DOUBLE_BONUS_HAND_TYPES.ROYAL_FLUSH;
  if (
    quadRank === 14 &&
    kickerRank !== undefined &&
    [2, 3, 4].includes(kickerRank)
  ) {
    return TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR;
  }
  if (quadRank === 14) return TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_ACES;
  if (
    quadRank !== undefined &&
    [2, 3, 4].includes(quadRank) &&
    kickerRank !== undefined
  ) {
    return [2, 3, 4, 14].includes(kickerRank)
      ? TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR
      : TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS;
  }
  if (quadRank !== undefined && quadRank >= 5 && quadRank <= 13) {
    return TRIPLE_DOUBLE_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS;
  }
  if (flush && straight) return TRIPLE_DOUBLE_BONUS_HAND_TYPES.STRAIGHT_FLUSH;
  if (hasRankCountPattern(rankCounts, [2, 3]))
    return TRIPLE_DOUBLE_BONUS_HAND_TYPES.FULL_HOUSE;
  if (flush) return TRIPLE_DOUBLE_BONUS_HAND_TYPES.FLUSH;
  if (straight) return TRIPLE_DOUBLE_BONUS_HAND_TYPES.STRAIGHT;
  if (hasRankCountPattern(rankCounts, [1, 1, 3])) {
    return TRIPLE_DOUBLE_BONUS_HAND_TYPES.THREE_OF_A_KIND;
  }
  if (hasRankCountPattern(rankCounts, [1, 2, 2])) {
    return TRIPLE_DOUBLE_BONUS_HAND_TYPES.TWO_PAIR;
  }
  const pairRank = findRankWithCount(rankCounts, 2);
  if (pairRank !== undefined && pairRank >= 11) {
    return TRIPLE_DOUBLE_BONUS_HAND_TYPES.JACKS_OR_BETTER;
  }
  return TRIPLE_DOUBLE_BONUS_HAND_TYPES.HIGH_CARD;
}
