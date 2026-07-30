# 🚀 TrainerDB AI Assistant (Chrome Extension)

A high-performance, visually stunning Chrome Extension (Manifest V3) built to supercharge productivity and learning on **[TrainerDB](https://trainerdb.com)**.

---

## 🎯 What it does

TrainerDB pages contain structured technical content, code snippets, and long documentation. **TrainerDB AI Assistant** brings an intelligent companion right into your browser with zero latency:

- **⚡ AI-Style Page Summarizer & Key Takeaways**: Automatically extracts essential takeaways, lists, and key sentences directly from the page using smart client-side heuristics.
- **📌 Interactive Table of Contents (Outline Navigation)**: Scans page headings (H1–H4) and lets you jump directly to any section with a smooth scroll and glowing visual highlight.
- **📊 Page Metrics & Readability Insights**: Instantly displays word counts, estimated reading time, code blocks count, and data tables count.
- **📝 URL-Specific Private Notes & Tagging**: Saves private notes for each individual TrainerDB URL in Chrome's local storage with auto-saving, character counter, and quick tag pills (`#Important`, `#FollowUp`, `#Question`, `#KeyConcept`).
- **🔖 Global Saved Library & Live Search**: Easily search across all notes and saved bookmarks from any TrainerDB page in one consolidated library tab.
- **📦 Clean Exporters (Markdown & JSON)**: Export the complete page content, summary, and metadata into Clean Markdown (`.md`) or structured JSON (`.json`) with a single click.
- **🎯 In-Page Productivity Dock & Focus Mode**: Injects a sleek floating widget on TrainerDB pages providing quick access to Focus Mode (dims background distractions), top scrolling, and clean clipboard copy.
- **🌙 Dark / Light Glassmorphism UI**: Premium design system with vibrant gradients, dark mode toggle, micro-animations, and full accessibility support.

---

## 💡 Why this exists

Reading through detailed documentation or complex pages often requires three repetitive actions:
1. Skimming for key takeaways and page structure.
2. Taking quick notes tied to specific sections.
3. Exporting clean data or focusing without UI clutter.

TrainerDB AI Assistant unifies these tasks into one seamlessly integrated Chrome popup and floating dock—making learning, note-taking, and documentation scanning faster and more enjoyable.

---

## 🛠️ Project Structure

```text
trainerdb-ai-assistant/
├── manifest.json       # Manifest V3 configuration, permissions & content script match rules
├── popup.html          # Modern 4-tab dashboard markup (Insights, Notes, Tools, Saved Library)
├── popup.css           # Custom Glassmorphism CSS design system with Dark/Light theme variables
├── popup.js            # Tab switcher, TOC navigation handler, note manager, exporters & search logic
├── content.js          # DOM extraction engine, smooth scroll scroll-to-header, and floating dock widget
├── background.js       # Manifest V3 service worker, context menus ("Summarize", "Save Selection"), & badge indicators
└── icons/              # Extension icons
```

---

## ⚙️ Installation Guide (Chrome Unpacked)

1. Download or clone this repository to your local machine.
2. Open Google Chrome and navigate to `chrome://extensions` in the address bar.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** in the top-left menu.
5. Select the `trainerdb-ai-assistant` project directory (the folder containing `manifest.json`).
6. Visit **[https://trainerdb.com](https://trainerdb.com)** (or `http://localhost`), then click the extension icon in your Chrome toolbar!

---

## 📋 Features & Evaluation Criteria Alignment

| Criteria | Implementation Highlights |
| :--- | :--- |
| **🧠 Problem Solving** | Solves context-switching by combining local note-taking, page summarization, outline navigation, and export tools. |
| **💻 Code Quality** | Modular, well-commented Manifest V3 architecture with zero external runtime dependencies. |
| **⚙️ Functionality** | Local NLP summary heuristics, smooth scrolling anchor highlights, context menu actions, and JSON/Markdown file generation. |
| **🎨 User Experience** | Glassmorphism aesthetics, HSL color tokens, dark/light theme toggle, toast alerts, and responsive metrics grid. |
| **💡 Creativity** | In-page floating productivity dock with Focus Mode dimming and right-click context menu "Save selection to notes". |

---

## 📝 Assumptions and Limitations

- **Domain Scope**: Configured for `trainerdb.com`, `www.trainerdb.com`, and local dev environments (`localhost`, `127.0.0.1`).
- **Privacy First**: All notes and settings are stored locally inside Chrome (`chrome.storage.local`). No data is sent to external servers.
- **Client-Side Summarization**: Uses structural NLP heuristics (heading hierarchy, bullet extraction, paragraph scoring) so it works 100% offline with zero API cost.
