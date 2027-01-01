/* Link page: tabs and search. Everything else is in the HTML. */
(function () {
  'use strict';
  var input = document.getElementById('q'), cols = document.querySelector('.cols');
  if (!input || !cols) return;
  var tabs = [].slice.call(document.querySelectorAll('[data-filter]'));
  var sections = [].slice.call(cols.querySelectorAll('section'));
  var filter = '';

  function run() {
    var words = input.value.trim().toLowerCase().split(/\s+/), shown = 0;
    sections.forEach(function (s) {
      var n = 0;
      s.querySelectorAll('li').forEach(function (li) {
        var text = li.textContent.toLowerCase();
        var ok = words.every(function (w) { return text.indexOf(w) > -1; });
        li.hidden = !ok;
        if (ok) n++;
      });
      s.hidden = !n || (filter !== '' && filter !== s.id);
      if (!s.hidden) shown++;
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
    });
  });
  input.addEventListener('input', run);
  if (input.value) run(); // the browser put an earlier search back
})();
