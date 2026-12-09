# TESTING.md

## Automated checks

Run `node tests/validate.js` from the repository root. It checks:

- Exactly 20 topics, with exactly 50 cards in each topic (1,000 total).
- Unique card IDs and populated learning fields on all 1,000 cards.
- Context examples, translations, register notes, pronunciation guidance and cloze prompts.
- The review engine's rating updates, saved history, interval calculation and tricky-word selection.

The GitHub Actions workflow also checks local HTML assets and JavaScript syntax.

## Manual browser checklist

The following checks should be performed in the browser after opening `index.html` or serving the folder at `http://localhost:8000`:

- [ok ] Search topics by title, English word and French word.
- [ok ] Filter topics by category and difficulty.
- [ok ] Confirm every topic card shows 50 words and its progress bar.
- [ok ] Open a topic, flip a card, and test Previous, Next and Shuffle.
- [ok ] Switch between Meaning → French, French → Meaning and Fill the gap.
- [ok ] Reveal the contextual translation and switch all three register settings.
- [ok ] Open the liaison/silent-letter guide and inspect its highlights.
- [ok ] Play a French word and example; test normal and slower playback.
- [ok ] Start and stop a microphone recording on HTTPS or localhost, then play it back.
- [ok ] Rate answers Again, Hard, Good and Easy; refresh the page and confirm progress remains.
- [ok ] Confirm Review due words and Tricky / missed return the expected cards after ratings.
- [ok ] Switch Light/Dark themes and confirm the choice remains after refresh.
- [ok ] Test a narrow/mobile viewport and keyboard focus.

## Browser-specific limitations

Speech synthesis depends on installed OS/browser voices. Microphone recording requires `getUserMedia`, `MediaRecorder`, user permission and HTTPS or localhost. These capabilities are optional; the vocabulary and review features remain usable without them.

## Test record

Automated checks are run during the project upgrade. Manual browser checklist items should be checked by the project team on the devices/browsers they use; do not mark them passed without performing them.
