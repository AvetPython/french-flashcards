// Shared state used by the four independent feature modules.
window.AppState = {
  topicKey: null,
  cards: [],
  currentIndex: 0,
  isFlipped: false,
  knownWords: new Set(),
  knownByTopic: {}
};
