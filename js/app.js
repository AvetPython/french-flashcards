// Application controller: connects the topic menu and feature modules.
document.addEventListener("DOMContentLoaded", () => {
  const state = window.AppState;
  const homeScreen = document.getElementById("home-screen");
  const studyScreen = document.getElementById("study-screen");
  const topicGrid = document.getElementById("topic-grid");

  function renderTopics() {
    topicGrid.innerHTML = "";
    Object.entries(window.TOPICS).forEach(([key, topic]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "topic-card";
      button.innerHTML = `
        <span class="topic-icon" aria-hidden="true">${topic.icon}</span>
        <h3>${topic.title}</h3>
        <p>${topic.description}</p>
        <span class="topic-link">Start practising →</span>
      `;
      button.addEventListener("click", () => openTopic(key));
      topicGrid.appendChild(button);
    });
  }

  function openTopic(key) {
    const topic = window.TOPICS[key];
    state.topicKey = key;
    state.cards = topic.cards.map(card => ({ ...card }));
    state.currentIndex = 0;
    state.isFlipped = false;
    state.knownWords = state.knownByTopic[key] || new Set();

    document.getElementById("topic-title").textContent = topic.title;
    document.getElementById("topic-description").textContent = topic.description;
    document.getElementById("deck-total").textContent = state.cards.length;
    homeScreen.hidden = true;
    studyScreen.hidden = false;
    renderCard();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goHome() {
    if (state.topicKey) state.knownByTopic[state.topicKey] = state.knownWords;
    studyScreen.hidden = true;
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  window.renderCard = function () {
    const card = state.cards[state.currentIndex];
    if (!card) return;

    const known = window.KnownFeature.isKnown(card);
    document.getElementById("card-topic-label").textContent =
      window.TOPICS[state.topicKey].title.toUpperCase();
    document.getElementById("card-number").textContent =
      `${String(state.currentIndex + 1).padStart(2, "0")} / ${String(state.cards.length).padStart(2, "0")}`;
    document.getElementById("card-position").textContent =
      `CARD ${state.currentIndex + 1} OF ${state.cards.length}`;
    document.getElementById("card-word").textContent = card.english;
    document.getElementById("card-answer").textContent = card.french;
    document.getElementById("card-answer").hidden = !state.isFlipped;
    document.getElementById("card-prompt").textContent =
      state.isFlipped ? "THE FRENCH TRANSLATION" : "TRANSLATE INTO FRENCH";
    document.getElementById("card-hint").textContent =
      state.isFlipped ? "Tap the card to hide the answer" : "Tap the card to reveal the French word";
    document.getElementById("flashcard").setAttribute("aria-pressed", String(state.isFlipped));
    document.getElementById("flashcard").classList.toggle("is-known", known);
    document.getElementById("mark-known").disabled = known;
    document.getElementById("mark-known").textContent = known ? "✓ Word marked as known" : "✓ I know this word";
    window.ScoreFeature.update();
  };

  document.getElementById("flashcard").addEventListener("click", () => window.FlipFeature.toggle());
  document.getElementById("previous-card").addEventListener("click", () => {
    state.currentIndex = (state.currentIndex - 1 + state.cards.length) % state.cards.length;
    window.FlipFeature.reset();
    renderCard();
  });
  document.getElementById("next-card").addEventListener("click", () => {
    state.currentIndex = (state.currentIndex + 1) % state.cards.length;
    window.FlipFeature.reset();
    renderCard();
  });
  document.getElementById("shuffle-cards").addEventListener("click", () => window.ShuffleFeature.shuffle());
  document.getElementById("mark-known").addEventListener("click", () => window.KnownFeature.markCurrent());
  document.getElementById("reset-progress").addEventListener("click", () => {
    if (window.confirm("Reset all known words in this topic?")) {
      window.KnownFeature.resetCurrentTopic();
    }
  });
  document.getElementById("back-to-topics").addEventListener("click", goHome);
  document.getElementById("home-link").addEventListener("click", (event) => {
    event.preventDefault();
    goHome();
  });

  renderTopics();
});
