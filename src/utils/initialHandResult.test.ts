import { describe, expect, it } from "vitest";
import { GAMES } from "../config/games";
import { HAND_TYPES } from "../config/gameConfig";
import { PICK_PAIRS_HAND_TYPES } from "../config/pickPairsConfig";
import { ACES_BONUS_HAND_TYPES } from "../config/acesBonus";
import {
  getInitialBonusResult,
  getInitialHandResult,
} from "./initialHandResult";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("getInitialHandResult", () => {
  it("uses the game's initial evaluator for a four-card Pick a Pair view", () => {
    const result = getInitialHandResult(
      GAMES["pick-a-pair-double-double-bonus"],
      [card(0, 9), card(1, 9), card(2, 4), card(3, 7)],
      1,
    );

    expect(result).toEqual({
      rank: PICK_PAIRS_HAND_TYPES.PAIR_OF_NINES_OR_TENS,
      title: "PAIR OF 9s OR 10s",
      payoutCredits: 1,
    });
  });

  it("uses the game's initial evaluator for a five-card draw hand", () => {
    const result = getInitialHandResult(
      GAMES["double-double-bonus"],
      [card(0, 11), card(1, 11), card(2, 4), card(3, 7), card(0, 9)],
      1,
    );

    expect(result?.rank).toBe(HAND_TYPES.JACKS_OR_BETTER);
  });

  it("returns no result for a losing initial hand", () => {
    const result = getInitialHandResult(
      GAMES["double-double-bonus"],
      [card(0, 2), card(1, 4), card(2, 6), card(3, 8), card(0, 10)],
      1,
    );

    expect(result).toBeNull();
  });

  it("evaluates a dealt Aces Bonus hand before holds", () => {
    const result = getInitialHandResult(
      GAMES["aces-bonus"],
      [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 7)],
      1,
    );

    expect(result).toEqual({
      rank: ACES_BONUS_HAND_TYPES.FOUR_ACES_ACE$X_OR_XACE$,
      title: "4 ACES: ACE$- OR -ACE$",
      payoutCredits: 500,
    });
  });

  it("scales a Pay the Aces initial bonus by the bet", () => {
    const result = getInitialBonusResult(
      GAMES["pay-the-aces-double-bonus"],
      [card(0, 14), card(1, 14), card(2, 14), card(3, 2), card(0, 7)],
      5,
    );

    expect(result).toEqual({
      rank: "three_aces_no_faces",
      title: "THREE ACES NO FACES DEALT",
      payoutCredits: 250,
    });
  });
});
