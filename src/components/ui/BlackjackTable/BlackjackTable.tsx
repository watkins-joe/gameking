import "./BlackjackTable.scss";

function BlackjackTable() {
  return (
    <div className="blackjack-table">
      <section className="blackjack-hand" aria-label="Dealer hand">
        <h2 className="blackjack-hand__label">DEALER</h2>
        <div className="blackjack-hand__cards" aria-label="Two card positions">
          <div className="blackjack-card-placeholder" />
          <div className="blackjack-card-placeholder" />
        </div>
        <div className="blackjack-hand__total" aria-label="Dealer total">
          --
        </div>
      </section>
      <section className="blackjack-hand" aria-label="Player hand">
        <h2 className="blackjack-hand__label">PLAYER</h2>
        <div className="blackjack-hand__cards" aria-label="Two card positions">
          <div className="blackjack-card-placeholder" />
          <div className="blackjack-card-placeholder" />
        </div>
        <div className="blackjack-hand__total" aria-label="Player total">
          --
        </div>
      </section>
    </div>
  );
}

export default BlackjackTable;
