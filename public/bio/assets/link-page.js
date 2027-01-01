/* Link page: tabs, search and copying prompts. Everything else is in the HTML. */
(function () {
  'use strict';
  var all = function (sel, el) { return [].slice.call((el || document).querySelectorAll(sel)); };
  // Some in-app browsers block the modern way to copy, so fall back to the old one, then to selecting the text
  function select(el) {
    var range = document.createRange(), sel = window.getSelection();
    range.selectNodeContents(el); sel.removeAllRanges(); sel.addRange(range);
  }
  all('[data-copy]').forEach(function (btn) {
    var text = btn.closest('.body').querySelector('p'), label = btn.textContent, timer;
    function say(words) {
      btn.textContent = words;
      clearTimeout(timer);
      timer = setTimeout(function () { btn.textContent = label; }, 2000);
    }
    function oldWay() {
      var ok = false;
      select(text);
      try { ok = document.execCommand('copy'); } catch (e) { /* the text stays selected */ }
      if (ok) window.getSelection().removeAllRanges();
      say(ok ? 'Copied' : 'Selected, now copy');
    }
    btn.hidden = false;
    btn.setAttribute('aria-live', 'polite');
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text.textContent).then(function () { say('Copied'); }, oldWay);
      else oldWay();
    });
  });

  var input = document.getElementById('q'), cols = document.querySelector('.cols');
  if (!input || !cols) return;
  var tabs = all('[data-filter]'), sections = all('section', cols), filter = '';

  function run() {
    var words = input.value.trim().toLowerCase().split(/\s+/), shown = 0;
    sections.forEach(function (s) {
      var n = 0;
      all('li', s).forEach(function (li) {
        var text = li.textContent.toLowerCase();
        var ok = (!filter || li.getAttribute('data-type') === filter) && words.every(function (w) { return text.indexOf(w) > -1; });
        li.hidden = !ok;
        if (ok) n++;
      });
      s.hidden = !n;
      if (n) shown++;
    });
    cols.classList.toggle('one', shown < 2);
    document.getElementById('none').hidden = shown > 0;
    if (cols.getBoundingClientRect().top < 0) cols.scrollIntoView();
  }
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      filter = tab.getAttribute('data-filter');
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === tab)); });
      run();
      tab.parentNode.scrollLeft = tab.offsetLeft - (tab.parentNode.clientWidth - tab.offsetWidth) / 2;
    });
  });
  input.addEventListener('input', run);
  if (input.value) run(); // the browser put an earlier search back
})();
