# Autonomous AI IDE

This project represents the foundation of an "Autonomous AI IDE," a platform designed to go beyond typical code-generation constraints found in current tools.

## The Concept

Instead of just returning text completions like a standard chat interface, this IDE gives an AI system direct access to a backend shell environment.
By connecting via WebSockets to a robust backend wrapper (running `node-pty`), the system behaves similarly to autonomous CLI agents (like Gemini CLI or Claude Code) but integrates them tightly into a full IDE UI.

### Architecture

- **Backend:** Node.js, Express, and WebSockets. Uses `node-pty` to spawn actual shell processes (bash or powershell) and multiplex standard input/output.
- **Frontend:** HTML/CSS/JS.
  - **Monaco Editor:** Provides high-end code editing.
  - **xterm.js:** Provides a fully-featured terminal emulator embedded in the browser, hooked directly to the backend shell.
  - **AI Planner Panel:** Displays the "thoughts", "plans", and recursive execution loops the AI agent takes when granted autonomous control.

## Running the IDE

1. Ensure dependencies are installed: `npm install`
2. Start the server: `node server.js`
3. Visit `http://localhost:3000` in your browser.