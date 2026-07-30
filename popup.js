/**
 * TrainerDB AI Assistant - Popup Script
 * Manages tabs, page analysis display, TOC scroll events, private notes, exporters, library search, and theme state.
 */

// UI Elements Map
const elements = {
  themeToggle: document.querySelector("#theme-toggle"),
  sunIcon: document.querySelector("#theme-icon-sun"),
  moonIcon: document.querySelector("#theme-icon-moon"),
  tabs: document.querySelectorAll(".nav-tab"),
  panes: document.querySelectorAll(".tab-pane"),
  pageTitle: document.querySelector("#page-title"),
  pageBanner: document.querySelector("#page-banner"),
  
  // Metrics
  metricWords: document.querySelector("#metric-words"),
  metricTime: document.querySelector("#metric-time"),
  metricCode: document.querySelector("#metric-code"),
  metricTables: document.querySelector("#metric-tables"),
  
  // Lists
  takeawaysList: document.querySelector("#takeaways-list"),
  outlineList: document.querySelector("#outline-list"),
  
  // Notes
  notesInput: document.querySelector("#notes-input"),
  saveNotesBtn: document.querySelector("#save-notes-btn"),
  saveState: document.querySelector("#save-state"),
  charCount: document.querySelector("#char-count"),
  tagPills: document.querySelectorAll(".tag-pill"),
  
  // Exporters & Tools
  btnExportMd: document.querySelector("#btn-export-md"),
  btnExportJson: document.querySelector("#btn-export-json"),
  btnCopyText: document.querySelector("#btn-copy-text"),
  btnFocusMode: document.querySelector("#btn-focus-mode"),
  
  // Library
  librarySearch: document.querySelector("#library-search"),
  libraryList: document.querySelector("#library-list"),
  
  // Global Toast
  toast: document.querySelector("#toast")
};

let currentTab = null;
let currentPage = null;

// Helper: Show toast notification
function showToast(message) {
  elements.toast.textContent = message;
  window.setTimeout(() => {
    if (elements.toast.textContent === message) elements.toast.textContent = "";
  }, 2600);
}

// Helper: Note key for chrome.storage.local
function noteKey() {
  return currentTab?.url ? `trainerdb-note:${currentTab.url}` : null;
}

// Theme Toggle Setup
async function initTheme() {
  const result = await chrome.storage.local.get("theme");
  const theme = result.theme || "dark";
  document.documentElement.setAttribute("data-theme", theme);
  updateThemeIcons(theme);
}

function updateThemeIcons(theme) {
  if (theme === "dark") {
    elements.sunIcon.classList.remove("hidden");
    elements.moonIcon.classList.add("hidden");
  } else {
    elements.sunIcon.classList.add("hidden");
    elements.moonIcon.classList.remove("hidden");
  }
}

elements.themeToggle.addEventListener("click", async () => {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);
  updateThemeIcons(newTheme);
  await chrome.storage.local.set({ theme: newTheme });
});

// Tab Navigation Logic
elements.tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetPaneId = tab.getAttribute("data-tab");

    elements.tabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    elements.panes.forEach((p) => p.classList.remove("active"));

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    document.querySelector(`#${targetPaneId}`).classList.add("active");

    if (targetPaneId === "tab-library") {
      loadLibrary();
    }
  });
});

// Get Active Chrome Tab
async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

// Request Page Data from Content Script
async function requestPageData() {
  if (!currentTab?.id) throw new Error("No active tab.");
  const response = await chrome.tabs.sendMessage(currentTab.id, { type: "TRAINERDB_GET_PAGE" });
  if (!response?.ok) throw new Error("Unable to extract page context.");
  return response.page;
}

// Display Page Analysis
function renderAnalysis(page) {
  currentPage = page;
  elements.pageTitle.textContent = page.title;
  
  elements.metricWords.textContent = page.words.toLocaleString();
  elements.metricTime.textContent = `${page.readingTime}m`;
  elements.metricCode.textContent = page.codeBlocksCount;
  elements.metricTables.textContent = page.tablesCount;

  // Render Key Takeaways
  elements.takeawaysList.innerHTML = "";
  if (page.takeaways && page.takeaways.length > 0) {
    page.takeaways.forEach((item) => {
      const div = document.createElement("div");
      div.className = "takeaway-item";
      div.textContent = item;
      elements.takeawaysList.appendChild(div);
    });
  } else {
    elements.takeawaysList.innerHTML = '<p class="empty-state">No takeaways extracted for this page.</p>';
  }

  // Render Page Outline (TOC)
  elements.outlineList.innerHTML = "";
  if (page.outline && page.outline.length > 0) {
    page.outline.forEach((heading) => {
      const div = document.createElement("div");
      div.className = `outline-item outline-level-${heading.level}`;
      div.textContent = heading.text;
      div.addEventListener("click", () => {
        chrome.tabs.sendMessage(currentTab.id, {
          type: "TRAINERDB_SCROLL_TO_HEADER",
          headerId: heading.id
        });
        showToast(`Scrolled to "${heading.text}"`);
      });
      elements.outlineList.appendChild(div);
    });
  } else {
    elements.outlineList.innerHTML = '<p class="empty-state">No outline headings found on this page.</p>';
  }

  // Enable buttons
  [elements.btnExportMd, elements.btnExportJson, elements.btnCopyText, elements.btnFocusMode, elements.notesInput, elements.saveNotesBtn].forEach((el) => {
    if (el) el.disabled = false;
  });
}

