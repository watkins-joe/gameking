import { describe, expect, it } from "vitest";
import { BETTING_OPTIONS } from "./gameConfig";
import {
  ROYAL_ACES_BONUS_HAND_NAMES,
  ROYAL_ACES_BONUS_HAND_TYPES,
  ROYAL_ACES_PAYOUTS_PER_BET,
} from "./royalAcesBonus";

describe("Royal Aces Bonus paytable", () => {
  it("uses the paytable hands in screenshot order", () => {
    expect(Object.keys(ROYAL_ACES_BONUS_HAND_NAMES)).toEqual([
      ROYAL_ACES_BONUS_HAND_TYPES.ROYAL_FLUSH,
      ROYAL_ACES_BONUS_HAND_TYPES.STRAIGHT_FLUSH,
      ROYAL_ACES_BONUS_HAND_TYPES.FOUR_ACES,
      ROYAL_ACES_BONUS_HAND_TYPES.FOUR_TWOS_THREE_FOURS,
      ROYAL_ACES_BONUS_HAND_TYPES.FOUR_FIVES_THRU_KINGS,
      ROYAL_ACES_BONUS_HAND_TYPES.FULL_HOUSE,
      ROYAL_ACES_BONUS_HAND_TYPES.FLUSH,
      ROYAL_ACES_BONUS_HAND_TYPES.STRAIGHT,
      ROYAL_ACES_BONUS_HAND_TYPES.THREE_OF_A_KIND,
      ROYAL_ACES_BONUS_HAND_TYPES.TWO_PAIR,
      ROYAL_ACES_BONUS_HAND_TYPES.PAIR_OF_ACES,
    ]);
  });

  it("matches the screenshot payouts for all five bets", () => {
    const expectedPayouts = [
      [250, 100, 800, 80, 50, 9, 6, 4, 3, 1, 1],
      [500, 200, 1600, 160, 100, 18, 12, 8, 6, 2, 2],
      [750, 300, 2400, 240, 150, 27, 18, 12, 9, 3, 3],
      [1000, 400, 3200, 320, 200, 36, 24, 16, 12, 4, 4],
      [4000, 500, 4000, 400, 250, 45, 30, 20, 15, 5, 5],
    ];

    for (const [index, bet] of BETTING_OPTIONS.entries()) {
      expect(Object.values(ROYAL_ACES_PAYOUTS_PER_BET[bet])).toEqual(
        expectedPayouts[index],
      );
    }
  });
});
