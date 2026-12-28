import { BETTING_OPTIONS, type BetAmount } from "../../../config/gameConfig";
import type { GameDefinition, HandRank } from "../../../config/games";
import { useAppSelector } from "../../../store/hooks";
import "./Paytable.scss";

interface PaytableProps {
  game: GameDefinition;
  activeBet: BetAmount | null;
  winningHand: HandRank | null;
  bonusWinningHand: HandRank | null;
}

interface PaytableGridProps {
  handNames: Readonly<Record<HandRank, string>>;
  payoutsPerBet: GameDefinition["payoutsPerBet"];
  activeBet: BetAmount | null;
  winningHand: HandRank | null;
}

function PaytableGrid({
  handNames,
  payoutsPerBet,
  activeBet,
  winningHand,
}: PaytableGridProps) {
  const payoutHands = Object.keys(handNames);
  return (
    <div className="paytable-columns">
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
      {BETTING_OPTIONS.map((bet) => (
        <div
          className={`paytable-column${activeBet === bet ? " is-active-bet" : ""}`}
          key={bet}
        >
          {payoutHands.map((hand) => (
            <div
              className={`paytable-payout${
                winningHand === hand && activeBet === bet ? " is-winning" : ""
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

  const { isShockwaveModeActive } = useAppSelector((state) => state.gameplay);

  return (
    <>
      <div className="paytable">
        <PaytableGrid
          handNames={game.handNames}
          payoutsPerBet={game.payoutsPerBet}
          activeBet={activeBet}
          winningHand={winningHand}
        />
      </div>
      {isShockwaveModeActive && game.id === "shockwave-poker" && (
        <div>SHOCKWAVE MODE ACTIVE</div>
      )}
      {/* TODO: Implement super shockwave */}
      {/* {isSuperShockwaveModeActive && game.id === "super-shockwave-poker" && (
        <div>SHOCKWAVE MODE ACTIVE</div>
      )} */}
      {}
      {bonusPaytable !== undefined && (
        <div className="paytable paytable--bonus">
          <div className="paytable-title">{bonusPaytable.title}</div>
          <PaytableGrid
            handNames={bonusPaytable.handNames}
            payoutsPerBet={bonusPaytable.payoutsPerBet}
            activeBet={activeBet}
            winningHand={bonusWinningHand}
          />
        </div>
      )}
    </>
  );
}

export default Paytable;
