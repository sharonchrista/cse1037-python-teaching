// Scale each 1920x1080 lab slide to its card
function fitMinis() {
  document.querySelectorAll('.mini').forEach(function (m) {
    var s = m.querySelector('section');
    if (s) s.style.transform = 'scale(' + m.clientWidth / 1920 + ')';
  });
}
window.addEventListener('resize', fitMinis);
fitMinis();
