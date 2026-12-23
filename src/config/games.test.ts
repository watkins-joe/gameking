import { describe, expect, it } from "vitest";
import { GAMES } from "./games";

describe("Aces Bonus card assets", () => {
  it("uses the supplied Pay the Aces Double Bonus logo", () => {
    expect(GAMES["pay-the-aces-double-bonus"].image).toBe("PTADB.png");
  });

  it.each([12, 25, 38, 51])("uses the bonus asset for ace card %i", (cardId) => {
    expect(GAMES["aces-bonus"].getCardAsset(cardId)).toEqual({
      src: `/assets/cards/${cardId}-AB.png`,
      alt: "Bonus Ace",
    });
  });

  it("does not treat card 48 as an ace", () => {
    expect(GAMES["aces-bonus"].getCardAsset(48)).toEqual({
      src: "/assets/cards/48.png",
      alt: "Card Face",
    });
  });

  it("registers Royal Aces Bonus with its supplied logo", () => {
    expect(GAMES["royal-aces-bonus"].image).toBe("RAB.png");
  });
});
