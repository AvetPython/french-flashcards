// Shared, persistent application state. No account or network connection is required.
(() => {
  const STORAGE_KEY = "ufar-french-flashcards-v2";
  const emptySavedState = () => ({ knownByTopic: {}, reviewHistory: {}, theme: "light", slowAudio: false, currentStreak: 0, bestStreak: 0 });
  let saved = emptySavedState();

  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (parsed && typeof parsed === "object") saved = { ...emptySavedState(), ...parsed };
  } catch (error) {
    console.warn("Saved progress could not be read; starting with an empty profile.", error);
  }

  const knownByTopic = {};
  Object.entries(saved.knownByTopic || {}).forEach(([key, ids]) => {
    knownByTopic[key] = new Set(Array.isArray(ids) ? ids : []);
  });

  window.AppState = {
    topicKey: null,
    currentTopic: null,
    cards: [],
    currentIndex: 0,
    isFlipped: false,
    direction: "en-fr",
    knownWords: new Set(),
    knownByTopic,
    reviewHistory: saved.reviewHistory && typeof saved.reviewHistory === "object" ? saved.reviewHistory : {},
    theme: saved.theme === "dark" ? "dark" : "light",
    slowAudio: Boolean(saved.slowAudio),
    currentStreak: Number(saved.currentStreak) || 0,
    bestStreak: Number(saved.bestStreak) || 0,
    shownAt: Date.now(),
    sessionMode: "all",
    sessionRatings: 0
  };

  window.AppPersistence = {
    save() {
      const state = window.AppState;
      const payload = {
        knownByTopic: Object.fromEntries(Object.entries(state.knownByTopic).map(([key, set]) => [key, [...set]])),
        reviewHistory: state.reviewHistory,
        theme: state.theme,
        slowAudio: state.slowAudio,
        currentStreak: state.currentStreak,
        bestStreak: state.bestStreak
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (error) {
        console.warn("Progress could not be saved in this browser.", error);
      }
    },
    getTopicKnown(key) {
      return window.AppState.knownByTopic[key] || new Set();
    }
  };
})();
