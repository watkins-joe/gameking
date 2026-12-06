import { BETTING_OPTIONS } from "../../../config/gameConfig";
import "./PlayCredits.scss";

// TODO: Make this a prop, as some games may have larger max bets.
// interface PlayCreditsProps {
//   maxBet: BetAmount;
// }

function PlayCredits() {
  return (
    <div className="play-credits--container">
      <span
        className="play-credits--text credit-meter"
        data-text={`PLAY ${BETTING_OPTIONS[BETTING_OPTIONS.length - 1]} CREDITS`}
      >
        PLAY {BETTING_OPTIONS[BETTING_OPTIONS.length - 1]} CREDITS
      </span>
    </div>
  );
}

export default PlayCredits;
