import {
  ACES_AND_FACES_DDB_HAND_TYPES,
  type AcesAndFacesDDBHand,
} from "../config/acesAndFacesDDB";
import { HAND_TYPES } from "../config/gameConfig";
import {
  countRanks,
  findRankWithCount,
  getCardRanks,
  getCardSuits,
  hasRankCountPattern,
  isFlush,
  isFourAcesWithAnyJQK,
  isFourJQKsWithJQKA,
  isRoyalFlush,
  isStraight,
  validateFiveCardHand,
} from "./handEvaluationUtils";

export function evaluateAcesAndFacesDDBHand(
  cardIds: readonly number[],
): AcesAndFacesDDBHand | typeof HAND_TYPES.HIGH_CARD {
  validateFiveCardHand(cardIds);

  const ranks = getCardRanks(cardIds);
  const suits = getCardSuits(cardIds);
  const rankCounts = countRanks(ranks);
  const flush = isFlush(suits);
  const straight = isStraight(ranks);
  const royalFlush = isRoyalFlush(ranks, suits);

  if (royalFlush) return ACES_AND_FACES_DDB_HAND_TYPES.ROYAL_FLUSH;
  if (flush && straight) return ACES_AND_FACES_DDB_HAND_TYPES.STRAIGHT_FLUSH;

  const quadRank = findRankWithCount(rankCounts, 4);

  // 4 ACES W/ ANY J Q K
  if (isFourAcesWithAnyJQK(quadRank, rankCounts))
    return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_ACES_WITH_ANY_JACK_QUEEN_KING;

  // 4 Js, Qs, Ks W/ ANY J,Q,K,A
  if (isFourJQKsWithJQKA(quadRank, rankCounts)) {
    return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_JACKS_QUEENS_KINGS_WITH_ANY_JACK_QUEEN_KING_ACE;
  }

  if (quadRank === 14) return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_ACES;

  if (quadRank !== undefined && quadRank >= 11 && quadRank <= 13) {
    return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_JACKS_QUEENS_KINGS;
  }
  if (quadRank !== undefined && quadRank >= 2 && quadRank <= 10) {
    return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_TWOS_THRU_TENS;
  }

  if (hasRankCountPattern(rankCounts, [2, 3])) {
    return ACES_AND_FACES_DDB_HAND_TYPES.FULL_HOUSE;
  }
  if (flush) return ACES_AND_FACES_DDB_HAND_TYPES.FLUSH;
  if (straight) return ACES_AND_FACES_DDB_HAND_TYPES.STRAIGHT;
  if (hasRankCountPattern(rankCounts, [1, 1, 3])) {
    return ACES_AND_FACES_DDB_HAND_TYPES.THREE_OF_A_KIND;
  }
  if (hasRankCountPattern(rankCounts, [1, 2, 2])) {
    return ACES_AND_FACES_DDB_HAND_TYPES.TWO_PAIR;
  }

  const pairRank = findRankWithCount(rankCounts, 2);
  if (pairRank !== undefined && pairRank >= 11) {
    return ACES_AND_FACES_DDB_HAND_TYPES.JACKS_OR_BETTER;
  }
  return "high_card";
}
