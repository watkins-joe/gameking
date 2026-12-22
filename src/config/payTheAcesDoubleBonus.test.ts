import { describe, expect, it } from "vitest";
import { BETTING_OPTIONS } from "./gameConfig";
import {
  PAY_THE_ACES_BONUS_HAND_NAMES,
  PAY_THE_ACES_BONUS_PAYOUTS_PER_BET,
  PAY_THE_ACES_HAND_NAMES,
  PAY_THE_ACES_PAYOUTS_PER_BET,
} from "./payTheAcesDoubleBonus";

describe("Pay the Aces Double Bonus paytables", () => {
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
