import { HAND_TYPES } from "../config/gameConfig";
import { PICK_PAIRS_HAND_TYPES } from "../config/pickPairsConfig";
import { evaluateHand } from "./evaluateHands";
import { countRanks, getCardRanks } from "./handEvaluationUtils";

export function evaluatePickPairsDoubleDoubleBonusHand(
  cardIds: readonly number[],
): string {
  const rank = evaluateHand(cardIds);
  if (rank !== HAND_TYPES.HIGH_CARD) return rank;

  const rankCounts = countRanks(getCardRanks(cardIds));

  const qualifyingPair = [...rankCounts].some(
    ([cardRank, count]) => count === 2 && (cardRank === 9 || cardRank === 10),
  );
  return qualifyingPair
    ? PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS
    : rank;
}
