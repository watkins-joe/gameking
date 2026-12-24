import {
  BETTING_OPTIONS,
  type GameBetAmount,
} from "../../../config/gameConfig";
import type { GameDefinition, HandRank } from "../../../config/games";
import "./Paytable.scss";

interface PaytableProps {
  game: GameDefinition;
  activeBet: GameBetAmount | null;
  winningHand: HandRank | null;
  bonusWinningHand: HandRank | null;
}

interface PaytableGridProps {
  handNames: Readonly<Record<HandRank, string>>;
  payoutsPerBet: GameDefinition["payoutsPerBet"];
  activeBet: GameBetAmount | null;
  winningHand: HandRank | null;
  bettingOptions: readonly GameBetAmount[];
}

function PaytableGrid({
  handNames,
  payoutsPerBet,
  activeBet,
  winningHand,
  bettingOptions,
}: PaytableGridProps) {
  const payoutHands = Object.keys(handNames);
  return (
    <div
      className={`paytable-columns${bettingOptions.length > 5 ? " paytable-columns--many-bets" : ""}`}
      style={
        bettingOptions.length > 5
          ? {
              gridTemplateColumns: `minmax(12rem, 20rem) repeat(${bettingOptions.length}, minmax(2.2rem, 1fr))`,
            }
          : undefined
      }
    >
      <div className="paytable-column paytable-hands">
        {payoutHands.map((hand) => (
          <div className="paytable-hand" key={hand}>
            <span className={winningHand === hand ? "is-winning" : ""}>
              {handNames[hand]}
            </span>
            <span className="paytable-leader" aria-hidden="true" />
          </div>
        ))}
      </div>
      {bettingOptions.map((bet) => (
        <div
          className={`paytable-column${activeBet === bet ? " is-active-bet" : ""}`}
          key={bet}
        >
          {payoutHands.map((hand) => (
            <div
              className={`paytable-payout${
                winningHand === hand && activeBet === bet
                  ? " is-winning"
                  : ""
              }`}
              key={hand}
            >
              {payoutsPerBet[bet][hand]}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Paytable({
  game,
  activeBet,
  winningHand,
  bonusWinningHand,
}: PaytableProps) {
  const bonusPaytable = game.initialBonusPaytable;
  const bettingOptions = game.bettingOptions ?? BETTING_OPTIONS;
  return (
    <>
      <div className={`paytable${bettingOptions.length > 5 ? " paytable--many-bets" : ""}`}>
        <PaytableGrid
          handNames={game.handNames}
          payoutsPerBet={game.payoutsPerBet}
          activeBet={activeBet}
          winningHand={winningHand}
          bettingOptions={bettingOptions}
        />
      </div>
      {bonusPaytable !== undefined && (
        <div className="paytable paytable--bonus">
          <div className="paytable-title">{bonusPaytable.title}</div>
          <PaytableGrid
            handNames={bonusPaytable.handNames}
            payoutsPerBet={bonusPaytable.payoutsPerBet}
            activeBet={activeBet}
            winningHand={bonusWinningHand}
            bettingOptions={bettingOptions}
          />
        </div>
      )}
    </>
  );
}

export default Paytable;
