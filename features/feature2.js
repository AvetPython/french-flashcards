// Feature 2
// Owner: [Karen]
// What this feature does: [Shuffle the questions]

window.ShuffleFeature = {
  shuffle() {
    const state = window.AppState;
    // Fisher-Yates shuffle: each ordering is selected without positional bias.
    for (let i = state.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.cards[i], state.cards[j]] = [state.cards[j], state.cards[i]];
    }
    state.currentIndex = 0;
    state.isFlipped = false;
    window.renderCard();
  }
};
