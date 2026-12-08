import type { GameDefinition } from "../../../config/games";
import type {
  PickPairsRound,
  PickPairsStackId,
} from "../../../config/pickPairsConfig";
import PlayCredits from "../PlayCredits/PlayCredits";
import PlayingCard from "../PlayingCard/PlayingCard";
import "./PickPairsHand.scss";

interface PickPairsHandProps {
  game: GameDefinition;
  round: PickPairsRound | null;
  canChooseStack: boolean;
  revealedCardPositions: ReadonlySet<number>;
  showPlayCredits: boolean;
  playCreditsText: string;
  onChooseStack: (stack: PickPairsStackId) => void;
}

function PickPairsHand({
  game,
  round,
  canChooseStack,
  revealedCardPositions,
  showPlayCredits,
  playCreditsText,
  onChooseStack,
}: PickPairsHandProps) {
  const selectedStack = round?.selectedStack ?? null;

  return (
    <div className="pick-pairs-hand">
      {selectedStack === null ? (
        <>
          <div className="pick-pairs-hand__base-cards">
            {([0, 1] as const).map((slot) => (
              <PlayingCard
                cardId={
                  revealedCardPositions.has(slot)
                    ? (round?.baseCardIds[slot] ?? null)
                    : null
                }
                game={game}
                key={`base-${slot}`}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pick-pairs-hand__spacer"
          />
          <div className="pick-pairs-hand__stack-choices">
            {(["A", "B"] as const).map((stackId) => (
              <button
                aria-label={`Choose stack ${stackId}`}
                className="pick-pairs-hand__stack-choice"
                disabled={!canChooseStack}
                key={stackId}
                onClick={() => onChooseStack(stackId)}
                type="button"
              >
                <div className="pick-pairs-hand__stack-cards">
                  {([0, 1, 2] as const).map((slot) => {
                    const dealIndex = stackId === "A" ? 2 + slot : 5 + slot;
                    const isFaceUp = revealedCardPositions.has(dealIndex);
                    const cardId = round?.stacks[stackId][slot] ?? null;
                    return (
                      <PlayingCard
                        cardId={isFaceUp && slot === 0 ? cardId : null}
                        game={game}
                        key={`${stackId}-${slot}`}
                      />
                    );
                  })}
                </div>
              </button>
            ))}
          </div>
          {round !== null && canChooseStack && (
            <div className="pick-pairs-hand__prompt">
              PICK A STACK TO CONTINUE PLAY
            </div>
          )}
        </>
      ) : (
        <div className="pick-pairs-hand__final-hand">
          {round?.baseCardIds.map((cardId, slot) => (
            <PlayingCard
              cardId={cardId}
              game={game}
              key={`base-${slot}`}
            />
          ))}
          {round?.stacks[selectedStack].map((cardId, slot) => (
            <PlayingCard
              cardId={
                revealedCardPositions.has(slot + 2)
                  ? cardId
                  : null
              }
              game={game}
              key={`stack-${slot}`}
            />
          ))}
        </div>
      )}
      {showPlayCredits && <PlayCredits text={playCreditsText} />}
    </div>
  );
}

export default PickPairsHand;
