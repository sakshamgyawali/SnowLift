SnowLift AI - Intelligent Study Companion
==================================================

1. OVERVIEW
   SnowLift AI is a browser-based, offline-first study web application.
   It uses rule-based JavaScript logic (simulated AI) to convert
   study notes into conceptual flashcards instantly. It includes
   gamification, progress tracking, and productivity tools.

2. HOW TO RUN
   - Simply double-click "index.html" to open it in any modern browser.
   - No server, installation, or internet required.

3. FEATURES
   - ❄️ **Winter Theme**: Animated snow, glassmorphism, responsive UI.
   - 🧠 **Smart Generation**: Converts sentences into "Why", "How", and "Define" questions.
   - 🎮 **Gamification**: Earn XP, Level Up, and unlock Badges.
   - ⏳ **Pomodoro Timer**: Built-in 25-minute focus timer with alerts.
   - 💾 **Save Decks**: Persist your flashcards using LocalStorage.
   - 🌙 **Dark Mode**: Toggle for night-time studying.

4. FLASHCARD LOGIC EXPLAINED
   The `Generator.transform` function in script.js uses regex pattern matching:
   - Identifies "because" -> Creates "Why" questions.
   - Identifies "is a/refers to" -> Creates "Definition" questions.
   - Falls back to templated questions based on difficulty (Easy/Medium/Hard).
   - Randomly shuffles and selects 5-10 concise sentences.

5. LOCAL STORAGE
   All data (XP, Levels, Saved Decks) is stored in your browser's
   Local Storage. It will persist even if you close the window.
   To reset, clear your browser cache for this file.

6. FILE STRUCTURE
   /index.html   - Main structure and layout
   /style.css    - Winter theme, animations, unresponsive design
   /script.js    - Core logic, state management, gamification
   /README.txt   - This documentation

7. COMPATIBILITY
   Works on Chrome, Firefox, Edge, Safari (Desktop & Mobile).

Built with simple Vanilla HTML/CSS/JS.
Happy Studying!
