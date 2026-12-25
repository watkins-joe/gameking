import { ACES_BONUS_HAND_TYPES } from "../config/acesBonus";
import {
  countRanks,
  findRankWithCount,
  getCardRanks,
  getCardSuits,
  hasRankCountPattern,
  isFlush,
  isFourAcesBonus,
  isRoyalFlush,
  isStraight,
  validateFiveCardHand,
} from "./handEvaluationUtils";

type AcesBonusHand =
  (typeof ACES_BONUS_HAND_TYPES)[keyof typeof ACES_BONUS_HAND_TYPES];
type AcesBonusResult = AcesBonusHand | "high_card";

export function evaluateAcesBonusHand(
  cardIds: readonly number[],
): AcesBonusResult {
  validateFiveCardHand(cardIds);

  const ranks = getCardRanks(cardIds);
  const suits = getCardSuits(cardIds);
  const rankCounts = countRanks(ranks);
  const flush = isFlush(suits);
  const straight = isStraight(ranks);
  const royalFlush = isRoyalFlush(ranks, suits);

  if (royalFlush) return ACES_BONUS_HAND_TYPES.ROYAL_FLUSH;
  if (flush && straight) return ACES_BONUS_HAND_TYPES.STRAIGHT_FLUSH;
  if (isFourAcesBonus(cardIds)) {
    return ACES_BONUS_HAND_TYPES.FOUR_ACES_ACE$X_OR_XACE$;
  }

  const quadRank = findRankWithCount(rankCounts, 4);
  if (quadRank === 14) return ACES_BONUS_HAND_TYPES.FOUR_ACES;
  if (quadRank !== undefined && quadRank >= 2 && quadRank <= 4) {
    return ACES_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS;
  }
  if (quadRank !== undefined && quadRank >= 5 && quadRank <= 13) {
    return ACES_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS;
  }

  if (hasRankCountPattern(rankCounts, [2, 3])) {
    return ACES_BONUS_HAND_TYPES.FULL_HOUSE;
  }
  if (flush) return ACES_BONUS_HAND_TYPES.FLUSH;
  if (straight) return ACES_BONUS_HAND_TYPES.STRAIGHT;
  if (hasRankCountPattern(rankCounts, [1, 1, 3])) {
    return ACES_BONUS_HAND_TYPES.THREE_OF_A_KIND;
  }
  if (hasRankCountPattern(rankCounts, [1, 2, 2])) {
    return ACES_BONUS_HAND_TYPES.TWO_PAIR;
  }

  const pairRank = findRankWithCount(rankCounts, 2);
  if (pairRank !== undefined && pairRank >= 11) {
    return ACES_BONUS_HAND_TYPES.JACKS_OR_BETTER;
  }
  return "high_card";
}