// Load Notes for Current URL
async function loadNotes() {
  const key = noteKey();
  if (!key) return;
  const result = await chrome.storage.local.get(key);
  const text = result[key] || "";
  elements.notesInput.value = text;
  updateCharCount();
}

function updateCharCount() {
  const length = elements.notesInput.value.length;
  elements.charCount.textContent = `${length.toLocaleString()} chars`;
}

elements.notesInput.addEventListener("input", updateCharCount);

// Save Notes Action
elements.saveNotesBtn.addEventListener("click", async () => {
  const key = noteKey();
  if (!key) return;
  try {
    await chrome.storage.local.set({ [key]: elements.notesInput.value.trim() });
    elements.saveState.textContent = "Saved";
    setTimeout(() => { elements.saveState.textContent = ""; }, 2200);
    showToast("Notes saved locally.");
  } catch (_err) {
    showToast("Could not save notes.");
  }
});

// Insert Quick Tag Pills
elements.tagPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    if (elements.notesInput.disabled) return;
    const tag = pill.getAttribute("data-tag");
    const pos = elements.notesInput.selectionStart || elements.notesInput.value.length;
    const current = elements.notesInput.value;
    const updated = current.slice(0, pos) + (pos > 0 && current[pos - 1] !== " " ? " " : "") + tag + " " + current.slice(pos);
    elements.notesInput.value = updated;
    updateCharCount();
    elements.notesInput.focus();
  });
});

// Export Clean Markdown
elements.btnExportMd.addEventListener("click", () => {
  if (!currentPage) return;
  const mdContent = `# ${currentPage.title}

- **Source**: ${currentPage.url}
- **Words**: ${currentPage.words.toLocaleString()}
- **Estimated Reading Time**: ${currentPage.readingTime} minutes

## Key Takeaways
${currentPage.takeaways.map((t) => `- ${t}`).join("\n")}

## Page Content
${currentPage.text}
`;

  downloadFile(`${slugify(currentPage.title)}.md`, mdContent, "text/markdown");
  showToast("Exported Markdown file.");
});

// Export JSON
elements.btnExportJson.addEventListener("click", () => {
  if (!currentPage) return;
  const jsonContent = JSON.stringify(currentPage, null, 2);
  downloadFile(`${slugify(currentPage.title)}.json`, jsonContent, "application/json");
  showToast("Exported JSON file.");
});

// Copy Text
elements.btnCopyText.addEventListener("click", async () => {
  if (!currentPage) return;
  try {
    await navigator.clipboard.writeText(currentPage.text);
    showToast(`Copied ${currentPage.words.toLocaleString()} words.`);
  } catch (_err) {
    showToast("Copy failed.");
  }
});

// Toggle Focus Mode
elements.btnFocusMode.addEventListener("click", () => {
  if (!currentTab?.id) return;
  chrome.tabs.sendMessage(currentTab.id, { type: "TRAINERDB_TOGGLE_FOCUS" });
  showToast("Toggled In-Page Focus Mode.");
});

// Download Helper
function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") || "trainerdb-export";
}

// Load Saved Library Notes
async function loadLibrary(filterText = "") {
  const allData = await chrome.storage.local.get(null);
  const items = [];

  for (const [key, value] of Object.entries(allData)) {
    if (key.startsWith("trainerdb-note:") && value && typeof value === "string") {
      const url = key.replace("trainerdb-note:", "");
      if (!filterText || url.toLowerCase().includes(filterText.toLowerCase()) || value.toLowerCase().includes(filterText.toLowerCase())) {
        items.push({ url, notes: value });
      }
    }
  }

  elements.libraryList.innerHTML = "";
  if (items.length === 0) {
    elements.libraryList.innerHTML = '<p class="empty-state">No matching saved notes found.</p>';
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "library-item";
    
    const title = document.createElement("div");
    title.className = "library-item-title";
    title.textContent = item.url;
    title.title = "Click to open URL";
    title.addEventListener("click", () => {
      chrome.tabs.create({ url: item.url });
    });

    const snippet = document.createElement("div");
    snippet.className = "library-item-snippet";
    snippet.textContent = item.notes;

    card.appendChild(title);
    card.appendChild(snippet);
    elements.libraryList.appendChild(card);
  });
}

elements.librarySearch.addEventListener("input", (e) => {
  loadLibrary(e.target.value.trim());
});

// Initialize Extension Popup
async function initialize() {
  await initTheme();
  try {
    currentTab = await getActiveTab();
    const url = new URL(currentTab.url || "");
    const allowedHosts = ["trainerdb.com", "www.trainerdb.com", "localhost", "127.0.0.1"];
    
    if (!allowedHosts.includes(url.hostname)) {
      elements.pageTitle.textContent = "Not a TrainerDB page";
      elements.takeawaysList.innerHTML = '<p class="empty-state">Open trainerdb.com to activate features.</p>';
      elements.outlineList.innerHTML = '<p class="empty-state">Outline unavailable on this domain.</p>';
      return;
    }

    const pageData = await requestPageData();
    renderAnalysis(pageData);
    await loadNotes();
  } catch (err) {
    elements.pageTitle.textContent = "Page connection ready";
    elements.takeawaysList.innerHTML = `<p class="empty-state">${err.message || "Refresh the page and reopen popup."}</p>`;
  }
}

initialize();
