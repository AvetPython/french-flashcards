// Mark's feature: track known words by unique card ID.
window.KnownFeature = {
  isKnown(card) {
    return window.AppState.knownWords.has(card.id);
  },
  markCurrent() {
    const state = window.AppState;
    const card = state.cards[state.currentIndex];
    if (!card) return;
    state.knownWords.add(card.id); // Set prevents duplicate counting.
    window.renderCard();
  },
  resetCurrentTopic() {
    window.AppState.knownWords.clear();
    window.renderCard();
  }
};
