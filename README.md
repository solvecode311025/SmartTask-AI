# Frontend-Only TaskAI

A pure frontend AI-powered task management website using standard HTML, CSS, and JavaScript.

## Features
- **Frontend SPA**: Navigates seamlessly without page reloads using DOM manipulation.
- **Persistent Data**: Uses `localStorage` to simulate a database for user sessions and tasks.
- **Simulated AI**:
  - **Natural Language Input**: Type "Finish project tomorrow" and the app extracts the "tomorrow" deadline automatically.
  - **Workload Analysis**: The AI reads your pending tasks and warns you if your schedule for today is too heavy.
  - **Smart Priority**: Tasks due today or tomorrow automatically have their priority elevated to "High".
  - **Daily Summary**: Generates a dynamic summary of your progress.
- **Modern UI**: Fully responsive CSS Grid/Flexbox design, glassmorphism cards, and a Dark Mode toggle.

## How to Run
Since this project uses only HTML, CSS, and vanilla JS (no backend, no build tools), running it is extremely simple:

1. Double-click on `index.html` to open it in any modern web browser.
   *(Alternatively, use a local server like VS Code Live Server for the best experience).*
2. Try creating a new account on the "Sign Up" page.
3. Once in the dashboard, type "Submit report tomorrow" in the Create Task input.
4. Watch the AI instantly create the task, assign the deadline, and adjust your Workload Analysis and Priority levels.

## File Structure
- `index.html`: Contains all the markup and layout containers.
- `styles.css`: Contains CSS variables, reset, styling, and animations.
- `script.js`: Contains all the logic for routing, data handling (`localStorage`), DOM updates, and AI simulation.
