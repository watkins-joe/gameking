import { describe, expect, it } from "vitest";
import { DEUCES_WILD_HAND_TYPES } from "../config/deucesWildConfig";
import { evaluateDeucesWildHand } from "./evaluateDeucesWildHand";
import {
  FOUR_DEUCES_DEBUG_HAND,
  FOUR_OF_A_KIND_DEBUG_HAND,
  parseDebugHand,
} from "./debugHands";

describe("four deuces debug hand", () => {
  it("contains four twos and a three", () => {
    expect(FOUR_DEUCES_DEBUG_HAND.map((cardId) => (cardId % 13) + 2)).toEqual([
      2, 2, 2, 2, 3,
    ]);
    expect(evaluateDeucesWildHand(FOUR_DEUCES_DEBUG_HAND)).toBe(
      DEUCES_WILD_HAND_TYPES.FOUR_DEUCES,
    );
  });
});

describe("four of a kind debug hand", () => {
  it("includes the nine of spades and a wild deuce and evaluates as four of a kind", () => {
    expect(FOUR_OF_A_KIND_DEBUG_HAND).toContain(7);
    expect(FOUR_OF_A_KIND_DEBUG_HAND.some((cardId) => cardId % 13 === 0)).toBe(
      true,
    );
    expect(evaluateDeucesWildHand(FOUR_OF_A_KIND_DEBUG_HAND)).toBe(
      DEUCES_WILD_HAND_TYPES.FOUR_OF_A_KIND,
    );
  });
});

describe("parseDebugHand", () => {
  it("parses a bracketed numeric hand", () => {
    expect(parseDebugHand("[46, 23, 10, 17, 8]")).toEqual([
      46, 23, 10, 17, 8,
    ]);
  });

  it("parses comma-separated numeric card IDs", () => {
    expect(parseDebugHand("46,23,10,17,8")).toEqual([46, 23, 10, 17, 8]);
  });

  it("rejects hands without five unique valid card IDs", () => {
    expect(() => parseDebugHand("1,2,3,4")).toThrow(
      "exactly five numeric card IDs",
    );
    expect(() => parseDebugHand("1,2,3,4,52")).toThrow(
      "from 0 through 51",
    );
    expect(() => parseDebugHand("1,2,3,4,4")).toThrow(
      "duplicate card IDs",
    );
  });
});
