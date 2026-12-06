// Feature 4
// Owner: Arsen
// What this feature does: Calculate and display progress for the selected topic.
//
// Write your code below. Only change this file and your own section in index.html.
// Keep any data (word lists, questions, recipes) inside this file.

window.ScoreFeature = {
  update() {
    const state = window.AppState;
    const total = state.cards.length;
    const known = state.knownWords.size;
    const percent = total ? Math.round((known / total) * 100) : 0;

    document.getElementById("known-count").textContent = `${known} known`;
    document.getElementById("progress-fraction").textContent =
      `${known} / ${total} words known`;
    document.getElementById("progress-percent").textContent = `${percent}%`;
    document.getElementById("progress-fill").style.width = `${percent}%`;
  }
};
