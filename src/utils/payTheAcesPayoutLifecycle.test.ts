import { describe, expect, it } from "vitest";
import { DENOMINATIONS } from "../config/gameConfig";
import { GAMES } from "../config/games";
import gameplayReducer, {
  adjustBalanceCents,
  createInitialGameplayState,
} from "../store/gameplaySlice";
import {
  getInitialBonusResult,
  getInitialHandResult,
} from "./initialHandResult";

function card(suit: number, rank: number): number {
  return suit * 13 + rank - 2;
}

describe("Pay the Aces Double Bonus payout lifecycle", () => {
  it("credits the deal bonus once, then credits the final normal hand payout", () => {
    const game = GAMES["pay-the-aces-double-bonus"];
    const bet = 3;
    const denominationValueCents = DENOMINATIONS["25c"].valueCents;
    const initialDeal = [
      card(0, 14),
      card(1, 14),
      card(2, 14),
      card(3, 2),
      card(0, 7),
    ];
    const finalHand = [
      card(0, 14),
      card(1, 14),
      card(2, 14),
      card(3, 14),
      card(0, 7),
    ];

    const startingState = createInitialGameplayState();
    const wagerCents = bet * denominationValueCents;
    let state = gameplayReducer(
      startingState,
      adjustBalanceCents(-wagerCents),
    );

    const initialHandResult = getInitialHandResult(game, initialDeal, bet);
    const bonusResult = getInitialBonusResult(game, initialDeal, bet);

    expect(initialHandResult?.payoutCredits).toBe(6);
    expect(bonusResult?.payoutCredits).toBe(150);

    const bonusPayoutCents =
      (bonusResult?.payoutCredits ?? 0) * denominationValueCents;
    state = gameplayReducer(state, adjustBalanceCents(bonusPayoutCents));
    expect(state.balanceCents).toBe(
      startingState.balanceCents - wagerCents + bonusPayoutCents,
    );

    const finalHandRank = game.evaluateHand(finalHand);
    const finalPayoutCredits = game.payoutsPerBet[bet][finalHandRank];
    expect(finalPayoutCredits).toBe(240);

    const totalPayoutCredits =
      (bonusResult?.payoutCredits ?? 0) + finalPayoutCredits;
    expect(totalPayoutCredits).toBe(390);

    const finalPayoutCents = finalPayoutCredits * denominationValueCents;
    state = gameplayReducer(state, adjustBalanceCents(finalPayoutCents));
    expect(state.balanceCents).toBe(
      startingState.balanceCents -
        wagerCents +
        bonusPayoutCents +
        finalPayoutCents,
    );
  });
});
