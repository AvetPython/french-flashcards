// Dependency-free integrity and review-engine tests. Run: node tests/validate.js
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const files = ["js/data.js", "js/state.js", "js/review.js", "features/feature1.js", "features/feature2.js", "features/feature3.js", "features/feature4.js", "js/audio.js", "js/app.js"];

for (const file of files) {
  new vm.Script(fs.readFileSync(path.join(root, file), "utf8"), { filename: file });
}
console.log(`PASS: syntax checked ${files.length} JavaScript files`);

const appSource = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
if (!appSource.includes('window.AppUI = Object.freeze({ renderCard })')) {
  throw new Error("The app does not expose the shared card renderer");
}
for (const featureFile of ["features/feature1.js", "features/feature2.js", "features/feature3.js"]) {
  const source = fs.readFileSync(path.join(root, featureFile), "utf8");
  if (!source.includes("window.AppUI.renderCard()")) {
    throw new Error(`${featureFile} does not use the shared renderer`);
  }
}
console.log("PASS: flip, shuffle and known-word features use the shared card renderer");

const storage = new Map();
const context = vm.createContext({
  window: {},
  localStorage: {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, value)
  },
  console,
  Date,
  Math,
  JSON,
  Set,
  Object,
  Array,
  String,
  Number,
  Boolean,
  Blob,
  URL,
  navigator: {},
  document: { dispatchEvent() {} },
  CustomEvent: function CustomEvent() {},
  Audio: function Audio() {}
});
context.window.window = context.window;
for (const file of ["js/data.js", "js/state.js", "js/review.js", "features/feature3.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
}

const topics = context.window.TOPICS;
const topicEntries = Object.entries(topics);
const cardList = topicEntries.flatMap(([topicKey, topic]) => topic.cards.map(card => ({ ...card, _topicKey: topicKey })));
const requiredFields = [
  "id", "english", "french", "exampleFr", "exampleEn", "microScene", "microSceneEn", "nuance",
  "register", "registerNotes", "difficulty", "liaisonSample", "liaisonNote", "silentNote", "cloze"
];
if (topicEntries.length !== 20) throw new Error(`Expected 20 topics, found ${topicEntries.length}`);
for (const [key, topic] of topicEntries) {
  if (topic.cards.length !== 50) throw new Error(`${key} has ${topic.cards.length} cards instead of 50`);
}
if (cardList.length !== 1000) throw new Error(`Expected 1,000 cards, found ${cardList.length}`);
const ids = new Set();
for (const card of cardList) {
  if (ids.has(card.id)) throw new Error(`Duplicate card ID: ${card.id}`);
  ids.add(card.id);
  for (const field of requiredFields) {
    if (card[field] === undefined || card[field] === null || card[field] === "") throw new Error(`${card.id} is missing ${field}`);
  }
  for (const register of ["Soutenu", "Courant", "Familier"]) {
    if (!card.registerNotes[register]) throw new Error(`${card.id} is missing ${register} guidance`);
  }
  if (!card.cloze.includes("________")) throw new Error(`${card.id} has no cloze blank`);
  if (/placeholder|lorem ipsum|todo|example sentence/i.test(JSON.stringify(card))) throw new Error(`${card.id} contains placeholder wording`);
}
if (topics.animals.cards[0].english !== "Dog" || topics.animals.cards[0].french !== "chien") throw new Error("Original Animals starter card changed");
if (topics.food.cards[0].english !== "Bread" || topics.food.cards[0].french !== "pain") throw new Error("Original Food starter card changed");
console.log("PASS: 20 topics × 50 cards = 1,000 fully populated cards; IDs and register fields are valid");

const appState = context.window.AppState;
const sample = { ...topics.animals.cards[0], _topicKey: "animals" };
const now = Date.now();
context.window.ReviewFeature.record(sample, "Good", 2500);
let record = appState.reviewHistory[sample.id];
if (!record || record.reviews !== 1 || record.intervalDays !== 2 || record.lastRating !== "Good") throw new Error("Good rating did not schedule a 2-day first interval");
if (!appState.knownByTopic.animals.has(sample.id)) throw new Error("Good rating did not update known progress");
context.window.ReviewFeature.record(sample, "Again", 12000);
record = appState.reviewHistory[sample.id];
if (record.lapses !== 1 || record.streak !== 0 || record.dueAt <= now) throw new Error("Again rating did not reset streak and schedule a short retry");
if (!context.window.ReviewFeature.trickyCards().some(card => card.id === sample.id)) throw new Error("Missed card did not enter tricky review");
record.dueAt = 0;
if (!context.window.ReviewFeature.dueCards().some(card => card.id === sample.id)) throw new Error("Overdue card was not found by due review");
for (let i = 0; i < 3; i++) context.window.ReviewFeature.record(sample, "Good", 1800);
if (appState.currentStreak !== 3 || appState.bestStreak < 3) throw new Error("Review streak was not tracked");
if (context.window.ReviewFeature.trickyCards().some(card => card.id === sample.id)) throw new Error("Recovered card remained in tricky review");
if (!storage.has("ufar-french-flashcards-v2")) throw new Error("Review progress was not saved to localStorage");
console.log("PASS: Again/Good scheduling, due/tricky selection, streaks, and localStorage persistence");
console.log("ALL VALIDATION CHECKS PASSED");
