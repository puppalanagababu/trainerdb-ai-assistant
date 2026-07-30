/**
 * TrainerDB AI Assistant - Service Worker (Background)
 * Manages context menus, badge indicators, and extension lifecycle.
 */

// Setup context menus on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "tdb-summarize",
    title: "⚡ Summarize TrainerDB Page",
    contexts: ["page", "selection"],
    documentUrlPatterns: [
      "https://trainerdb.com/*",
      "https://www.trainerdb.com/*",
      "http://localhost/*",
      "http://127.0.0.1/*"
    ]
  });

  chrome.contextMenus.create({
    id: "tdb-save-note",
    title: "📝 Save Selection to Page Notes",
    contexts: ["selection"],
    documentUrlPatterns: [
      "https://trainerdb.com/*",
      "https://www.trainerdb.com/*",
      "http://localhost/*",
      "http://127.0.0.1/*"
    ]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) return;

  if (info.menuItemId === "tdb-save-note" && info.selectionText) {
    const key = `trainerdb-note:${tab.url}`;
    const result = await chrome.storage.local.get(key);
    const existing = result[key] || "";
    const updated = existing ? `${existing}\n\n• ${info.selectionText.trim()}` : `• ${info.selectionText.trim()}`;
    
    await chrome.storage.local.set({ [key]: updated });
    
    // Update badge briefly to indicate success
    chrome.action.setBadgeText({ tabId: tab.id, text: "SAVED" });
    chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#10B981" });
    
    setTimeout(() => {
      chrome.action.setBadgeText({ tabId: tab.id, text: "" });
    }, 2000);
  } else if (info.menuItemId === "tdb-summarize") {
    // Open extension popup action
    chrome.action.openPopup();
  }
});
