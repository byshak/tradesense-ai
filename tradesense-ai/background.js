// TradeSense AI - Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    settings: {
      mode: 'swing',       // scalping | swing
      risk: 'medium',      // low | medium | high
      autoAnalyze: false,
      autoInterval: 30,
      isPro: false
    }
  });
});

// Listen for messages from content/popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_SETTINGS') {
    chrome.storage.local.get('settings', (data) => sendResponse(data.settings));
    return true;
  }
  if (msg.type === 'SAVE_SETTINGS') {
    chrome.storage.local.set({ settings: msg.settings }, () => sendResponse({ ok: true }));
    return true;
  }
});
