// Lightweight spaced-repetition engine. Ratings and response times are stored locally.
(() => {
  const DAY = 24 * 60 * 60 * 1000;
  const MINUTE = 60 * 1000;

  function historyFor(id) {
    const current = window.AppState.reviewHistory[id];
    return current && typeof current === "object" ? current : {
      reviews: 0, correct: 0, lapses: 0, streak: 0, intervalDays: 0,
      dueAt: 0, lastReviewed: 0, lastRating: null, averageResponseMs: 0
    };
  }

  function record(card, rating, responseMs) {
    const state = window.AppState;
    const item = historyFor(card.id);
    const now = Date.now();
    const elapsed = Math.max(0, Math.min(Number(responseMs) || 0, 10 * 60 * 1000));
    const isCorrect = rating !== "Again";
    item.reviews += 1;
    item.correct += isCorrect ? 1 : 0;
    item.lapses += isCorrect ? 0 : 1;
    item.streak = isCorrect ? item.streak + 1 : 0;
    item.averageResponseMs = item.reviews === 1 ? elapsed : Math.round(((item.averageResponseMs * (item.reviews - 1)) + elapsed) / item.reviews);
    item.lastResponseMs = elapsed;
    item.lastReviewed = now;
    item.lastRating = rating;
    state.currentStreak = isCorrect ? state.currentStreak + 1 : 0;
    state.bestStreak = Math.max(state.bestStreak, state.currentStreak);

    if (rating === "Again") {
      item.intervalDays = 0;
      item.dueAt = now + MINUTE;
    } else if (rating === "Hard") {
      item.intervalDays = Math.max(1, item.intervalDays ? item.intervalDays * 1.2 : 1);
      item.dueAt = now + item.intervalDays * DAY;
    } else if (rating === "Good") {
      item.intervalDays = Math.max(2, item.intervalDays ? item.intervalDays * 2.1 : 2);
      item.dueAt = now + item.intervalDays * DAY;
    } else if (rating === "Easy") {
      item.intervalDays = Math.max(4, item.intervalDays ? item.intervalDays * 2.8 : 4);
      item.dueAt = now + item.intervalDays * DAY;
    } else {
      return false;
    }

    state.reviewHistory[card.id] = item;
    const topicKey = card._topicKey || state.topicKey;
    if (topicKey && topicKey !== "review") {
      if (!state.knownByTopic[topicKey]) state.knownByTopic[topicKey] = new Set();
      if (rating === "Good" || rating === "Easy") state.knownByTopic[topicKey].add(card.id);
      if (rating === "Again") state.knownByTopic[topicKey].delete(card.id);
      if (topicKey === state.topicKey) state.knownWords = state.knownByTopic[topicKey];
    }
    state.sessionRatings += 1;
    window.AppPersistence.save();
    return item;
  }

  function flattenCards() {
    return Object.entries(window.TOPICS).flatMap(([topicKey, topic]) => topic.cards.map(card => ({ ...card, _topicKey: topicKey })));
  }

  function dueCards() {
    const now = Date.now();
    return flattenCards().filter(card => {
      const item = window.AppState.reviewHistory[card.id];
      return item && item.reviews > 0 && item.dueAt <= now;
    }).sort((a, b) => (window.AppState.reviewHistory[a.id].dueAt || 0) - (window.AppState.reviewHistory[b.id].dueAt || 0));
  }

  function trickyCards() {
    return flattenCards().filter(card => {
      const item = window.AppState.reviewHistory[card.id];
      return item && item.reviews > 0 && (
        item.lastRating === "Again" || item.lastRating === "Hard" ||
        (item.lapses > 0 && item.streak < 3) ||
        (item.averageResponseMs >= 10000 && item.lastRating !== "Easy" && item.streak < 3)
      );
    }).sort((a, b) => {
      const left = window.AppState.reviewHistory[a.id];
      const right = window.AppState.reviewHistory[b.id];
      const score = item => (item.lastRating === "Again" ? 5 : 0) + (item.lapses || 0) + (item.averageResponseMs >= 10000 ? 2 : 0) - (item.streak || 0);
      return score(right) - score(left);
    });
  }

  function globalStats() {
    const items = Object.values(window.AppState.reviewHistory);
    const reviews = items.reduce((sum, item) => sum + (item.reviews || 0), 0);
    const correct = items.reduce((sum, item) => sum + (item.correct || 0), 0);
    const accuracy = reviews ? Math.round((correct / reviews) * 100) : null;
    return { reviews, accuracy, due: dueCards().length, tricky: trickyCards().length, streak: window.AppState.currentStreak, bestStreak: window.AppState.bestStreak };
  }

  window.ReviewFeature = { record, dueCards, trickyCards, globalStats };
})();
