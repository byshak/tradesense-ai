document.addEventListener('DOMContentLoaded', () => {
  // Load settings
  chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (settings) => {
    if (!settings) return;
    setActive('mode-tg', settings.mode);
    setActive('risk-tg', settings.risk);
  });

  // Toggle group buttons
  document.querySelectorAll('.tg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.tg').querySelectorAll('.tg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      saveSettings();
    });
  });

  // Open TradingView
  document.getElementById('open-tv-btn').addEventListener('click', () => {
    chrome.tabs.create({ url: 'https://www.tradingview.com/chart/' });
  });

  function setActive(groupId, val) {
    const group = document.getElementById(groupId);
    if (!group) return;
    group.querySelectorAll('.tg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === val);
    });
  }

  function saveSettings() {
    const modeBtn = document.querySelector('#mode-tg .tg-btn.active');
    const riskBtn = document.querySelector('#risk-tg .tg-btn.active');
    chrome.runtime.sendMessage({
      type: 'SAVE_SETTINGS',
      settings: {
        mode: modeBtn?.dataset.val || 'swing',
        risk: riskBtn?.dataset.val || 'medium',
        autoAnalyze: false,
        autoInterval: 30
      }
    });
  }
});
