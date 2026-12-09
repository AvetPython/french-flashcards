# Bonjour! — UFAR French Flashcards

A lightweight, browser-based French vocabulary trainer, updated with a 1,000-card library, pronunciation tools, contextual examples and spaced review. The project remains plain HTML, CSS and JavaScript: no framework, package manager, backend or build step is required.

## Vocabulary library

The dataset contains **20 topics × 50 cards = 1,000 cards**. The original 100 cards in the first five topics were retained, and the topics were expanded to 50 cards each.

| # | Topic | Cards |
|---:|---|---:|
| 1 | Animals | 50 |
| 2 | Food & Drinks | 50 |
| 3 | Places | 50 |
| 4 | Everyday Objects | 50 |
| 5 | People & Professions | 50 |
| 6 | Family & Relationships | 50 |
| 7 | Home & Household | 50 |
| 8 | Clothing & Accessories | 50 |
| 9 | Body & Well-being | 50 |
| 10 | Travel & Transport | 50 |
| 11 | Nature & Weather | 50 |
| 12 | School & Learning | 50 |
| 13 | Work & Business | 50 |
| 14 | Emotions & Personality | 50 |
| 15 | Daily Routines & Actions | 50 |
| 16 | Time & Calendar | 50 |
| 17 | Communication & Technology | 50 |
| 18 | City & Public Services | 50 |
| 19 | Leisure & Sports | 50 |
| 20 | Arts & Culture | 50 |
| | **Total** | **1,000** |

Every card has an English prompt, French equivalent, contextual French sentence, English sentence translation, micro-scene, nuance/usage note, three register notes, difficulty level, liaison example and explanation, silent-final-letter guidance, and a cloze version of its example.

## Features

### 1. Vocabulary discovery and progress
- Search by topic name, description, English word or French word.
- Filter the topic list by category and difficulty.
- Each topic card shows its category, card count and saved progress.
- The UFAR palette uses university-inspired blue, red and white; Light and Dark themes are available.

### 2. Audio and pronunciation
- **Word audio** and **Example audio** use the browser Web Speech API (`speechSynthesis`) with `fr-FR` as the requested language.
- The app prefers a `fr-FR` voice, then any available French voice. When no French voice is listed, it still asks the browser speech engine for `fr-FR` and displays a fallback notice.
- **Slower** toggles the speech rate between normal and 0.72×.
- **Liaison & silent-letter guide** displays a highlighted liaison example and a note about the target word's likely silent final letter.
- **Record & compare** records a short learner sample with `MediaRecorder`. Play the reference word/example first, record your voice, then play your recording for A/B comparison. The recording stays in the current browser tab and is not uploaded.

### 3. Context and register
- Each card includes a French micro-scene and a separate English translation that can be revealed on demand.
- A register switcher displays **Soutenu**, **Courant** or **Familier** guidance for the current item.
- Nuance notes explain usage distinctions and selected false friends (for example, *librairie* vs *bibliothèque* and *attendre* vs *assister à*).

### 4. Smart review
- Study in **Meaning → French**, **French → Meaning** or **Fill the gap** mode.
- Reveal the answer and rate recall as **Again**, **Hard**, **Good** or **Easy**.
- Again cards are scheduled again after about one minute; Hard, Good and Easy start at approximately 1, 2 and 4 days respectively. Successful intervals grow at different rates.
- Missed, hard or hesitant cards appear in **Tricky / missed** review. **Review due words** collects cards whose scheduled date has arrived.
- Reviews, accuracy, per-card streak, overall current/best streak, response time, rating and known-word progress are saved in `localStorage` on the device.

## Run the app

1. Download or clone this repository.
2. Open the project folder.
3. Open `index.html` in a current browser, or serve the folder from a local static server.
4. Choose a topic or start a review session.

For example, with Python installed, run this command from the project folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Browser notes

- Speech synthesis depends on the operating system and browser's installed voices. Voice names and sound quality vary. The app requests `fr-FR`; it cannot install a French voice for the user.
- Microphone recording requires a supported browser, permission to use the microphone and a secure context. Use **HTTPS** or **localhost**; opening the app from an ordinary `file://` path may not allow microphone access. If permission is denied, the rest of the app still works.
- Progress is stored in that browser's local storage. It is not synced between devices and may be removed when browser data is cleared.
- The first load is local and does not fetch the dataset from a server. The 1,000 cards are stored in a compact static JavaScript data file.

## Project structure

```text
french-flashcards-main/
├── index.html
├── style.css
├── js/
│   ├── app.js          # UI controller, search, sessions and event wiring
│   ├── audio.js        # Speech synthesis and microphone shadowing
│   ├── data.js         # 20 topics and 1,000 enriched flashcards
│   ├── review.js       # Spaced-repetition scheduling and review statistics
│   └── state.js        # Shared state and localStorage persistence
├── features/
│   ├── feature1.js     # Flip cards (Avet's original contribution)
│   ├── feature2.js     # Shuffle (Karen's original contribution)
│   ├── feature3.js     # Known words (Mark's original contribution)
│   └── feature4.js     # Progress display (Arsen's original contribution)
├── tests/
│   └── validate.js     # Dataset and review-engine checks
├── .github/workflows/
│   └── check.yml       # Automated project and data validation
├── README.md
├── TESTING.md
└── AI_USAGE.md
```

## Quality checks

Run the included no-dependency checks with:

```bash
node tests/validate.js
```

The script verifies 20 topics, 50 cards per topic, 1,000 cards overall, required fields and core review-engine behavior. The GitHub Actions workflow runs the same dataset validation and JavaScript syntax checks on pushes and pull requests.

**Bon courage!** 🇫🇷
