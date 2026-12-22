import { describe, expect, it } from "vitest";
import {
  BETTING_OPTIONS,
  HAND_DISPLAY_NAMES,
  HAND_TYPES,
} from "./gameConfig";
import {
  PAY_THE_ACES_BONUS_HAND_NAMES,
  PAY_THE_ACES_BONUS_PAYOUTS_PER_BET,
  PAY_THE_ACES_HAND_NAMES,
  PAY_THE_ACES_HAND_TYPES,
  PAY_THE_ACES_PAYOUTS_PER_BET,
} from "./payTheAcesDoubleBonus";

describe("Pay the Aces Double Bonus paytables", () => {
  it("uses the shared hand labels for standard poker categories", () => {
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.ROYAL_FLUSH]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.ROYAL_FLUSH],
    );
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.STRAIGHT_FLUSH]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.STRAIGHT_FLUSH],
    );
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.FOUR_ACES]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.FOUR_ACES],
    );
    expect(
      PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.FOUR_TWOS_THREE_FOURS],
    ).toBe(HAND_DISPLAY_NAMES[HAND_TYPES.FOUR_TWOS_THREE_FOURS]);
    expect(
      PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.FOUR_FIVES_THRU_KINGS],
    ).toBe(HAND_DISPLAY_NAMES[HAND_TYPES.FOUR_FIVES_THRU_KINGS]);
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.FULL_HOUSE]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.FULL_HOUSE],
    );
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.FLUSH]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.FLUSH],
    );
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.STRAIGHT]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.STRAIGHT],
    );
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.THREE_OF_A_KIND]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.THREE_OF_A_KIND],
    );
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.TWO_PAIR]).toBe(
      HAND_DISPLAY_NAMES[HAND_TYPES.TWO_PAIR],
    );
    expect(PAY_THE_ACES_HAND_NAMES[PAY_THE_ACES_HAND_TYPES.PAIR]).toBe("PAIR");
  });

  it("scales each normal payout linearly with the coin bet", () => {
    const oneCoinPayouts = [800, 50, 80, 40, 25, 8, 5, 4, 2, 1, 1];
    expect(Object.values(PAY_THE_ACES_HAND_NAMES)).toHaveLength(
      oneCoinPayouts.length,
    );

    for (const bet of BETTING_OPTIONS) {
      expect(Object.values(PAY_THE_ACES_PAYOUTS_PER_BET[bet])).toEqual(
        oneCoinPayouts.map((payout) => payout * bet),
      );
    }
  });

  it("scales each initial bonus payout linearly with the coin bet", () => {
    const oneCoinPayouts = [500, 50, 2, 1];
    expect(Object.values(PAY_THE_ACES_BONUS_HAND_NAMES)).toHaveLength(
      oneCoinPayouts.length,
    );

    for (const bet of BETTING_OPTIONS) {
      expect(
        Object.values(PAY_THE_ACES_BONUS_PAYOUTS_PER_BET[bet]),
      ).toEqual(oneCoinPayouts.map((payout) => payout * bet));
    }
  });
});
