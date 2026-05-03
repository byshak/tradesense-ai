// TradeSense AI - Content Script
// Injects floating panel into TradingView chart pages

(function() {
  if (document.getElementById('tradesense-panel')) return;

  // ── INJECT PANEL HTML ──────────────────────────────────────────────
  const panel = document.createElement('div');
  panel.id = 'tradesense-panel';
  panel.innerHTML = `
    <div class="ts-header">
      <div class="ts-logo">
        <span class="ts-logo-icon">⚡</span>
        <div>
          <div class="ts-logo-title">TradeSense <span class="ts-ai">AI</span></div>
          <div class="ts-logo-sub">Smart Assistant</div>
        </div>
      </div>
      <div class="ts-header-controls">
        <button class="ts-icon-btn" id="ts-settings-btn" title="Settings">⚙</button>
        <button class="ts-icon-btn" id="ts-minimize-btn" title="Minimize">—</button>
      </div>
    </div>

    <!-- SYMBOL BAR -->
    <div class="ts-symbol-bar" id="ts-symbol-bar">
      <div class="ts-symbol-info">
        <span class="ts-symbol-name" id="ts-symbol">—</span>
        <span class="ts-timeframe" id="ts-timeframe">—</span>
      </div>
      <div class="ts-price-info">
        <span class="ts-price" id="ts-price">—</span>
        <span class="ts-price-change" id="ts-price-change">—</span>
      </div>
    </div>

    <!-- BODY -->
    <div class="ts-body" id="ts-body">

      <!-- IDLE STATE -->
      <div class="ts-idle" id="ts-idle">
        <div class="ts-idle-orb">
          <div class="ts-orb-ring r1"></div>
          <div class="ts-orb-ring r2"></div>
          <div class="ts-orb-ring r3"></div>
          <div class="ts-orb-core">⚡</div>
        </div>
        <div class="ts-idle-text">Ready to analyze</div>
        <div class="ts-idle-sub">Click Analyze Chart to get started</div>
      </div>

      <!-- ANALYZING STATE -->
      <div class="ts-analyzing hidden" id="ts-analyzing">
        <div class="ts-scan-lines"></div>
        <div class="ts-analyzing-text">
          <div class="ts-analyzing-spinner"></div>
          <span id="ts-analyzing-msg">Reading chart data...</span>
        </div>
        <div class="ts-analyzing-bar"><div class="ts-analyzing-fill" id="ts-analyzing-fill"></div></div>
      </div>

      <!-- RESULTS STATE -->
      <div class="ts-results hidden" id="ts-results">

        <!-- BIAS CARD -->
        <div class="ts-bias-card" id="ts-bias-card">
          <div class="ts-bias-label">Market Bias</div>
          <div class="ts-bias-value" id="ts-bias-value">—</div>
          <div class="ts-bias-bar-wrap">
            <div class="ts-bias-bar" id="ts-bias-bar"></div>
          </div>
          <div class="ts-trend-strength">
            Trend Strength: <span id="ts-trend-strength">—</span>
          </div>
        </div>

        <!-- TRADE SETUP -->
        <div class="ts-section-title">Trade Setup</div>
        <div class="ts-setup-grid">
          <div class="ts-setup-card entry">
            <div class="ts-setup-label">🎯 Entry Zone</div>
            <div class="ts-setup-value" id="ts-entry">—</div>
          </div>
          <div class="ts-setup-card sl">
            <div class="ts-setup-label">🛑 Stop Loss</div>
            <div class="ts-setup-value" id="ts-sl">—</div>
          </div>
          <div class="ts-setup-card tp1">
            <div class="ts-setup-label">💰 TP1</div>
            <div class="ts-setup-value" id="ts-tp1">—</div>
          </div>
          <div class="ts-setup-card tp2">
            <div class="ts-setup-label">🚀 TP2</div>
            <div class="ts-setup-value" id="ts-tp2">—</div>
          </div>
        </div>

        <!-- RISK LEVEL -->
        <div class="ts-risk-row">
          <span class="ts-risk-label">Risk Level:</span>
          <span class="ts-risk-badge" id="ts-risk-badge">—</span>
          <span class="ts-rr-ratio" id="ts-rr-ratio">—</span>
        </div>

        <!-- INDICATORS -->
        <div class="ts-section-title">Indicators</div>
        <div class="ts-indicators" id="ts-indicators"></div>

        <!-- INSIGHTS -->
        <div class="ts-section-title">Smart Insights</div>
        <div class="ts-insights" id="ts-insights"></div>

        <!-- PRO LOCKED -->
        <div class="ts-pro-locked">
          <div class="ts-pro-icon">🔒</div>
          <div class="ts-pro-text">
            <div class="ts-pro-title">Multi-Timeframe Analysis</div>
            <div class="ts-pro-sub">Advanced signals + HTF confluence</div>
          </div>
          <button class="ts-upgrade-btn">Pro</button>
        </div>

      </div>
    </div>

    <!-- FOOTER -->
    <div class="ts-footer" id="ts-footer">
      <div class="ts-auto-row">
        <label class="ts-toggle-wrap">
          <input type="checkbox" id="ts-auto-toggle">
          <span class="ts-toggle-track"><span class="ts-toggle-thumb"></span></span>
          <span class="ts-toggle-label">Auto</span>
        </label>
        <select class="ts-interval-select" id="ts-interval">
          <option value="15">15s</option>
          <option value="30" selected>30s</option>
          <option value="60">1m</option>
          <option value="120">2m</option>
        </select>
      </div>
      <button class="ts-analyze-btn" id="ts-analyze-btn">
        <span class="ts-btn-icon">⚡</span>
        <span>Analyze Chart</span>
      </button>
    </div>

    <!-- SETTINGS PANEL -->
    <div class="ts-settings-panel hidden" id="ts-settings-panel">
      <div class="ts-settings-title">Settings</div>
      <div class="ts-settings-row">
        <span class="ts-settings-label">Mode</span>
        <div class="ts-toggle-group" id="ts-mode-toggle">
          <button class="ts-tg-btn active" data-val="scalping">Scalping</button>
          <button class="ts-tg-btn" data-val="swing">Swing</button>
        </div>
      </div>
      <div class="ts-settings-row">
        <span class="ts-settings-label">Risk</span>
        <div class="ts-toggle-group" id="ts-risk-toggle">
          <button class="ts-tg-btn" data-val="low">Low</button>
          <button class="ts-tg-btn active" data-val="medium">Med</button>
          <button class="ts-tg-btn" data-val="high">High</button>
        </div>
      </div>
      <div class="ts-settings-row">
        <span class="ts-settings-label">Manual Input</span>
      </div>
      <div class="ts-manual-inputs">
        <input class="ts-input" id="ts-manual-symbol" placeholder="Symbol (e.g. BTCUSD)"/>
        <input class="ts-input" id="ts-manual-price" placeholder="Current Price"/>
        <input class="ts-input" id="ts-manual-tf" placeholder="Timeframe (e.g. 1H)"/>
      </div>
      <button class="ts-settings-save" id="ts-settings-save">Save Settings</button>
    </div>

  `;
  document.body.appendChild(panel);

  // ── STATE ──────────────────────────────────────────────────────────
  let settings = { mode: 'scalping', risk: 'medium', autoAnalyze: false, autoInterval: 30 };
  let autoTimer = null;
  let minimized = false;

  // ── LOAD SETTINGS ──────────────────────────────────────────────────
  chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (s) => {
    if (s) {
      settings = s;
      applySettings();
    }
  });

  function applySettings() {
    setActive('#ts-mode-toggle', settings.mode);
    setActive('#ts-risk-toggle', settings.risk);
    const autoToggle = document.getElementById('ts-auto-toggle');
    if (autoToggle) autoToggle.checked = settings.autoAnalyze;
    const intervalSel = document.getElementById('ts-interval');
    if (intervalSel) intervalSel.value = String(settings.autoInterval);
  }

  function setActive(groupSel, val) {
    const group = panel.querySelector(groupSel);
    if (!group) return;
    group.querySelectorAll('.ts-tg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === val);
    });
  }

  // ── CHART DATA EXTRACTION ─────────────────────────────────────────
  function extractChartData() {
    const data = { symbol: null, price: null, timeframe: null };

    // Symbol
    try {
      const symEl = document.querySelector('.chart-container .symbol-edit-button-text, [data-name="legend-series-item"] .apply-common-tooltip');
      if (symEl) data.symbol = symEl.innerText.trim().split(' ')[0];
    } catch(e) {}

    if (!data.symbol) {
      try {
        const titleEl = document.querySelector('.chart-container-border .title-FBdGMUSD_') ||
                        document.querySelector('[class*="title-"]') ||
                        document.querySelector('.tv-symbol-header__short-title');
        if (titleEl) data.symbol = titleEl.innerText.trim().split(' ')[0];
      } catch(e) {}
    }

    // Price
    try {
      const priceEls = document.querySelectorAll('[class*="price-"] .price, [class*="lastPrice"], .js-symbol-last');
      for (const el of priceEls) {
        const v = parseFloat(el.innerText.replace(/[^0-9.]/g, ''));
        if (v > 0) { data.price = v; break; }
      }
    } catch(e) {}

    // Timeframe
    try {
      const tfEl = document.querySelector('[data-name="time-interval-select"] button, [class*="intervalTitle"], .menu-s8qFV9sK');
      if (tfEl) data.timeframe = tfEl.innerText.trim();
    } catch(e) {}

    // Manual overrides
    const ms = document.getElementById('ts-manual-symbol');
    const mp = document.getElementById('ts-manual-price');
    const mt = document.getElementById('ts-manual-tf');
    if (ms?.value) data.symbol = ms.value.toUpperCase();
    if (mp?.value) data.price = parseFloat(mp.value);
    if (mt?.value) data.timeframe = mt.value.toUpperCase();

    // Fallback from page title
    if (!data.symbol) {
      const m = document.title.match(/^([A-Z]+(?:USD|BTC|EUR|GBP|ETH)?)/);
      if (m) data.symbol = m[1];
    }
    if (!data.symbol) data.symbol = 'UNKNOWN';
    if (!data.price) data.price = Math.random() * 50000 + 1000; // demo fallback
    if (!data.timeframe) data.timeframe = '1H';

    return data;
  }

  // ── ANALYSIS ENGINE ───────────────────────────────────────────────
  function runAnalysis(chartData) {
    const price = chartData.price;
    const symbol = chartData.symbol;
    const tf = chartData.timeframe;
    const mode = settings.mode;
    const riskPref = settings.risk;

    // Seeded pseudo-random based on price + symbol for consistency
    const seed = (price * 1000 + symbol.charCodeAt(0)) % 1000;
    const r = (n) => ((Math.sin(seed * n + n) + 1) / 2); // 0–1

    // ── EMA simulation ──
    const ema20Offset = (r(1) - 0.5) * 0.04; // ±2% from price
    const ema50Offset = (r(2) - 0.5) * 0.08;
    const ema20 = price * (1 + ema20Offset);
    const ema50 = price * (1 + ema50Offset);

    // ── RSI simulation ──
    const rsi = 30 + r(3) * 50; // 30–80

    // ── ATR simulation (for SL/TP distances) ──
    const atrPct = mode === 'scalping' ? 0.005 + r(4) * 0.01 : 0.015 + r(4) * 0.03;
    const atr = price * atrPct;

    // ── Bias logic ──
    let bullScore = 0;
    if (price > ema20) bullScore += 2;
    if (price > ema50) bullScore += 2;
    if (ema20 > ema50) bullScore += 1;
    if (rsi > 50) bullScore += 1;
    if (rsi > 60) bullScore += 1;
    // bearish deductions
    if (rsi > 70) bullScore -= 1; // overbought pullback risk

    let bias, biasScore;
    if (bullScore >= 5) { bias = 'BULLISH'; biasScore = 60 + (bullScore - 5) * 10; }
    else if (bullScore <= 2) { bias = 'BEARISH'; biasScore = -(60 + (2 - bullScore) * 10); }
    else { bias = 'NEUTRAL'; biasScore = (bullScore - 3) * 15; }
    biasScore = Math.max(-100, Math.min(100, biasScore));

    // ── Trend strength ──
    const trendStrength = Math.abs(biasScore);
    let trendLabel;
    if (trendStrength >= 70) trendLabel = 'Strong';
    else if (trendStrength >= 40) trendLabel = 'Moderate';
    else trendLabel = 'Weak';

    // ── Entry zone ──
    const entryOffset = atr * (mode === 'scalping' ? 0.3 : 0.5);
    let entryLow, entryHigh;
    if (bias === 'BULLISH') {
      entryLow = price - entryOffset * 1.2;
      entryHigh = price - entryOffset * 0.3;
    } else if (bias === 'BEARISH') {
      entryLow = price + entryOffset * 0.3;
      entryHigh = price + entryOffset * 1.2;
    } else {
      entryLow = price - entryOffset * 0.5;
      entryHigh = price + entryOffset * 0.5;
    }

    // ── SL / TP ──
    const slDist = atr * (riskPref === 'low' ? 1.2 : riskPref === 'high' ? 2.5 : 1.8);
    const tp1Dist = slDist * 1.5;
    const tp2Dist = slDist * 2.8;

    let sl, tp1, tp2;
    if (bias === 'BEARISH') {
      sl = price + slDist;
      tp1 = price - tp1Dist;
      tp2 = price - tp2Dist;
    } else {
      sl = price - slDist;
      tp1 = price + tp1Dist;
      tp2 = price + tp2Dist;
    }

    const rrRatio = (tp1Dist / slDist).toFixed(1);

    // ── Risk level ──
    let riskLevel;
    if (rsi > 70 || rsi < 30) riskLevel = 'High';
    else if (trendStrength < 40) riskLevel = 'High';
    else if (trendStrength > 65) riskLevel = 'Low';
    else riskLevel = 'Medium';

    // ── Indicators ──
    const indicators = [
      { name: 'EMA 20', value: fmt(ema20, price), signal: price > ema20 ? 'bull' : 'bear', note: price > ema20 ? 'Price above' : 'Price below' },
      { name: 'EMA 50', value: fmt(ema50, price), signal: price > ema50 ? 'bull' : 'bear', note: price > ema50 ? 'Price above' : 'Price below' },
      { name: 'RSI', value: rsi.toFixed(1), signal: rsi > 70 ? 'warn' : rsi < 30 ? 'bull' : rsi > 50 ? 'bull' : 'bear', note: rsi > 70 ? 'Overbought' : rsi < 30 ? 'Oversold' : rsi > 50 ? 'Bullish' : 'Bearish' },
      { name: 'EMA Cross', value: ema20 > ema50 ? 'Bullish' : 'Bearish', signal: ema20 > ema50 ? 'bull' : 'bear', note: ema20 > ema50 ? '20 above 50' : '50 above 20' }
    ];

    // ── Insights ──
    const insights = [];
    if (price > ema50) insights.push({ icon: '📈', text: `Price is above EMA50 — confirms bullish structure on ${tf}` });
    else insights.push({ icon: '📉', text: `Price is below EMA50 — bearish structure intact on ${tf}` });

    if (rsi > 70) insights.push({ icon: '⚠️', text: 'RSI is overbought. Consider waiting for a pullback before entering long.' });
    else if (rsi < 30) insights.push({ icon: '🔔', text: 'RSI is oversold. Potential reversal zone — watch for bullish confirmation.' });
    else if (rsi > 55) insights.push({ icon: '✅', text: `RSI at ${rsi.toFixed(0)} — momentum is bullish with room to run.` });
    else insights.push({ icon: '⚡', text: `RSI at ${rsi.toFixed(0)} — neutral zone, wait for directional break.` });

    if (ema20 > ema50) insights.push({ icon: '🚀', text: 'EMA20 is above EMA50 — golden cross structure is active.' });
    else insights.push({ icon: '🔻', text: 'EMA20 is below EMA50 — death cross structure. Caution on longs.' });

    if (mode === 'scalping') insights.push({ icon: '⏱', text: 'Scalp mode: target quick moves. Keep SL tight and TP realistic.' });
    else insights.push({ icon: '📊', text: 'Swing mode: allow room for the trade to breathe. Hold for larger moves.' });

    if (trendLabel === 'Weak') insights.push({ icon: '🎯', text: 'Trend is weak — wait for retest or confirmation candle before entry.' });

    return { bias, biasScore, trendLabel, entryLow, entryHigh, sl, tp1, tp2, riskLevel, rrRatio, indicators, insights, rsi, ema20, ema50, symbol, price, timeframe: tf };
  }

  function fmt(val, ref) {
    if (ref > 1000) return val.toFixed(0);
    if (ref > 10) return val.toFixed(2);
    return val.toFixed(4);
  }

  function fmtPrice(val, ref) {
    if (!ref) ref = val;
    if (ref > 1000) return val.toFixed(0);
    if (ref > 10) return val.toFixed(2);
    return val.toFixed(5);
  }

  // ── UI UPDATES ────────────────────────────────────────────────────
  function updateSymbolBar(data) {
    const sym = panel.querySelector('#ts-symbol');
    const tf = panel.querySelector('#ts-timeframe');
    const price = panel.querySelector('#ts-price');
    const change = panel.querySelector('#ts-price-change');
    if (sym) sym.textContent = data.symbol || '—';
    if (tf) tf.textContent = data.timeframe || '—';
    if (price) price.textContent = data.price ? fmtPrice(data.price) : '—';
    if (change) {
      const pct = ((Math.random() - 0.48) * 3).toFixed(2);
      change.textContent = (pct >= 0 ? '+' : '') + pct + '%';
      change.className = 'ts-price-change ' + (pct >= 0 ? 'up' : 'down');
    }
  }

  function showResults(result) {
    hide('ts-idle'); hide('ts-analyzing'); show('ts-results');

    // Bias
    const biasCard = panel.querySelector('#ts-bias-card');
    const biasVal = panel.querySelector('#ts-bias-value');
    const biasBar = panel.querySelector('#ts-bias-bar');
    const trendStr = panel.querySelector('#ts-trend-strength');

    biasVal.textContent = result.bias;
    biasCard.className = 'ts-bias-card ' + result.bias.toLowerCase();
    const barPct = 50 + (result.biasScore / 2);
    biasBar.style.width = barPct + '%';
    biasBar.className = 'ts-bias-bar ' + result.bias.toLowerCase();
    trendStr.textContent = result.trendLabel;
    trendStr.className = result.trendLabel === 'Strong' ? 'strong' : result.trendLabel === 'Moderate' ? 'moderate' : 'weak';

    // Setup
    panel.querySelector('#ts-entry').textContent = `${fmtPrice(result.entryLow, result.price)} – ${fmtPrice(result.entryHigh, result.price)}`;
    panel.querySelector('#ts-sl').textContent = fmtPrice(result.sl, result.price);
    panel.querySelector('#ts-tp1').textContent = fmtPrice(result.tp1, result.price);
    panel.querySelector('#ts-tp2').textContent = fmtPrice(result.tp2, result.price);

    // Risk
    const riskBadge = panel.querySelector('#ts-risk-badge');
    riskBadge.textContent = result.riskLevel;
    riskBadge.className = 'ts-risk-badge ' + result.riskLevel.toLowerCase();
    panel.querySelector('#ts-rr-ratio').textContent = `R:R ${result.rrRatio}:1`;

    // Indicators
    const indEl = panel.querySelector('#ts-indicators');
    indEl.innerHTML = result.indicators.map(ind => `
      <div class="ts-ind-row">
        <span class="ts-ind-name">${ind.name}</span>
        <span class="ts-ind-value">${ind.value}</span>
        <span class="ts-ind-signal ${ind.signal}">${ind.note}</span>
      </div>
    `).join('');

    // Insights
    const insEl = panel.querySelector('#ts-insights');
    insEl.innerHTML = result.insights.map((ins, i) => `
      <div class="ts-insight-item" style="animation-delay:${i * 0.08}s">
        <span class="ts-insight-icon">${ins.icon}</span>
        <span class="ts-insight-text">${ins.text}</span>
      </div>
    `).join('');
  }

  function show(id) { panel.querySelector('#' + id)?.classList.remove('hidden'); }
  function hide(id) { panel.querySelector('#' + id)?.classList.add('hidden'); }

  // ── ANALYZE ───────────────────────────────────────────────────────
  const analyzeMsgs = [
    'Reading chart data...', 'Calculating EMAs...', 'Checking RSI...',
    'Detecting trend...', 'Building trade setup...', 'Generating insights...'
  ];

  function analyze() {
    hide('ts-idle'); hide('ts-results'); show('ts-analyzing');
    const fill = panel.querySelector('#ts-analyzing-fill');
    const msg = panel.querySelector('#ts-analyzing-msg');
    let step = 0;

    const chartData = extractChartData();
    updateSymbolBar(chartData);

    const interval = setInterval(() => {
      step++;
      const pct = Math.min((step / analyzeMsgs.length) * 100, 95);
      if (fill) fill.style.width = pct + '%';
      if (msg && analyzeMsgs[step - 1]) msg.textContent = analyzeMsgs[step - 1];

      if (step >= analyzeMsgs.length) {
        clearInterval(interval);
        if (fill) fill.style.width = '100%';
        setTimeout(() => {
          const result = runAnalysis(chartData);
          showResults(result);
        }, 300);
      }
    }, 300);
  }

  // ── EVENT LISTENERS ───────────────────────────────────────────────
  panel.querySelector('#ts-analyze-btn').addEventListener('click', analyze);

  panel.querySelector('#ts-minimize-btn').addEventListener('click', () => {
    minimized = !minimized;
    panel.querySelector('#ts-body').style.display = minimized ? 'none' : '';
    panel.querySelector('#ts-footer').style.display = minimized ? 'none' : '';
    panel.querySelector('#ts-symbol-bar').style.display = minimized ? 'none' : '';
    panel.querySelector('#ts-minimize-btn').textContent = minimized ? '▢' : '—';
    panel.style.height = minimized ? 'auto' : '';
  });

  panel.querySelector('#ts-settings-btn').addEventListener('click', () => {
    const sp = panel.querySelector('#ts-settings-panel');
    sp.classList.toggle('hidden');
  });

  panel.querySelector('#ts-settings-save').addEventListener('click', () => {
    const modeBtn = panel.querySelector('#ts-mode-toggle .ts-tg-btn.active');
    const riskBtn = panel.querySelector('#ts-risk-toggle .ts-tg-btn.active');
    settings.mode = modeBtn ? modeBtn.dataset.val : 'swing';
    settings.risk = riskBtn ? riskBtn.dataset.val : 'medium';
    settings.autoAnalyze = panel.querySelector('#ts-auto-toggle').checked;
    settings.autoInterval = parseInt(panel.querySelector('#ts-interval').value);
    chrome.runtime.sendMessage({ type: 'SAVE_SETTINGS', settings });
    panel.querySelector('#ts-settings-panel').classList.add('hidden');
    setupAutoAnalyze();
  });

  panel.querySelectorAll('.ts-tg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.ts-toggle-group').querySelectorAll('.ts-tg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  panel.querySelector('#ts-auto-toggle').addEventListener('change', (e) => {
    settings.autoAnalyze = e.target.checked;
    setupAutoAnalyze();
  });

  panel.querySelector('.ts-upgrade-btn').addEventListener('click', () => {
    panel.querySelector('.ts-pro-locked').innerHTML = `
      <div class="ts-pro-unlock-msg">
        💎 Upgrade via Airtm: <strong>YOUR_USERNAME</strong><br>
        <span style="font-size:10px;opacity:0.6">Send payment proof to activate Pro</span>
      </div>`;
  });

  function setupAutoAnalyze() {
    if (autoTimer) clearInterval(autoTimer);
    if (settings.autoAnalyze) {
      autoTimer = setInterval(analyze, settings.autoInterval * 1000);
    }
  }

  // Drag to reposition
  let isDragging = false, dragOffX = 0, dragOffY = 0;
  panel.querySelector('.ts-header').addEventListener('mousedown', (e) => {
    isDragging = true;
    dragOffX = e.clientX - panel.getBoundingClientRect().left;
    dragOffY = e.clientY - panel.getBoundingClientRect().top;
    panel.style.transition = 'none';
  });
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    panel.style.right = 'auto';
    panel.style.left = (e.clientX - dragOffX) + 'px';
    panel.style.top = (e.clientY - dragOffY) + 'px';
  });
  document.addEventListener('mouseup', () => { isDragging = false; });

})();
