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

  let total = 0;

  // Restore previous session
  try {
    const saved = localStorage.getItem('caffeine_total');
    if (saved) total = Math.max(0, Math.min(LIMIT * 2, parseInt(saved, 10) || 0));
  } catch (_) {
    // ignore storage errors
  }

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
    try { localStorage.setItem('caffeine_total', String(total)); } catch (_) {}
    updateUI();
  }

  function reset() {
    total = 0;
    try { localStorage.removeItem('caffeine_total'); } catch (_) {}
    updateUI();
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
})();
