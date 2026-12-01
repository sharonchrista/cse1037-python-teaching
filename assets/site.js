// Copy buttons on code blocks
document.querySelectorAll('.code[data-code]').forEach(function (box) {
  var b = document.createElement('button');
  b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
  b.addEventListener('click', function (e) {
    e.stopPropagation();
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(box.dataset.code).then(done, function () {});
  });
  box.appendChild(b);
});
