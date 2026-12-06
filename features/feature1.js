// Feature 1
// Owner: [Avet]
// What this feature does: [flips the cards]
//
// Avet's feature: reveal and hide the French translation.
window.FlipFeature = {
  toggle() {
    const state = window.AppState;
    state.isFlipped = !state.isFlipped;
    window.renderCard();
  },
  reset() {
    window.AppState.isFlipped = false;
  }
};

