import { describe, expect, it } from "vitest";
import { HAND_TYPES } from "./gameConfig";
import {
  PICK_PAIRS_HAND_NAMES,
  PICK_PAIRS_HAND_TYPES,
  PICK_PAIRS_PAYOUTS_PER_BET,
} from "./pickPairsConfig";

const PAYTABLE_HANDS = [
  HAND_TYPES.ROYAL_FLUSH,
  HAND_TYPES.STRAIGHT_FLUSH,
  HAND_TYPES.FOUR_ACES_WITH_ANY_TWO_THREE_FOUR,
  HAND_TYPES.FOUR_TWOS_THREE_FOURS_WITH_ACE_TWO_THREE_FOUR,
  HAND_TYPES.FOUR_ACES,
  HAND_TYPES.FOUR_TWOS_THREE_FOURS,
  HAND_TYPES.FOUR_FIVES_THRU_KINGS,
  HAND_TYPES.FULL_HOUSE,
  HAND_TYPES.FLUSH,
  HAND_TYPES.STRAIGHT,
  HAND_TYPES.THREE_OF_A_KIND,
  HAND_TYPES.TWO_PAIR,
  HAND_TYPES.JACKS_OR_BETTER,
  PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS,
] as const;
const BETS = [1, 2, 3, 4, 5] as const;

describe("Pick a Pair Double Double Bonus paytable", () => {
  it("keeps the screenshot's hand order and payouts for all bet sizes", () => {
    expect(Object.keys(PICK_PAIRS_HAND_NAMES)).toEqual(PAYTABLE_HANDS);

    const expectedPayouts = [
      [200, 200, 800, 400, 400, 200, 100, 20, 16, 12, 5, 3, 2, 1],
      [400, 400, 1600, 800, 800, 400, 200, 40, 32, 24, 10, 6, 4, 2],
      [600, 600, 2400, 1200, 1200, 600, 300, 60, 48, 36, 15, 9, 6, 3],
      [800, 800, 3200, 1600, 1600, 800, 400, 80, 64, 48, 20, 12, 8, 4],
      [10000, 1000, 4000, 2000, 2000, 1000, 500, 100, 80, 60, 25, 15, 10, 5],
    ];

    for (const [index, bet] of BETS.entries()) {
      expect(
        PAYTABLE_HANDS.map((hand) => PICK_PAIRS_PAYOUTS_PER_BET[bet][hand]),
      ).toEqual(expectedPayouts[index]);
    }
  });
});
