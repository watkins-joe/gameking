import { HAND_TYPES } from "../config/gameConfig";
import {
  ROYAL_ACES_BONUS_HAND_TYPES,
  type RoyalAcesBonusHand,
} from "../config/royalAcesBonus";
import { evaluateHand } from "./evaluateHands";
import { countRanks, findRankWithCount, getCardRanks } from "./handEvaluationUtils";

export function evaluateRoyalAcesBonusHand(
  cardIds: readonly number[],
): RoyalAcesBonusHand | typeof HAND_TYPES.HIGH_CARD {
  const hand = evaluateHand(cardIds);

  switch (hand) {
    case HAND_TYPES.ROYAL_FLUSH:
      return ROYAL_ACES_BONUS_HAND_TYPES.ROYAL_FLUSH;
    case HAND_TYPES.STRAIGHT_FLUSH:
      return ROYAL_ACES_BONUS_HAND_TYPES.STRAIGHT_FLUSH;
    case HAND_TYPES.FOUR_ACES:
    case HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR:
      return ROYAL_ACES_BONUS_HAND_TYPES.FOUR_ACES;
    case HAND_TYPES.FOUR_TWOS_THREE_FOURS:
    case HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR:
      return ROYAL_ACES_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS;
    case HAND_TYPES.FOUR_FIVES_THRU_KINGS:
      return ROYAL_ACES_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS;
    case HAND_TYPES.FULL_HOUSE:
      return ROYAL_ACES_BONUS_HAND_TYPES.FULL_HOUSE;
    case HAND_TYPES.FLUSH:
      return ROYAL_ACES_BONUS_HAND_TYPES.FLUSH;
    case HAND_TYPES.STRAIGHT:
      return ROYAL_ACES_BONUS_HAND_TYPES.STRAIGHT;
    case HAND_TYPES.THREE_OF_A_KIND:
      return ROYAL_ACES_BONUS_HAND_TYPES.THREE_OF_A_KIND;
    case HAND_TYPES.TWO_PAIR:
      return ROYAL_ACES_BONUS_HAND_TYPES.TWO_PAIR;
    case HAND_TYPES.JACKS_OR_BETTER:
      return findRankWithCount(countRanks(getCardRanks(cardIds)), 2) === 14
        ? ROYAL_ACES_BONUS_HAND_TYPES.PAIR_OF_ACES
        : HAND_TYPES.HIGH_CARD;
    case HAND_TYPES.HIGH_CARD:
      return HAND_TYPES.HIGH_CARD;
  }
}
