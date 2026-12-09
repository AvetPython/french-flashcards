# AI_USAGE.md

Each team member used AI as a support tool during the development of the French Flashcards application. AI assistance was used for understanding code, improving functionality, debugging, and documenting the project. All generated or suggested code was reviewed and tested by the team.

## Avet — Flip Cards

- **Tools used:** ChatGPT, Gemini.
- **What I used it for:** I used ChatGPT to understand and develop the flashcard flip functionality. It helped me implement the function that switches between the English word and its French translation. Also I organised all the work and it helped me to understand the main processes, also for adding all the necessary files for addressing and for the management.
- **A prompt that mattered:** "Help me create a JavaScript function that flips a flashcard and reveals or hides the French translation."
- **What I had to correct or check:** I checked that clicking the card reveals the translation, clicking again hides it, and moving to another card resets the card to its English side.
- **Can I explain my code?** Yes. My feature uses a Boolean variable called `isFlipped`. Each click changes its value, and the application updates the card to display the appropriate side.

## Karen — Shuffle Cards

- **Tools used:** ChatGPT, Gemini.
- **What I used it for:** I used ChatGPT to understand how to shuffle flashcards randomly using JavaScript and how to preserve the existing card data.
- **A prompt that mattered:** "Explain how to use the Fisher-Yates algorithm to shuffle an array of flashcards in JavaScript."
- **What I had to correct or check:** I checked that the cards are shuffled correctly, the first card is displayed after shuffling, and known-word progress is not lost.
- **Can I explain my code?** Yes. My feature uses the Fisher-Yates algorithm to change the order of cards randomly without removing any cards.

## Mark — Known Words

- **Tools used:** ChatGPT, Gemini.
- **What I used it for:** I used ChatGPT to understand how to track vocabulary words that the user has already learned and prevent duplicate counting.
- **A prompt that mattered:** "Help me create a JavaScript feature that marks a flashcard as known and prevents the same word from being counted more than once."
- **What I had to correct or check:** I checked that marking a word as known updates the count, that the same word cannot be counted twice, and that resetting progress works correctly.
- **Can I explain my code?** Yes. My feature uses a Set to store the IDs of known words. Since each ID can appear only once, duplicate counting is prevented.

## Arsen — Progress and Score

- **Tools used:** ChatGPT, Gemini.
- **What I used it for:** I used ChatGPT to understand how to calculate learning progress and display the number and percentage of known words.
- **A prompt that mattered:** "Help me calculate the percentage of known flashcards and display the result using JavaScript."
- **What I had to correct or check:** I checked that the percentage is calculated correctly, that the progress bar changes when a word is marked as known, and that the display updates when changing topics.
- **Can I explain my code?** Yes. My feature calculates the percentage of known words by dividing the number of known words by the total number of cards and multiplying the result by 100.

## Upgrade addendum — UFAR edition

ChatGPT was also used as a development assistant for the expanded UFAR edition. Assistance covered the plain-JavaScript UI redesign, dataset structuring and enrichment, the local spaced-review scheduler, speech synthesis and optional recording workflow, accessibility-oriented labels, documentation and the no-dependency validation script.

The generated vocabulary and example content should be reviewed by a French-language teacher before being used as a formal assessment resource. Browser speech output is supplied by the learner's own browser/operating system and was not generated or uploaded by the application. The team remains responsible for testing the application on its target browsers and checking the vocabulary entries.
