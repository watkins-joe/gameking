import type { GameId } from "../../../config/games";
import { useAppSelector } from "../../../store/hooks";
import "./ShockwavePokerShell.scss";

interface ShockwavePokerShellProps {
  gameId: GameId;
}

function ShockwavePokerShell({ gameId }: ShockwavePokerShellProps) {
  const { shockwaveMaxBet, shockwaveGamesRemaining, isShockwaveModeActive } =
    useAppSelector((state) => state.gameplay);

  return (
    <div className="sw-poker--wrapper">
      <div className="sw-poker--container main">
        {gameId === "shockwave-poker" && (
          <div>
            SHOCKWAVE 4 OF A KIND PAYS 4000 CREDITS WITH MAX CREDITS BET
          </div>
        )}
      </div>
      {gameId === "shockwave-poker" && !isShockwaveModeActive && (
        <div className="sw-poker--container">
          <div className="sw-poker--text">
            SHOCKWAVE MODE ACTIVATED BY ANY 4 OF A KIND. MODE LASTS FOR MAXIMUM
            OF 10 GAMES OR UNTIL A SHOCKWAVE 4 OF A KIND PAY IS HIT. MAXIMUM BET
            IN SHOCKWAVE MODE IS EQUAL TO BET ON INITIATING 4 OF A KIND.
          </div>
        </div>
      )}
      {gameId === "shockwave-poker" && isShockwaveModeActive && (
        <div className="sw-poker--bonus-info">
          <div className="sw-poker--container bonus">
            <div className="sw-poker--text">SHOCKWAVE MAX BET</div>
            <div className="sw-poker--text bonus">{shockwaveMaxBet}</div>
          </div>
          <div className="sw-poker--container bonus">
            <div className="sw-poker--text">GAMES REMAINING</div>
            <div className="sw-poker--text bonus">
              {shockwaveGamesRemaining}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShockwavePokerShell;
