// Mark known vocabulary by unique card ID and persist it per topic.
window.KnownFeature = {
  isKnown(card) {
    return window.AppState.knownWords.has(card.id);
  },
  markCurrent() {
    const state = window.AppState;
    const card = state.cards[state.currentIndex];
    if (!card) return;
    const topicKey = card._topicKey || state.topicKey;
    if (!state.knownByTopic[topicKey]) state.knownByTopic[topicKey] = new Set();
    state.knownByTopic[topicKey].add(card.id);
    if (topicKey === state.topicKey) state.knownWords = state.knownByTopic[topicKey];
    AppPersistence.save();
    window.AppUI.renderCard();
  },
  resetCurrentTopic() {
    const state = window.AppState;
    const topicKey = state.topicKey;
    if (!topicKey || topicKey === "review") return;
    state.knownByTopic[topicKey] = new Set();
    state.knownWords = state.knownByTopic[topicKey];
    AppPersistence.save();
    window.AppUI.renderCard();
  }
};
