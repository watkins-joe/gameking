import { useState } from "react";
import GameKingMenuTab from "../GameKingMenuTab/GameKingMenuTab";
import "./GameKingMenu.scss";

type GameKingMenuCategory = "poker" | "blackjack";

function GameKingMenu() {
  const [activeCategory, setActiveCategory] =
    useState<GameKingMenuCategory>("poker");

  function handleCategoryClick(category: GameKingMenuCategory) {
    setActiveCategory(category);
  }

  return (
    <div className="gamekingmenu--backdrop">
      <div className="gamekingmenu--categories">
        <GameKingMenuTab
          isActive={activeCategory === "poker"}
          id="poker"
          imageURL="/assets/ui/categories/poker.png"
          onClick={() => handleCategoryClick("poker")}
        />
        <GameKingMenuTab
          isActive={activeCategory === "blackjack"}
          id="blackjack"
          imageURL="/assets/ui/categories/blackjack.png"
          onClick={() => handleCategoryClick("blackjack")}
        />
      </div>
      <div className="gamekingmenu--container"></div>
    </div>
  );
}

export default GameKingMenu;
