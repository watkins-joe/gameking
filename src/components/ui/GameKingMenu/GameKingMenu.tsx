import type { ReactNode } from "react";
import "./GameKingMenu.scss";

interface GameKingMenuProps {
  tabs: ReactNode;
}

function GameKingMenu({ tabs }: GameKingMenuProps) {
  return (
    <div className="gamekingmenu--backdrop">
      <div className="gamekingmenu--categories">{tabs}</div>

      <div className="gamekingmenu--container"></div>
    </div>
  );
}

export default GameKingMenu;
