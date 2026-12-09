// Feature 1
// Avet's original feature, retained: reveal and hide the flashcard answer.
window.FlipFeature = {
  toggle() {
    const state = window.AppState;
    state.isFlipped = !state.isFlipped;
    if (state.isFlipped) state.shownAt = state.shownAt || Date.now();
    window.AppUI.renderCard();
  },
  reset() {
    window.AppState.isFlipped = false;
  }
};
