(function () {
  var data = JSON.parse(document.getElementById('deck-data').textContent);
  var stage = document.getElementById('stage');
  var slides = Array.prototype.slice.call(stage.querySelectorAll('.slide'));
  var notesBox = document.getElementById('notes');
  var notesText = document.getElementById('notesText');
  var notesBtn = document.getElementById('notesBtn');
  var jump = document.getElementById('jump');
  var idx = 0;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  slides.forEach(function (s, i) { var pg = s.querySelector('.pg'); if (pg) pg.textContent = i + 1; });

  function frags(i) {
    var f = Array.prototype.slice.call(slides[i].querySelectorAll('.fragment'));
    return f.sort(function (a, b) { return (+a.dataset.fragmentIndex || 0) - (+b.dataset.fragmentIndex || 0); });
  }
  function fit() {
    var s = stage.clientWidth / 1920;
    slides.forEach(function (sl) { sl.firstElementChild.style.transform = 'scale(' + s + ')'; });
  }
  function show(i, revealAll) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach(function (s, k) { s.hidden = k !== idx; });
    frags(idx).forEach(function (f) { f.classList.toggle('visible', !!revealAll); });
    document.getElementById('count').textContent = (idx + 1) + ' / ' + slides.length;
    document.getElementById('bar').style.width = ((idx + 1) / slides.length * 100) + '%';
    notesText.textContent = data[idx].notes || 'No notes for this slide.';
    var id = data[idx].id;
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
    // keep the lecture picker in step
    var best = 'cover';
    for (var k = 0; k <= idx; k++) { if ([].some.call(jump.options, function (o) { return o.value === data[k].id; })) best = data[k].id; }
    jump.value = best;
    fit();
  }
  function next() {
    var hidden = frags(idx).filter(function (f) { return !f.classList.contains('visible'); });
    if (hidden.length) hidden[0].classList.add('visible'); else if (idx < slides.length - 1) show(idx + 1);
  }
  function prev() { if (idx > 0) show(idx - 1, true); }
  function setNotes(on) {
    notesBox.hidden = !on; notesBtn.setAttribute('aria-pressed', on); store.set('cse1037-notes', on ? '1' : '0');
  }
  function fullscreen() {
    var el = stage.parentElement;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.requestFullscreen) el.requestFullscreen();
  }

  document.getElementById('next').onclick = next;
  document.getElementById('prev').onclick = prev;
  document.getElementById('fsBtn').onclick = fullscreen;
  notesBtn.onclick = function () { setNotes(notesBox.hidden); };
  jump.onchange = function () { var i = data.findIndex(function (d) { return d.id === jump.value; }); show(i); stage.focus(); };
  stage.addEventListener('click', function (e) {
    if (e.target.closest('button, a, select')) return;
    var r = stage.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.25) prev(); else next();
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.matches('select, input, textarea')) return;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); prev(); }
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(slides.length - 1);
    else if (e.key === 'f' || e.key === 'F') fullscreen();
    else if (e.key === 'n' || e.key === 'N') setNotes(notesBox.hidden);
  });
  window.addEventListener('resize', fit);
  document.addEventListener('fullscreenchange', function () { setTimeout(fit, 50); });
  window.addEventListener('hashchange', function () {
    var i = data.findIndex(function (d) { return d.id === location.hash.slice(1); });
    if (i >= 0 && i !== idx) show(i);
  });

  setNotes(store.get('cse1037-notes') === '1');
  var start = data.findIndex(function (d) { return d.id === location.hash.slice(1); });
  show(start >= 0 ? start : 0);
})();
