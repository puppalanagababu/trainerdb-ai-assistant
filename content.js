/**
 * TrainerDB AI Assistant - Content Script
 * Extracts page metadata, outline navigation, key takeaways, and injects an in-page productivity dock.
 */

// Helper to extract structural headings for TOC
function extractOutline(root) {
  const headings = root.querySelectorAll("h1, h2, h3, h4");
  const outline = [];

  headings.forEach((h, index) => {
    const text = h.innerText.trim();
    if (!text) return;

    // Ensure the heading has an ID or index anchor for smooth scrolling
    if (!h.id) {
      h.id = `tdb-heading-${index}`;
    }

    outline.push({
      id: h.id,
      level: parseInt(h.tagName.substring(1), 10),
      text: text.length > 50 ? text.substring(0, 47) + "..." : text
    });
  });

  return outline;
}

// Helper to extract key bullet points and high-value sentences
function extractKeyTakeaways(root) {
  const takeaways = [];
  
  // Look for list items, blockquotes, or bold lead-ins
  const candidates = root.querySelectorAll("ul > li, ol > li, blockquote, p > strong:first-child");
  
  candidates.forEach((el) => {
    const text = el.innerText.trim();
    if (text.length >= 20 && text.length <= 250 && !takeaways.includes(text)) {
      takeaways.push(text);
    }
  });

  // If no lists/quotes found, extract first 3 non-empty paragraphs
  if (takeaways.length === 0) {
    const paragraphs = root.querySelectorAll("p");
    paragraphs.forEach((p) => {
      const text = p.innerText.trim();
      if (text.length >= 40 && text.length <= 220 && takeaways.length < 3) {
        takeaways.push(text);
      }
    });
  }

  return takeaways.slice(0, 5); // Return top 5
}

// Main page analysis function
function extractPage() {
  const root = document.querySelector("main, article, [role='main']") || document.body;
  const rawText = (root.innerText || "").replace(/\s+/g, " ").trim();
  const words = rawText ? rawText.split(/\s+/).length : 0;
  const chars = rawText.length;
  const readingTime = Math.max(1, Math.ceil(words / 200));

  const codeBlocksCount = root.querySelectorAll("pre, code").length;
  const tablesCount = root.querySelectorAll("table").length;

  return {
    title: document.title.trim() || "Untitled TrainerDB Page",
    url: window.location.href,
    text: rawText,
    words,
    chars,
    readingTime,
    codeBlocksCount,
    tablesCount,
    outline: extractOutline(root),
    takeaways: extractKeyTakeaways(root)
  };
}

// Handle scroll navigation to headers
function scrollToHeader(headerId) {
  const target = document.getElementById(headerId);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    
    // Add temporary visual highlight
    const originalBg = target.style.backgroundColor;
    const originalTransition = target.style.transition;
    target.style.transition = "background-color 0.4s ease";
    target.style.backgroundColor = "rgba(99, 102, 241, 0.25)";
    
    setTimeout(() => {
      target.style.backgroundColor = originalBg;
      setTimeout(() => {
        target.style.transition = originalTransition;
      }, 400);
    }, 1500);
  }
}

// In-Page Floating Toolbar Widget
function injectFloatingToolbar() {
  if (document.getElementById("trainerdb-assistant-dock")) return;

  const dock = document.createElement("div");
  dock.id = "trainerdb-assistant-dock";
  dock.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 999999;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: rgba(15, 23, 42, 0.88);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 9999px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
    font-family: system-ui, -apple-system, sans-serif;
    color: #f8fafc;
    font-size: 13px;
    transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  `;

  dock.innerHTML = `
    <span style="font-weight: 700; color: #818cf8; font-size: 12px; letter-spacing: 0.05em; padding-right: 4px;">⚡ TDB</span>
    <button id="tdb-btn-focus" title="Toggle Focus Mode" style="background: transparent; border: none; color: #cbd5e1; cursor: pointer; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 500; transition: background 0.2s;">🎯 Focus</button>
    <button id="tdb-btn-copy" title="Copy Page Text" style="background: transparent; border: none; color: #cbd5e1; cursor: pointer; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 500; transition: background 0.2s;">📋 Copy</button>
    <button id="tdb-btn-top" title="Scroll to Top" style="background: transparent; border: none; color: #cbd5e1; cursor: pointer; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 500; transition: background 0.2s;">🔝 Top</button>
  `;

  document.body.appendChild(dock);

  // Focus mode state
  let focusActive = false;
  const focusBtn = dock.querySelector("#tdb-btn-focus");
  const copyBtn = dock.querySelector("#tdb-btn-copy");
  const topBtn = dock.querySelector("#tdb-btn-top");

  focusBtn.addEventListener("click", () => {
    focusActive = !focusActive;
    focusBtn.style.color = focusActive ? "#38bdf8" : "#cbd5e1";
    focusBtn.style.background = focusActive ? "rgba(56, 189, 248, 0.15)" : "transparent";

    const mainContent = document.querySelector("main, article, [role='main']");
    if (mainContent) {
      if (focusActive) {
        mainContent.style.maxWidth = "800px";
        mainContent.style.margin = "0 auto";
        mainContent.style.boxShadow = "0 0 0 9999px rgba(15, 23, 42, 0.75)";
        mainContent.style.position = "relative";
        mainContent.style.zIndex = "99999";
        mainContent.style.transition = "all 0.3s ease";
      } else {
        mainContent.style.maxWidth = "";
        mainContent.style.margin = "";
        mainContent.style.boxShadow = "";
        mainContent.style.zIndex = "";
      }
    }
  });

  copyBtn.addEventListener("click", () => {
    const page = extractPage();
    navigator.clipboard.writeText(page.text).then(() => {
      const origText = copyBtn.innerText;
      copyBtn.innerText = "✓ Copied!";
      copyBtn.style.color = "#4ade80";
      setTimeout(() => {
        copyBtn.innerText = origText;
        copyBtn.style.color = "#cbd5e1";
      }, 1800);
    });
  });

  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Extension message listener
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "TRAINERDB_GET_PAGE") {
    sendResponse({ ok: true, page: extractPage() });
  } else if (message.type === "TRAINERDB_SCROLL_TO_HEADER") {
    scrollToHeader(message.headerId);
    sendResponse({ ok: true });
  } else if (message.type === "TRAINERDB_TOGGLE_FOCUS") {
    const focusBtn = document.querySelector("#tdb-btn-focus");
    if (focusBtn) focusBtn.click();
    sendResponse({ ok: true });
  }
});

// Initialize floating dock when page loads
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", injectFloatingToolbar);
} else {
  injectFloatingToolbar();
}
