/* Shared by every page: accent dots, the reduced motion toggle, and the keyboard shortcuts.
   M switches light / dark, C moves to the next accent, R turns reduced motion on or off.
   The footer switch turns all three keys off, for people whose software types letters for them. */
(function () {
  var root = document.documentElement;
  var mode = document.getElementById('mode');
  var motion = document.getElementById('motion');
  var keys = document.getElementById('shortcuts');
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dot'));

  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* Says what a shortcut did, since focus is somewhere else when a key is used */
  var status = document.createElement('div');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  document.body.appendChild(status);

  /* Toast for motion only: theme and accent changes are already visible */
  var toast = document.createElement('div'), toastTimer = 0;
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  function showToast(text) {
    clearTimeout(toastTimer);
    toast.textContent = text;
    toast.classList.add('on');
    toastTimer = setTimeout(function () { toast.classList.remove('on'); }, 3000);
  }

  /* Escape hides a toggle's hover label until the pointer or focus comes back */
  var toggles = Array.prototype.slice.call(document.querySelectorAll('.toggle'));
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') toggles.forEach(function (t) { t.classList.add('shut'); });
  });
  toggles.forEach(function (t) {
    ['mouseenter', 'focus'].forEach(function (n) { t.addEventListener(n, function () { t.classList.remove('shut'); }); });
  });

  /* Accent */
  function accent() { return root.getAttribute('data-accent') || 'rust'; }
  function syncDots() {
    dots.forEach(function (d) { d.setAttribute('aria-pressed', d.getAttribute('data-accent') === accent() ? 'true' : 'false'); });
  }
  syncDots();
  dots.forEach(function (d) {
    d.addEventListener('click', function (e) {
      e.stopPropagation();
      var a = d.getAttribute('data-accent');
      if (a === 'rust') root.removeAttribute('data-accent'); else root.setAttribute('data-accent', a);
      save('accent', a);
      syncDots();
    });
  });

  /* Reduced motion, off by default. Figures with their own timers listen for "motionchange". */
  function reduced() { return root.getAttribute('data-motion') === 'reduce'; }
  if (motion) {
    motion.setAttribute('aria-checked', String(reduced()));
    motion.addEventListener('click', function () {
      var next = reduced() ? 'full' : 'reduce';
      root.setAttribute('data-motion', next);
      save('motion', next);
      motion.setAttribute('aria-checked', String(next === 'reduce'));
      showToast('Reduced motion turned ' + (next === 'reduce' ? 'on' : 'off'));
      document.dispatchEvent(new Event('motionchange'));
    });
  }

  /* Shortcuts */
  if (!keys) return;
  function syncKeys(on) {
    keys.setAttribute('aria-checked', String(on));
    root.setAttribute('data-shortcuts', on ? 'on' : 'off'); // hides the letters on the toggles
  }
  syncKeys(load('shortcuts') !== 'off');
  keys.addEventListener('click', function () {
    var on = keys.getAttribute('aria-checked') === 'true';
    save('shortcuts', on ? 'off' : 'on');
    syncKeys(!on);
  });
  document.addEventListener('keydown', function (e) {
    var k = (e.key || '').toLowerCase();
    if ((k !== 'm' && k !== 'c' && k !== 'r') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (keys.getAttribute('aria-checked') !== 'true') return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === 'INPUT' && !/^(checkbox|radio|range)$/.test(t.type)))) return;
    if (k === 'm') {
      mode.click();
      status.textContent = root.getAttribute('data-theme') === 'dark' ? 'Dark mode' : 'Light mode';
    } else if (k === 'r') {
      motion.click();
    } else {
      var i = dots.findIndex(function (d) { return d.getAttribute('data-accent') === accent(); });
      var d = dots[(i + 1) % dots.length];
      d.click();
      status.textContent = d.getAttribute('aria-label') + ' accent';
    }
  });
})();
