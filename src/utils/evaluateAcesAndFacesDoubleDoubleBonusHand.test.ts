import { describe, expect, it } from "vitest";
import { ACES_AND_FACES_DDB_HAND_TYPES as HAND } from "../config/acesAndFacesDDB";
import { evaluateAcesAndFacesDDBHand } from "./evaluateAcesAndFacesDoubleDoubleBonusHand";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("evaluateAcesAndFacesDDBHand", () => {
  it.each([
    {
      name: "royal flush",
      cards: [10, 11, 12, 13, 14].map((rank) => card(0, rank)),
      expected: HAND.ROYAL_FLUSH,
    },
    {
      name: "straight flush",
      cards: [5, 6, 7, 8, 9].map((rank) => card(1, rank)),
      expected: HAND.STRAIGHT_FLUSH,
    },
    {
      name: "four aces w/ any jack, queen, king",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 13)],
      expected: HAND.FOUR_ACES_WITH_ANY_JACK_QUEEN_KING,
    },
    {
      name: "four aces w/ any jack, queen, king",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 12)],
      expected: HAND.FOUR_ACES_WITH_ANY_JACK_QUEEN_KING,
    },
    {
      name: "four aces w/ any jack, queen, king",
      cards: [card(0, 14), card(1, 14), card(2, 14), card(3, 14), card(0, 11)],
      expected: HAND.FOUR_ACES_WITH_ANY_JACK_QUEEN_KING,
    },
    {
      name: "four jacks, queens, kings w/ any jack, queen, king, ace",
      cards: [card(0, 13), card(1, 13), card(2, 13), card(3, 13), card(0, 14)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS_WITH_ANY_JACK_QUEEN_KING_ACE,
    },
    {
      name: "four jacks, queens, kings w/ any jack, queen, king, ace",
      cards: [card(0, 12), card(1, 12), card(2, 12), card(3, 12), card(0, 13)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS_WITH_ANY_JACK_QUEEN_KING_ACE,
    },
    {
      name: "four jacks, queens, kings w/ any jack, queen, king, ace",
      cards: [card(0, 11), card(1, 11), card(2, 11), card(3, 11), card(0, 12)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS_WITH_ANY_JACK_QUEEN_KING_ACE,
    },
    {
      name: "four jacks, queens, kings w/ any jack, queen, king, ace, nonconsecutive",
      cards: [card(0, 11), card(1, 11), card(0, 12), card(3, 11), card(2, 11)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS_WITH_ANY_JACK_QUEEN_KING_ACE,
    },
    {
      name: "four jacks, queens, kings",
      cards: [card(0, 13), card(1, 13), card(2, 13), card(3, 13), card(3, 4)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS,
    },
    {
      name: "four jacks, queens, kings",
      cards: [card(0, 12), card(1, 12), card(2, 12), card(3, 12), card(3, 2)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS,
    },
    {
      name: "four jacks, queens, kings",
      cards: [card(0, 11), card(1, 11), card(2, 11), card(3, 11), card(3, 4)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS,
    },
    {
      name: "four jacks, queens, kings, nonconsecutive",
      cards: [card(0, 11), card(1, 11), card(3, 11), card(2, 2), card(2, 11)],
      expected: HAND.FOUR_JACKS_QUEENS_KINGS,
    },
    {
      name: "four aces in nonconsecutive positions",
      cards: [card(0, 14), card(1, 14), card(0, 7), card(2, 14), card(3, 14)],
      expected: HAND.FOUR_ACES,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 2), card(1, 2), card(2, 2), card(3, 2), card(0, 7)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 3), card(1, 3), card(2, 3), card(3, 3), card(0, 7)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 4), card(1, 4), card(2, 4), card(3, 4), card(0, 7)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 5), card(1, 5), card(2, 5), card(3, 5), card(0, 7)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 6), card(1, 6), card(2, 6), card(3, 6), card(0, 11)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 7), card(1, 7), card(2, 7), card(3, 7), card(0, 10)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 8), card(1, 8), card(2, 8), card(3, 8), card(0, 7)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "four twos thru 10s",
      cards: [card(0, 9), card(1, 9), card(2, 9), card(3, 9), card(0, 7)],
      expected: HAND.FOUR_TWOS_THRU_TENS,
    },
    {
      name: "full house",
      cards: [card(0, 10), card(1, 10), card(2, 10), card(0, 4), card(1, 4)],
      expected: HAND.FULL_HOUSE,
    },
    {
      name: "flush",
      cards: [2, 4, 7, 9, 11].map((rank) => card(0, rank)),
      expected: HAND.FLUSH,
    },
    {
      name: "ace-low straight",
      cards: [card(0, 14), card(1, 2), card(2, 3), card(3, 4), card(0, 5)],
      expected: HAND.STRAIGHT,
    },
    {
      name: "three of a kind",
      cards: [card(0, 12), card(1, 12), card(2, 12), card(3, 2), card(0, 7)],
      expected: HAND.THREE_OF_A_KIND,
    },
    {
      name: "two pair",
      cards: [card(0, 14), card(1, 14), card(2, 9), card(3, 9), card(0, 5)],
      expected: HAND.TWO_PAIR,
    },
    {
      name: "jacks or better",
      cards: [card(0, 11), card(1, 11), card(2, 2), card(3, 5), card(0, 9)],
      expected: HAND.JACKS_OR_BETTER,
    },
    {
      name: "high card",
      cards: [card(0, 2), card(1, 4), card(2, 6), card(3, 8), card(0, 10)],
      expected: "high_card",
    },
  ])("recognizes $name", ({ cards, expected }) => {
    expect(evaluateAcesAndFacesDDBHand(cards)).toBe(expected);
  });

  it("rejects malformed hands", () => {
    expect(() => evaluateAcesAndFacesDDBHand([0, 1, 2, 3])).toThrow(RangeError);
    expect(() => evaluateAcesAndFacesDDBHand([0, 1, 2, 3, 52])).toThrow(
      RangeError,
    );
    expect(() => evaluateAcesAndFacesDDBHand([0, 1, 2, 3, 3])).toThrow(
      "A poker hand cannot contain duplicate cards.",
    );
  });
});
