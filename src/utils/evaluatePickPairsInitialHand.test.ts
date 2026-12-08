import { describe, expect, it } from "vitest";
import { DEUCES_WILD_HAND_TYPES } from "../config/deucesWildConfig";
import { HAND_TYPES } from "../config/gameConfig";
import {
  PICK_PAIRS_DEUCES_WILD_HAND_TYPES,
} from "../config/pickPairsDeucesWildConfig";
import { PICK_PAIRS_HAND_TYPES } from "../config/pickPairsConfig";
import { evaluatePickPairsInitialHand } from "./evaluatePickPairsInitialHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluatePickPairsInitialHand", () => {
  it("recognizes a pair of 9s or 10s among the four exposed DDB cards", () => {
    const cards = [
      card(0, 9),
      card(1, 9),
      card(2, 4),
      card(3, 7),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBe(PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS);
  });

  it("returns no initial win for a non-qualifying DDB pair", () => {
    const cards = [
      card(0, 8),
      card(1, 8),
      card(2, 4),
      card(3, 7),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBeNull();
  });

  it("recognizes made DDB hands formed by the four exposed cards", () => {
    const cards = [
      card(0, 9),
      card(1, 9),
      card(2, 10),
      card(3, 10),
    ];

    expect(
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        cards,
      ),
    ).toBe(HAND_TYPES.TWO_PAIR);
  });

  it("recognizes Deuces Wild pairs, wild-assisted pairs, and four deuces", () => {
    const pairOfAces = [
      card(0, 14),
      card(1, 14),
      card(2, 5),
      card(3, 8),
    ];
    const wildPair = [0, card(1, 3), card(2, 6), card(3, 9)];

    expect(
      evaluatePickPairsInitialHand("pick-a-pair-deuces-wild", pairOfAces),
    ).toBe(PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES);
    expect(
      evaluatePickPairsInitialHand("pick-a-pair-deuces-wild", wildPair),
    ).toBe(PICK_PAIRS_DEUCES_WILD_HAND_TYPES.PAIR_OF_ACES);
    expect(
      evaluatePickPairsInitialHand("pick-a-pair-deuces-wild", [0, 13, 26, 39]),
    ).toBe(DEUCES_WILD_HAND_TYPES.FOUR_DEUCES);
  });

  it("rejects incomplete or duplicate initial views", () => {
    expect(() =>
      evaluatePickPairsInitialHand("pick-a-pair-double-double-bonus", [0, 1, 2]),
    ).toThrow(RangeError);
    expect(() =>
      evaluatePickPairsInitialHand(
        "pick-a-pair-double-double-bonus",
        [0, 1, 2, 2],
      ),
    ).toThrow("An initial Pick a Pair view cannot contain duplicate cards.");
  });
});
