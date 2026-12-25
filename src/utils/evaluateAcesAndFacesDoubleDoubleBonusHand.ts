import {
  ACES_AND_FACES_DDB_HAND_TYPES,
  type AcesAndFacesHand,
} from "../config/acesAndFacesDDB";
import { HAND_TYPES } from "../config/gameConfig";
import { evaluateHand } from "./evaluateHands";

export function evaluateAcesAndFacesDoubleDoubleBonusHand(
  cardIds: readonly number[],
): AcesAndFacesHand | typeof HAND_TYPES.HIGH_CARD {
  const hand = evaluateHand(cardIds);

  switch (hand) {
    case HAND_TYPES.ROYAL_FLUSH:
      return ACES_AND_FACES_DDB_HAND_TYPES.ROYAL_FLUSH;
    case HAND_TYPES.STRAIGHT_FLUSH:
      return ACES_AND_FACES_DDB_HAND_TYPES.STRAIGHT_FLUSH;
    case HAND_TYPES.FOUR_ACES:
    case HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR:
      return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_ACES;
    case HAND_TYPES.FOUR_TWOS_THREE_FOURS:
    case HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR:
      return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_TWOS_THREE_FOURS;
    case HAND_TYPES.FOUR_FIVES_THRU_KINGS:
      return ACES_AND_FACES_DDB_HAND_TYPES.FOUR_FIVES_THRU_KINGS;
    case HAND_TYPES.FULL_HOUSE:
      return ACES_AND_FACES_DDB_HAND_TYPES.FULL_HOUSE;
    case HAND_TYPES.FLUSH:
      return ACES_AND_FACES_DDB_HAND_TYPES.FLUSH;
    case HAND_TYPES.STRAIGHT:
      return ACES_AND_FACES_DDB_HAND_TYPES.STRAIGHT;
    case HAND_TYPES.THREE_OF_A_KIND:
      return ACES_AND_FACES_DDB_HAND_TYPES.THREE_OF_A_KIND;
    case HAND_TYPES.TWO_PAIR:
      return ACES_AND_FACES_DDB_HAND_TYPES.TWO_PAIR;
    case HAND_TYPES.JACKS_OR_BETTER:
      return ACES_AND_FACES_DDB_HAND_TYPES.PAIR;
    case HAND_TYPES.HIGH_CARD: {
      return HAND_TYPES.HIGH_CARD;
    }
  }
}
