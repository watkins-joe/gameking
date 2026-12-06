import { describe, expect, it } from "vitest";
import { createInitialGameplayState, toggleCardHold } from "./gameplaySlice";
import gameplayReducer from "./gameplaySlice";

describe("gameplaySlice", () => {
  it("toggles holds for dealt cards without changing card identities", () => {
    const initialState = createInitialGameplayState();
    const dealtHand = initialState.handState.map((card, index) => ({
      ...card,
      cardId: index + 10,
    }));
    const stateWithCards = { ...initialState, handState: dealtHand };

    const nextState = gameplayReducer(stateWithCards, toggleCardHold(0));

    expect(nextState.handState[0]).toEqual({ cardId: 10, isHeld: true });
    expect(nextState.handState.slice(1)).toEqual(dealtHand.slice(1));
  });

  it("does not hold an empty card slot", () => {
    const initialState = createInitialGameplayState();

    const nextState = gameplayReducer(initialState, toggleCardHold(0));

    expect(nextState.handState[0]).toEqual({ cardId: null, isHeld: false });
  });
});
