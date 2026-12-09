// Feature 2
// Karen's original Fisher–Yates shuffle, retained and made independent of progress data.
window.ShuffleFeature = {
  shuffle() {
    const state = window.AppState;
    for (let i = state.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.cards[i], state.cards[j]] = [state.cards[j], state.cards[i]];
    }
    state.currentIndex = 0;
    state.isFlipped = false;
    state.shownAt = Date.now();
    window.AppUI.renderCard();
  }
};
