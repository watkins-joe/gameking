import { HAND_TYPES } from "../config/gameConfig";
import {
  PAY_THE_ACES_BONUS_HAND_TYPES,
  PAY_THE_ACES_HAND_TYPES,
  type PayTheAcesBonusHand,
  type PayTheAcesHand,
} from "../config/payTheAcesDoubleBonus";
import { evaluateHand } from "./evaluateHands";
import {
  countRanks,
  findRankWithCount,
  getCardRanks,
  validateFiveCardHand,
} from "./handEvaluationUtils";

export function evaluatePayTheAcesDoubleBonusHand(
  cardIds: readonly number[],
): PayTheAcesHand | typeof HAND_TYPES.HIGH_CARD {
  const hand = evaluateHand(cardIds);

  switch (hand) {
    case HAND_TYPES.ROYAL_FLUSH:
      return PAY_THE_ACES_HAND_TYPES.ROYAL_FLUSH;
    case HAND_TYPES.STRAIGHT_FLUSH:
      return PAY_THE_ACES_HAND_TYPES.STRAIGHT_FLUSH;
    case HAND_TYPES.FOUR_ACES:
    case HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR:
      return PAY_THE_ACES_HAND_TYPES.FOUR_ACES;
    case HAND_TYPES.FOUR_TWOS_THREE_FOURS:
    case HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR:
      return PAY_THE_ACES_HAND_TYPES.FOUR_TWOS_THREE_FOURS;
    case HAND_TYPES.FOUR_FIVES_THRU_KINGS:
      return PAY_THE_ACES_HAND_TYPES.FOUR_FIVES_THRU_KINGS;
    case HAND_TYPES.FULL_HOUSE:
      return PAY_THE_ACES_HAND_TYPES.FULL_HOUSE;
    case HAND_TYPES.FLUSH:
      return PAY_THE_ACES_HAND_TYPES.FLUSH;
    case HAND_TYPES.STRAIGHT:
      return PAY_THE_ACES_HAND_TYPES.STRAIGHT;
    case HAND_TYPES.THREE_OF_A_KIND:
      return PAY_THE_ACES_HAND_TYPES.THREE_OF_A_KIND;
    case HAND_TYPES.TWO_PAIR:
      return PAY_THE_ACES_HAND_TYPES.TWO_PAIR;
    case HAND_TYPES.JACKS_OR_BETTER:
      return PAY_THE_ACES_HAND_TYPES.PAIR;
    case HAND_TYPES.HIGH_CARD: {
      const rankCounts = countRanks(getCardRanks(cardIds));
      return findRankWithCount(rankCounts, 2) === undefined
        ? HAND_TYPES.HIGH_CARD
        : PAY_THE_ACES_HAND_TYPES.PAIR;
    }
  }
}

export function evaluatePayTheAcesDoubleBonusInitialBonus(
  cardIds: readonly number[],
): PayTheAcesBonusHand | null {
  validateFiveCardHand(cardIds);

  const ranks = getCardRanks(cardIds);
  if (ranks.some((rank) => rank >= 11 && rank <= 13)) return null;

  const aceCount = ranks.filter((rank) => rank === 14).length;
  switch (aceCount) {
    case 4:
      return PAY_THE_ACES_BONUS_HAND_TYPES.FOUR_ACES_NO_FACES;
    case 3:
      return PAY_THE_ACES_BONUS_HAND_TYPES.THREE_ACES_NO_FACES;
    case 2:
      return PAY_THE_ACES_BONUS_HAND_TYPES.TWO_ACES_NO_FACES;
    case 1:
      return PAY_THE_ACES_BONUS_HAND_TYPES.ONE_ACE_NO_FACES;
    default:
      return null;
  }
}
