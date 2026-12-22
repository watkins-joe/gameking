import { describe, expect, it } from "vitest";
import { HAND_TYPES } from "../config/gameConfig";
import {
  PAY_THE_ACES_BONUS_HAND_TYPES,
  PAY_THE_ACES_HAND_TYPES,
} from "../config/payTheAcesDoubleBonus";
import {
  evaluatePayTheAcesDoubleBonusHand,
  evaluatePayTheAcesDoubleBonusInitialBonus,
} from "./evaluatePayTheAcesDoubleBonusHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluatePayTheAcesDoubleBonusHand", () => {
  it("classifies any pair as a paying pair", () => {
    expect(
      evaluatePayTheAcesDoubleBonusHand([
        card(0, 2),
        card(1, 2),
        card(2, 5),
        card(3, 8),
        card(0, 10),
      ]),
    ).toBe(PAY_THE_ACES_HAND_TYPES.PAIR);
  });

  it("maps four aces with a qualifying kicker to four aces", () => {
    expect(
      evaluatePayTheAcesDoubleBonusHand([
        card(0, 14),
        card(1, 14),
        card(2, 14),
        card(3, 14),
        card(0, 2),
      ]),
    ).toBe(PAY_THE_ACES_HAND_TYPES.FOUR_ACES);
  });

  it("keeps a no-pair hand nonpaying", () => {
    expect(
      evaluatePayTheAcesDoubleBonusHand([
        card(0, 2),
        card(1, 4),
        card(2, 6),
        card(3, 8),
        card(0, 10),
      ]),
    ).toBe(HAND_TYPES.HIGH_CARD);
  });
});

describe("evaluatePayTheAcesDoubleBonusInitialBonus", () => {
  it.each([
    {
      name: "four aces",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 7)],
      expected: PAY_THE_ACES_BONUS_HAND_TYPES.FOUR_ACES_NO_FACES,
    },
    {
      name: "three aces",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 2), card(0, 7)],
      expected: PAY_THE_ACES_BONUS_HAND_TYPES.THREE_ACES_NO_FACES,
    },
    {
      name: "two aces",
      cards: [card(0, 14), card(1, 14), card(2, 2), card(3, 5), card(0, 7)],
      expected: PAY_THE_ACES_BONUS_HAND_TYPES.TWO_ACES_NO_FACES,
    },
    {
      name: "one ace",
      cards: [card(0, 14), card(1, 2), card(2, 5), card(3, 7), card(0, 9)],
      expected: PAY_THE_ACES_BONUS_HAND_TYPES.ONE_ACE_NO_FACES,
    },
  ])("awards the $name bonus when no face cards are dealt", ({ cards, expected }) => {
    expect(evaluatePayTheAcesDoubleBonusInitialBonus(cards)).toBe(expected);
  });

  it.each([11, 12, 13])(
    "does not award an ace bonus when a rank-%i face card is dealt",
    (faceRank) => {
      expect(
        evaluatePayTheAcesDoubleBonusInitialBonus([
          card(0, 14),
          card(1, 14),
          card(2, 2),
          card(3, 5),
          card(0, faceRank),
        ]),
      ).toBeNull();
    },
  );

  it("does not award a bonus without aces", () => {
    expect(
      evaluatePayTheAcesDoubleBonusInitialBonus([
        card(0, 2),
        card(1, 4),
        card(2, 6),
        card(3, 8),
        card(0, 10),
      ]),
    ).toBeNull();
  });
});
