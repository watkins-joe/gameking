import { DEUCES_WILD_HAND_TYPES } from "../config/deucesWildConfig";
import { PICK_PAIRS_DEUCES_WILD_HAND_TYPES } from "../config/pickPairsDeucesWildConfig";
import { evaluateDeucesWildHand } from "./evaluateDeucesWildHand";

const HIGH_CARD = "high_card";

export function evaluatePickPairsDeucesWildHand(
  cardIds: readonly number[],
): string {
  const rank = evaluateDeucesWildHand(cardIds);

  switch (rank) {
    case DEUCES_WILD_HAND_TYPES.FIVE_ACES:
    case DEUCES_WILD_HAND_TYPES.FIVE_THREES_FOURS_FIVES:
    case DEUCES_WILD_HAND_TYPES.FIVE_SIXES_THRU_KINGS:
      return PICK_PAIRS_DEUCES_WILD_HAND_TYPES.FIVE_OF_A_KIND;
    case HIGH_CARD:
      return getLowPairRank(cardIds);
    default:
      return rank;
  }
}

function getLowPairRank(cardIds: readonly number[]): string {
  const rankCounts = new Map<number, number>();
  let wildCount = 0;
  for (const cardId of cardIds) {
    const rank = (cardId % 13) + 2;
    if (rank === 2) {
      wildCount += 1;
      continue;
    }
    rankCounts.set(rank, (rankCounts.get(rank) ?? 0) + 1);
  }

  const pairCount = [...rankCounts.values()].filter((count) => count === 2).length;
  if (pairCount > 1) return PICK_PAIRS_DEUCES_WILD_HAND_TYPES.TWO_PAIR;
  if ((rankCounts.get(14) ?? 0) + wildCount >= 2) {
    return PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES;
  }
  return HIGH_CARD;
}
