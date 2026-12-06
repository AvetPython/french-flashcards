# Bonjour! — French Flashcards

A one-page French vocabulary trainer for UFAR students. The interface is in English and each card asks the learner to translate an English word into French.

## Topics

Five decks, with 20 words in each:
- Animals
- Food & Drinks
- Places
- Everyday Objects
- People & Professions

## Features

- Topic menu to choose a vocabulary deck
- Tap a flashcard to reveal the French translation
- Previous and Next navigation
- Shuffle the selected deck
- Mark words as known (each word is counted only once)
- Per-topic progress bar and percentage
- Responsive layout for desktop and mobile

## Run locally

1. Download or clone the repository.
2. Open `index.html` directly in a modern browser.
3. No installation, framework, server, or build step is required.

## Project structure

- `index.html` — page structure
- `style.css` — visual design and responsive layout
- `js/data.js` — vocabulary decks
- `js/state.js` — shared application state
- `js/flip.js` — flashcard reveal feature
- `js/shuffle.js` — Fisher–Yates shuffle feature
- `js/known.js` — known-word tracking
- `js/score.js` — progress calculation
- `js/app.js` — menu, navigation, and integration

## Team contributions

Update this section with the actual team members and the work they personally complete. The initial demo and this improved version should be credited accurately.

## Notes

The Google Fonts import is optional; the app uses fallback system fonts if the font service is unavailable. All vocabulary data is stored locally in JavaScript.
