(function () {
  const LIMIT = 400;
  const amounts = {
    espresso: 60,
    americano: 150,
    cappuccino: 80,
  };

  const totalEl = document.getElementById('totalMg');
  const remainingEl = document.getElementById('remainingMg');
  const progressEl = document.getElementById('progress');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  const resetBtn = document.getElementById('resetBtn');
  const calendarGrid = document.getElementById('calendarGrid');

  let total = 0;

  // Helpers for date-keyed daily totals in localStorage
  function todayKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `caffeine:${y}-${m}-${d}`;
  }

  function saveDailyTotal(date = new Date(), value = 0) {
    try { localStorage.setItem(todayKey(date), String(value)); } catch (_) {}
  }

  function loadDailyTotal(date = new Date()) {
    try { return parseInt(localStorage.getItem(todayKey(date)) || '0', 10) || 0; } catch (_) { return 0; }
  }

  function loadTotalsForRange(days = 30) {
    const results = [];
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      results.push({ date: d, total: loadDailyTotal(d) });
    }
    return results;
  }

  // Restore today's total from per-day storage
  try {
    total = loadDailyTotal(new Date());
    total = Math.max(0, Math.min(LIMIT * 2, total));
  } catch (_) { total = 0; }

  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

  function percentageOfLimit(value) {
    return clamp(Math.round((value / LIMIT) * 100), 0, 200);
  }

  function colorFor(value) {
    const pct = value / LIMIT;
    if (pct < 0.5) return 'var(--primary)'; // <200mg
    if (pct < 0.875) return 'var(--warning)'; // <350mg
    return 'var(--danger)'; // >=350mg
  }

  function updateUI() {
    const remaining = clamp(LIMIT - total, -Infinity, LIMIT);
    totalEl.textContent = `${total} mg`;
    remainingEl.textContent = `${Math.max(0, remaining)} mg`;

    const pct = percentageOfLimit(total);
    progressBar.style.width = `${Math.min(pct, 100)}%`;
    progressBar.style.background = colorFor(total);
  progressEl.setAttribute('aria-valuenow', String(clamp(total, 0, LIMIT)));
    progressText.textContent = `${Math.min(pct, 100)}%`;

    // Flash if over limit
    document.title = total > LIMIT ? 'Over 400mg ⚠️ – Caffeine Tracker' : 'Caffeine Intake Tracker';
  }

  function add(amount) {
    total = clamp(total + amount, 0, LIMIT * 2);
  saveDailyTotal(new Date(), total);
  updateUI();
  renderCalendar();
  }

  function reset() {
    total = 0;
  saveDailyTotal(new Date(), 0);
  updateUI();
  renderCalendar();
  }

  // Event delegation for beverage buttons
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-type]');
    if (!btn) return;
    const type = btn.getAttribute('data-type');
    const amt = amounts[type];
    if (typeof amt === 'number') add(amt);
  });

  resetBtn.addEventListener('click', reset);

  // Initialize UI
  updateUI();
  renderCalendar();

  // --- Calendar rendering ---
  function formatShortDate(d) {
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function renderCalendar(days = 30) {
    if (!calendarGrid) return;
    const items = loadTotalsForRange(days);
    calendarGrid.innerHTML = '';
    items.forEach(({ date, total: t }) => {
      const el = document.createElement('div');
      el.className = 'calendar__cell';
      const isToday = (new Date().toDateString() === date.toDateString());
      if (isToday) el.classList.add('calendar__cell--today');
      // color scale: 0 = empty, >0 small, >200 medium, >350 high
      let tone = 'empty';
      if (t >= 350) tone = 'high';
      else if (t >= 200) tone = 'med';
      else if (t > 0) tone = 'low';
      el.innerHTML = `<div class="calendar__date">${formatShortDate(date)}</div><div class="calendar__value calendar__value--${tone}">${t} mg</div>`;
      calendarGrid.appendChild(el);
    });
  }
})();
