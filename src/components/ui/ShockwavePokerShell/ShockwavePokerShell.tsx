import type { GameId } from "../../../config/games";
import "./ShockwavePokerShell.scss";

interface ShockwavePokerShellProps {
  gameId: GameId;
}

function ShockwavePokerShell({ gameId }: ShockwavePokerShellProps) {
  return (
    <div>
      <div>{gameId}</div>
      <div>Hello!</div>
    </div>
  );
}

export default ShockwavePokerShell;
