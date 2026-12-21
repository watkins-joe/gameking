import { ACES_BONUS_HAND_TYPES } from "../config/acesBonus";
import {
  countRanks,
  getCardRanks,
  getCardSuits,
  isFlush,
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

  // TODO: Return the highest matching Aces Bonus category using the payoff table.
  void rankCounts;
  void flush;
  void straight;
  void royalFlush;
  throw new Error("Aces Bonus hand evaluation is not implemented.");
}
