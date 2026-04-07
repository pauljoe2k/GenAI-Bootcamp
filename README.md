# ClearMail AI

ClearMail AI (formerly ClearMail) is an intelligent, context-aware email rewriting assistant engineered to elevate professional communication. It ensures that every email you send matches your desired tone, fits your exact context, and achieves maximum clarity.

## 🚀 Features

- **9 Professional Tones:** Choose from a wide range of strict rewriting tones, including *Formal*, *Diplomatic*, *Persuasive*, *Assertive*, and more.
- **Context Injection:** Supply your personal role and the recipient's context (e.g., "Angel Investor", "Angry Customer") so the AI calibrates the exact vocabulary needed.
- **Real-Time Streaming:** The backend streams the rewritten text token-by-token directly to your screen, removing the anxiety of staring at loading spinners.
- **AI Scorecard & Metrics:** Evaluates your rewrite across 5 different axes—Clarity, Politeness, Persuasiveness, Actionability, and Professionalism.
- **Intent Detection & Subject Lines:** Automatically classifies the core intent of your email and instantly generates 3 custom-crafted subject lines to maximize open rates.
- **History & Analytics Dashboard:** Locally stores your rewrite history and aggregates statistics so you can track how your communication improves over time.
- **Google Chrome Web Extension Setup:** Comes pre-configured via `@crxjs/vite-plugin` to instantly export and run natively as a Manifest V3 Chrome Extension alongside your inbox.

## 🏗️ Architecture

ClearMail AI utilizes a custom **Dual-Prompt Pipeline** architecture:
1. **Request 1 (Streaming):** Bypasses strict JSON overhead to stream rewriting token-by-token using continuous chunked HTTP delivery.
2. **Request 2 (Analysis):** Executes a concurrent LLM call enforcing rigid JSON syntax to extract scoring logic and intent data. The moment streaming finishes, the AI insights seamlessly populate on the Dashboard.

## 💻 Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, CRXJS (Chrome Extension packaging).
- **Backend:** Node.js, Express.js.
- **AI Integration:** Google Gemini 1.5 Flash (Primary) / OpenAI GPT-4o-mini (Fallback).

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- A Gemini API Key or OpenAI API Key

### Running Locally

1. **Configure Environment Variables:**
   Navigate into the `Backend/` directory and create a `.env` file:
   ```env
   GEMINI_API_KEY=your_gemini_key_here
   OPENAI_API_KEY=your_openai_key_here
   PORT=5175
   ```

2. **Start the Backend Server:**
   ```bash
   cd Backend
   npm install
   node index.js
   ```

3. **Start the Frontend Client:**
   Open a new terminal window:
   ```bash
   cd Frontend
   npm install
   npm run dev
   ```
   *Your app will launch locally on `http://localhost:5173`. If testing without a backend, click on "Settings" in the app portal and enable "Demo Mode".*

### Building the Chrome Extension

1. **Navigate to the Frontend directory:**
   ```bash
   cd Frontend
   ```
2. **Build the extension:**
   ```bash
   npm run build
   ```
3. **Load into Chrome:**
   - Open Chrome and navigate to `chrome://extensions/`.
   - Enable **Developer Mode** in the top right.
   - Click **Load unpacked** and select the resulting `/Frontend/dist` directory.
   - Simply configure your backend URL in the extension's Settings modal, and ClearMail AI is now installed alongside you workflow!
