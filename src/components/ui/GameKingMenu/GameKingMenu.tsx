import type { GameKingMenuTab } from "../GameKingMenuTab/GameKingMenuTab";
import "./GameKingMenu.scss";

interface GameKingMenu {
  tabs: GameKingMenuTab[];
  defaultTabId: string;
}

function GameKingMenu() {
  return (
    <div className="gamekingmenu--backdrop">
      <div className="gamekingmenu--container">Menu!</div>
    </div>
  );
}

export default GameKingMenu;
