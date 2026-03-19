# 🌍 LingoLive AI - Your 24/7 Language Learning Partner

LingoLive is an immersive, AI-powered language learning application built with **Gemini 2.0 Flash**. It provides a zero-friction way to practice new languages through real-time voice conversations, structured lessons, and interactive quizzes.

![Banner](https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6)

## 📱 Screenshots

<div align="center">
  <img src="public/images/Web.png" width="800" alt="Web Version" />
  <br />
  <img src="public/images/Mobile.png" width="300" alt="Mobile Version" />
</div>

## ✨ Key Features

*   **🎙️ Multimodal Live Practice**: Practice speaking with an AI partner using Gemini's state-of-the-art Multimodal Live API (Low-latency voice interaction).
*   **📚 Structured Lessons**: Learning paths from Essential to Advanced, covering Travel, Social, and Professional topics.
*   **🧠 AI-Generated Quizzes**: Dynamically generated assessments to test your progress in real-time.
*   **📖 Smart Dictionary**: Deep-dive into vocabulary with full cultural and linguistic context.
*   **💎 Premium UI**: Built with a sleek, dark-mode first design using Framer Motion (motion/react) and Tailwind CSS.

## 🚀 Getting Started

### Prerequisites

*   [Node.js](https://nodejs.org/) (v18 or later recommended)
*   A Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### Local Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/fakhrizafauzi/lingolearn.git
    cd lingolive-ai
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a `.env.local` file in the root directory and add your API key:
    ```env
    VITE_GEMINI_API_KEY=your_gemini_api_key_here
    ```

4.  **Launch the development server**:
    ```bash
    npm run dev
    ```

## 🛠️ Tech Stack

*   **Core**: React 19, TypeScript
*   **AI Engine**: Google Gemini 2.0 Flash (Multimodal Live API)
*   **Styling**: Tailwind CSS 4
*   **Animations**: Motion (Framer Motion)
*   **Icons**: Lucide React
*   **Build Tool**: Vite

## 📦 Deployment

This project is configured for deployment to **GitHub Pages**.

1.  **Direct Build**:
    ```bash
    npm run build
    ```
    The production-ready files will be in the `dist` folder.

2.  **Auto-Deploy**:
    ```bash
    npm run deploy
    ```
    This will build the project and push the `dist` folder to the `gh-pages` branch using the `gh-pages` utility.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

<div align="center">
  Built with ❤️ using Gemini AI
</div>
