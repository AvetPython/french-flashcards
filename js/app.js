// Main controller: topic discovery, study modes, progress, pronunciation and review sessions.
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const state = window.AppState;
  const homeScreen = $("home-screen");
  const studyScreen = $("study-screen");
  const topicGrid = $("topic-grid");
  const topicKeys = Object.keys(window.TOPICS);
  const categories = [...new Set(Object.values(window.TOPICS).map(topic => topic.category))].sort();
  const registerNames = { Soutenu: "SOUTENU", Courant: "COURANT", Familier: "FAMILIER" };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  function setTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = state.theme;
    $("theme-toggle").innerHTML = state.theme === "dark" ? "☀ <span>Light</span>" : "☾ <span>Dark</span>";
    AppPersistence.save();
  }

  function updateHomeStats() {
    const stats = ReviewFeature.globalStats();
    $("stat-total-cards").textContent = window.DATASET_STATS.totalCards.toLocaleString();
    $("stat-total-topics").textContent = window.DATASET_STATS.topics;
    $("stat-reviewed").textContent = stats.reviews.toLocaleString();
    $("stat-accuracy").textContent = stats.accuracy === null ? "—" : `${stats.accuracy}%`;
    $("stat-streak").textContent = stats.streak;
  }

  function populateFilters() {
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      $("category-filter").appendChild(option);
    });
  }

  function topicProgress(key) {
    const known = state.knownByTopic[key] || new Set();
    const total = window.TOPICS[key].cards.length;
    return { known: Math.min(known.size, total), total, percent: Math.round((Math.min(known.size, total) / total) * 100) };
  }

  function renderTopics() {
    const query = $("topic-search").value.trim().toLocaleLowerCase();
    const category = $("category-filter").value;
    const difficulty = $("difficulty-filter").value;
    const filtered = Object.entries(window.TOPICS).filter(([key, topic]) => {
      const matchesSearch = !query || `${topic.title} ${topic.description} ${topic.category} ${key}`.toLocaleLowerCase().includes(query) || topic.cards.some(card => `${card.english} ${card.french}`.toLocaleLowerCase().includes(query));
      const matchesCategory = category === "all" || topic.category === category;
      const matchesDifficulty = difficulty === "all" || topic.cards.some(card => card.difficulty === difficulty);
      return matchesSearch && matchesCategory && matchesDifficulty;
    });
    topicGrid.replaceChildren();
    filtered.forEach(([key, topic]) => {
      const progress = topicProgress(key);
      const difficultyCounts = topic.cards.reduce((counts, card) => { counts[card.difficulty] = (counts[card.difficulty] || 0) + 1; return counts; }, {});
      const card = document.createElement("button");
      card.type = "button";
      card.className = "topic-card";
      card.innerHTML = `
        <span class="topic-card-top"><span class="topic-icon" aria-hidden="true">${topic.icon}</span><span class="topic-category">${escapeHtml(topic.category)}</span></span>
        <h3>${escapeHtml(topic.title)}</h3>
        <p>${escapeHtml(topic.description)}</p>
        <div class="topic-badges"><span class="level-badge">${escapeHtml(difficultyCounts["Débutant"] ? "Beginner friendly" : "Mixed level")}</span><span class="word-count">50 WORDS</span></div>
        <div class="topic-progress-track"><span style="width:${progress.percent}%"></span></div>
        <div class="topic-card-footer"><span>${progress.known} / 50 known</span><strong>Start practising ↗</strong></div>`;
      card.addEventListener("click", () => openTopic(key));
      topicGrid.appendChild(card);
    });
    $("empty-topics").hidden = filtered.length > 0;
  }

  function openStudy(title, description, cards, topicKey, sessionMode) {
    state.topicKey = topicKey;
    state.activeCardId = null;
    state.currentTopic = { title, description };
    state.cards = cards.map(card => ({ ...card }));
    state.currentIndex = 0;
    state.isFlipped = false;
    state.sessionMode = sessionMode || "all";
    state.sessionRatings = 0;
    state.knownWords = topicKey !== "review" && state.knownByTopic[topicKey] ? state.knownByTopic[topicKey] : new Set();
    $("topic-title").textContent = title;
    $("topic-description").textContent = description;
    $("deck-total").textContent = cards.length;
    $("study-kicker").textContent = topicKey === "review" ? "PERSONALISED REVIEW" : "TOPIC PRACTICE";
    $("session-mode").value = sessionMode || "all";
    homeScreen.hidden = true;
    studyScreen.hidden = false;
    renderCard();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openTopic(key) {
    const topic = window.TOPICS[key];
    const cards = topic.cards.map(card => ({ ...card, _topicKey: key }));
    openStudy(topic.title, topic.description, cards, key, "all");
  }

  function openReview(mode) {
    let cards = mode === "due" ? ReviewFeature.dueCards() : mode === "tricky" ? ReviewFeature.trickyCards() : Object.entries(window.TOPICS).flatMap(([topicKey, topic]) => topic.cards.map(card => ({ ...card, _topicKey: topicKey })));
    if (!cards.length) {
      const message = mode === "due"
        ? "Nothing is due yet. Rate a few cards first; the scheduler will bring them back when it is time."
        : "No tricky cards have been recorded yet. Rate a few answers and missed or slow words will appear here.";
      window.alert(message);
      return;
    }
    const title = mode === "due" ? "Due for review" : mode === "tricky" ? "Tricky words" : "All topics review";
    const description = mode === "due" ? `${cards.length} words are ready for another review.` : mode === "tricky" ? `${cards.length} words need a little more practice.` : "Review vocabulary from all 20 topics.";
    openStudy(title, description, cards, "review", mode);
  }

  function updateCardText(card) {
    const direction = state.direction;
    let front = card.english;
    let answer = card.french;
    let prompt = "MEANING → FRENCH";
    if (direction === "fr-en") {
      front = card.french;
      answer = card.english;
      prompt = "FRENCH → MEANING";
    } else if (direction === "cloze") {
      front = card.cloze;
      answer = card.french;
      prompt = "FILL IN THE MISSING WORD";
    }
    $("card-word").textContent = front;
    $("card-answer").textContent = answer;
    $("card-prompt").textContent = prompt;
    $("answer-prompt").textContent = direction === "fr-en" ? "MEANING" : "FRENCH";
    $("answer-example-fr").textContent = card.exampleFr;
    $("answer-example-en").textContent = card.exampleEn;
    $("answer-card-number").textContent = `${String(state.currentIndex + 1).padStart(2, "0")} / ${String(state.cards.length).padStart(2, "0")}`;
    $("card-hint").textContent = direction === "cloze" ? "Complete the sentence, then reveal the answer." : "Think of the answer, then reveal the card.";
  }

  function updateRegister(card) {
    const selected = $("register-switch").value || card.register || "Courant";
    $("register-badge").textContent = registerNames[selected] || selected.toUpperCase();
    $("register-note").textContent = card.registerNotes[selected] || card.registerNotes.Courant;
  }

  function renderCard() {
    const card = state.cards[state.currentIndex];
    if (!card) return;
    const topic = window.TOPICS[card._topicKey || state.topicKey];
    const knownSet = state.knownByTopic[card._topicKey || state.topicKey] || new Set();
    const known = knownSet.has(card.id);
    const total = state.cards.length;
    const position = `${String(state.currentIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    $("card-topic-label").textContent = (topic ? topic.title : "FRENCH REVIEW").toUpperCase();
    $("card-number").textContent = position;
    $("card-position").textContent = `CARD ${state.currentIndex + 1} OF ${total}`;
    $("card-difficulty").textContent = card.difficulty.toUpperCase();
    $("flashcard").classList.toggle("is-flipped", state.isFlipped);
    $("flashcard").classList.toggle("is-known", known);
    $("flashcard").setAttribute("aria-pressed", String(state.isFlipped));
    $("flashcard").setAttribute("aria-label", state.isFlipped ? "Hide flashcard answer" : "Reveal flashcard answer");
    $("rating-panel").hidden = !state.isFlipped;
    $("mark-known").disabled = known;
    $("mark-known").textContent = known ? "✓ Marked as known" : "✓ I know this word";
    updateCardText(card);
    updateRegister(card);
    $("reveal-translation").textContent = "Show translation";
    $("reveal-translation").setAttribute("aria-expanded", "false");
    $("micro-scene").textContent = card.microScene;
    $("micro-scene-translation").textContent = card.microSceneEn;
    $("micro-scene-translation").hidden = true;
    $("nuance-tip").textContent = card.nuance;
    $("liaison-sample").textContent = card.liaisonSample;
    $("liaison-note").textContent = card.liaisonNote;
    if (card.silentLetter) {
      $("silent-letter-mark").innerHTML = `Final <span class="silent-letter">${escapeHtml(card.silentLetter)}</span> in <span class="pronunciation-word">${escapeHtml(card.french)}</span>`;
    } else {
      $("silent-letter-mark").textContent = "No final silent letter is marked for this form.";
    }
    $("silent-note").textContent = card.silentNote;
    $("pronunciation-guide").hidden = true;
    $("toggle-pronunciation-guide").setAttribute("aria-expanded", "false");
    $("toggle-pronunciation-guide").textContent = "＋ Liaison & silent-letter guide";
    $("study-direction").value = state.direction;
    $("register-switch").value = card.register || "Courant";
    updateRegister(card);
    if (state.activeCardId !== card.id) {
      state.activeCardId = card.id;
      state.shownAt = Date.now();
    }
    ScoreFeature.update();
    $("record-start").disabled = false;
    $("record-play").disabled = true;
    if (window.AudioFeature) window.AudioFeature.stop();
    $("audio-status").textContent = "Uses your browser's French voice when available.";
    $("speak-word").classList.remove("is-playing");
    $("speak-example").classList.remove("is-playing");
    $("card-position").setAttribute("aria-live", "polite");
  }

  // Shared, explicit UI API used by the feature modules.
  // Keep rendering inside this controller, but expose the safe entry point
  // after DOMContentLoaded so flip/shuffle/known actions can refresh the card.
  window.AppUI = Object.freeze({ renderCard });

  function changeCard(step) {
    if (!state.cards.length) return;
    state.currentIndex = (state.currentIndex + step + state.cards.length) % state.cards.length;
    state.isFlipped = false;
    renderCard();
  }

  function restartCurrentSession(mode) {
    if (state.topicKey === "review") {
      openReview(mode);
      return;
    }
    const topic = window.TOPICS[state.topicKey];
    if (!topic) return;
    let cards = topic.cards.map(card => ({ ...card, _topicKey: state.topicKey }));
    if (mode === "due") {
      const due = new Set(ReviewFeature.dueCards().map(card => card.id));
      cards = cards.filter(card => due.has(card.id));
    } else if (mode === "tricky") {
      const tricky = new Set(ReviewFeature.trickyCards().map(card => card.id));
      cards = cards.filter(card => tricky.has(card.id));
    }
    if (!cards.length) {
      window.alert(mode === "due" ? "No cards from this topic are due yet." : "No tricky or missed cards in this topic yet.");
      $("session-mode").value = "all";
      return;
    }
    openStudy(topic.title, topic.description, cards, state.topicKey, mode);
  }

  function rateCurrent(rating) {
    const card = state.cards[state.currentIndex];
    if (!card) return;
    const responseMs = Date.now() - state.shownAt;
    ReviewFeature.record(card, rating, responseMs);
    const currentIndex = state.currentIndex;
    if (currentIndex < state.cards.length - 1) changeCard(1);
    else {
      state.isFlipped = false;
      renderCard();
      $("audio-status").textContent = "End of this session. Revisit tricky words whenever you are ready.";
    }
    updateHomeStats();
  }

  function goHome() {
    state.isFlipped = false;
    window.AudioFeature.stop();
    studyScreen.hidden = true;
    homeScreen.hidden = false;
    renderTopics();
    updateHomeStats();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function speak(text, buttonId) {
    $("speak-word").classList.remove("is-playing");
    $("speak-example").classList.remove("is-playing");
    const button = $(buttonId);
    button.classList.add("is-playing");
    AudioFeature.speak(text, state.slowAudio, (message, playing) => {
      $("audio-status").textContent = message;
      button.classList.toggle("is-playing", Boolean(playing));
    });
  }

  $("flashcard").addEventListener("click", () => FlipFeature.toggle());
  $("previous-card").addEventListener("click", () => changeCard(-1));
  $("next-card").addEventListener("click", () => changeCard(1));
  $("shuffle-cards").addEventListener("click", () => ShuffleFeature.shuffle());
  $("mark-known").addEventListener("click", () => KnownFeature.markCurrent());
  $("reset-progress").addEventListener("click", () => {
    if (state.topicKey === "review") return;
    if (window.confirm("Reset known words and review history for this topic?")) {
      KnownFeature.resetCurrentTopic();
      const prefix = `${state.topicKey}-`;
      Object.keys(state.reviewHistory).forEach(id => { if (id.startsWith(prefix)) delete state.reviewHistory[id]; });
      AppPersistence.save();
      renderCard();
      renderTopics();
      updateHomeStats();
    }
  });
  $("back-to-topics").addEventListener("click", goHome);
  $("home-link").addEventListener("click", event => { event.preventDefault(); goHome(); });
  $("theme-toggle").addEventListener("click", () => setTheme(state.theme === "light" ? "dark" : "light"));
  $("topic-search").addEventListener("input", renderTopics);
  $("category-filter").addEventListener("change", renderTopics);
  $("difficulty-filter").addEventListener("change", renderTopics);
  $("review-due").addEventListener("click", () => openReview("due"));
  $("review-tricky").addEventListener("click", () => openReview("tricky"));
  $("session-mode").addEventListener("change", event => restartCurrentSession(event.target.value));
  $("study-direction").addEventListener("change", event => { state.direction = event.target.value; renderCard(); });
  $("register-switch").addEventListener("change", () => {
    const card = state.cards[state.currentIndex];
    if (card) updateRegister(card);
  });
  $("reveal-translation").addEventListener("click", () => {
    const target = $("micro-scene-translation");
    target.hidden = !target.hidden;
    $("reveal-translation").textContent = target.hidden ? "Show translation" : "Hide translation";
    $("reveal-translation").setAttribute("aria-expanded", String(!target.hidden));
  });
  $("toggle-pronunciation-guide").addEventListener("click", () => {
    const target = $("pronunciation-guide");
    target.hidden = !target.hidden;
    $("toggle-pronunciation-guide").textContent = target.hidden ? "＋ Liaison & silent-letter guide" : "− Hide pronunciation guide";
    $("toggle-pronunciation-guide").setAttribute("aria-expanded", String(!target.hidden));
  });
  $("speak-word").addEventListener("click", () => {
    const card = state.cards[state.currentIndex];
    if (card) speak(card.french, "speak-word");
  });
  $("speak-example").addEventListener("click", () => {
    const card = state.cards[state.currentIndex];
    if (card) speak(card.exampleFr, "speak-example");
  });
  $("slow-audio").addEventListener("click", () => {
    state.slowAudio = !state.slowAudio;
    $("slow-audio").classList.toggle("is-active", state.slowAudio);
    $("slow-audio").setAttribute("aria-pressed", String(state.slowAudio));
    $("slow-audio").textContent = state.slowAudio ? "½ Slower · On" : "½ Slower";
    AppPersistence.save();
  });
  $("stop-audio").addEventListener("click", () => {
    AudioFeature.stop();
    $("speak-word").classList.remove("is-playing");
    $("speak-example").classList.remove("is-playing");
    $("audio-status").textContent = "Playback stopped.";
  });
  $("record-start").addEventListener("click", async () => {
    const card = state.cards[state.currentIndex];
    if (!card) return;
    $("record-start").disabled = true;
    $("record-stop").disabled = false;
    $("record-play").disabled = true;
    await AudioFeature.startRecording((message, active) => {
      $("record-status").textContent = message;
      if (!active && !message.startsWith("Recording")) {
        $("record-start").disabled = false;
        $("record-stop").disabled = true;
      }
    });
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      $("record-start").disabled = false;
      $("record-stop").disabled = true;
    }
  });
  $("record-stop").addEventListener("click", () => {
    AudioFeature.stopRecording(message => { $("record-status").textContent = message; });
    $("record-stop").disabled = true;
    $("record-start").disabled = false;
  });
  $("record-play").addEventListener("click", () => AudioFeature.playRecording(message => { $("record-status").textContent = message; }));
  document.addEventListener("shadowing-recorded", () => { $("record-play").disabled = false; });
  document.querySelectorAll("[data-rating]").forEach(button => button.addEventListener("click", () => rateCurrent(button.dataset.rating)));

  populateFilters();
  setTheme(state.theme);
  $("slow-audio").classList.toggle("is-active", state.slowAudio);
  $("slow-audio").setAttribute("aria-pressed", String(state.slowAudio));
  if (state.slowAudio) $("slow-audio").textContent = "½ Slower · On";
  renderTopics();
  updateHomeStats();

  // Make the dataset invariant visible in the browser console for quick verification.
  const counts = Object.values(window.TOPICS).map(topic => topic.cards.length);
  console.info(`UFAR French Flashcards ready: ${counts.length} topics, ${counts.reduce((a, b) => a + b, 0)} cards; per-topic counts: ${counts.join(", ")}`);
});
