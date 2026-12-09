// Feature 4
// Arsen's progress feature, extended with per-topic and review-history indicators.
window.ScoreFeature = {
  update() {
    const state = window.AppState;
    const total = state.cards.length;
    const current = state.cards[state.currentIndex];
    const topicKey = current?._topicKey || state.topicKey;
    const isMixedReview = state.topicKey === "review";
    const known = isMixedReview
      ? state.cards.filter(card => (state.knownByTopic[card._topicKey] || new Set()).has(card.id)).length
      : (topicKey && state.knownByTopic[topicKey] ? state.knownByTopic[topicKey].size : state.knownWords.size);
    const topicTotal = isMixedReview ? total : (topicKey && window.TOPICS[topicKey] ? window.TOPICS[topicKey].cards.length : total);
    const percent = topicTotal ? Math.round((known / topicTotal) * 100) : 0;
    const count = Math.min(known, topicTotal);
    const byCard = state.cards.map(card => state.reviewHistory[card.id]).filter(Boolean);
    const reviewed = byCard.reduce((sum, item) => sum + (item.reviews || 0), 0);
    const speeds = byCard.filter(item => item.averageResponseMs > 0).map(item => item.averageResponseMs);
    const average = speeds.length ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;
    const currentHistory = current ? state.reviewHistory[current.id] : null;

    document.getElementById("known-count").textContent = `${count} known`;
    document.getElementById("progress-fraction").textContent = `${count} / ${topicTotal} words known`;
    document.getElementById("progress-percent").textContent = `${percent}%`;
    document.getElementById("progress-fill").style.width = `${percent}%`;
    document.getElementById("review-summary").textContent = reviewed ? `${reviewed} review ratings saved in this session's deck.` : "Your review history is saved on this device.";
    const speedLabel = average ? `Average recall: ${(average / 1000).toFixed(1)} s` : "Average recall: —";
    const ratingLabel = currentHistory ? ` · Last rating: ${currentHistory.lastRating} · streak ${currentHistory.streak}` : "";
    document.getElementById("response-speed").textContent = `${speedLabel}${ratingLabel}`;
  }
};
