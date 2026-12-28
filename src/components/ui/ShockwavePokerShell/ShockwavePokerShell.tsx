import type { GameId } from "../../../config/games";
import "./ShockwavePokerShell.scss";

interface ShockwavePokerShellProps {
  gameId: GameId;
}

function ShockwavePokerShell({ gameId }: ShockwavePokerShellProps) {
  return (
    <div className="sw-poker--wrapper">
      <div className="sw-poker--container main">
        {gameId === "shockwave-poker" && (
          <div>
            SHOCKWAVE 4 OF A KIND PAYS 4000 CREDITS WITH MAX CREDITS BET
          </div>
        )}
      </div>
      <div className="sw-poker--container">
        {gameId === "shockwave-poker" && (
          <div className="sw-poker--text">
            SHOCKWAVE MODE ACTIVATED BY ANY 4 OF A KIND. MODE LASTS FOR MAXIMUM
            OF 10 GAMES OR UNTIL A SHOCKWAVE 4 OF A KIND PAY IS HIT. MAXIMUM BET
            IN SHOCKWAVE MODE IS EQUAL TO BET ON INITIATING 4 OF A KIND.
          </div>
        )}
      </div>
    </div>
  );
}

export default ShockwavePokerShell;
