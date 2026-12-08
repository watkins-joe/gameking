import { describe, expect, it } from "vitest";
import { DEUCES_WILD_HAND_TYPES } from "./deucesWildConfig";
import {
  PICK_PAIRS_DEUCES_WILD_HAND_NAMES,
  PICK_PAIRS_DEUCES_WILD_HAND_TYPES,
  PICK_PAIRS_DEUCES_WILD_PAYOUTS_PER_BET,
} from "./pickPairsDeucesWildConfig";

const PAYTABLE_HANDS = [
  DEUCES_WILD_HAND_TYPES.ROYAL_FLUSH_NO_DEUCES,
  DEUCES_WILD_HAND_TYPES.FOUR_DEUCES_WITH_ACE,
  DEUCES_WILD_HAND_TYPES.FOUR_DEUCES,
  DEUCES_WILD_HAND_TYPES.ROYAL_FLUSH_WITH_DEUCES,
  PICK_PAIRS_DEUCES_WILD_HAND_TYPES.FIVE_OF_A_KIND,
  DEUCES_WILD_HAND_TYPES.STRAIGHT_FLUSH,
  DEUCES_WILD_HAND_TYPES.FOUR_OF_A_KIND,
  DEUCES_WILD_HAND_TYPES.FULL_HOUSE,
  DEUCES_WILD_HAND_TYPES.FLUSH,
  DEUCES_WILD_HAND_TYPES.STRAIGHT,
  DEUCES_WILD_HAND_TYPES.THREE_OF_A_KIND,
  PICK_PAIRS_DEUCES_WILD_HAND_TYPES.TWO_PAIR,
  PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES,
] as const;
const BETS = [1, 2, 3, 4, 5] as const;

describe("Pick a Pair Deuces Wild paytable", () => {
  it("matches the screenshot's rows and payouts for all bet sizes", () => {
    expect(Object.keys(PICK_PAIRS_DEUCES_WILD_HAND_NAMES)).toEqual(
      PAYTABLE_HANDS,
    );

    const expectedPayouts = [
      [200, 800, 400, 100, 50, 20, 9, 6, 4, 3, 2, 2, 1],
      [400, 1600, 800, 200, 100, 40, 18, 12, 8, 6, 4, 4, 2],
      [600, 2400, 1200, 300, 150, 60, 27, 18, 12, 9, 6, 6, 3],
      [800, 3200, 1600, 400, 200, 80, 36, 24, 16, 12, 8, 8, 4],
      [10000, 4000, 2000, 500, 250, 100, 45, 30, 20, 15, 10, 10, 5],
    ];

    for (const [index, bet] of BETS.entries()) {
      expect(
        PAYTABLE_HANDS.map(
          (hand) => PICK_PAIRS_DEUCES_WILD_PAYOUTS_PER_BET[bet][hand],
        ),
      ).toEqual(expectedPayouts[index]);
    }
  });
});
