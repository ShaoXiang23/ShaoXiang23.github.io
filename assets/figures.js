(() => {
  const $ = selector => document.querySelector(selector);
  const dialog = $('#viewer');
  const original = $('#original');
  for (const link of document.querySelectorAll('.figure')) {
    const preview = link.querySelector('img');
    const hideBrokenImage = () => {
      preview.hidden = true;
      link.classList.add('source-only');
    };
    preview.addEventListener('error',hideBrokenImage);
    if (preview.complete && !preview.naturalWidth) hideBrokenImage();
    if (!dialog?.showModal) continue;
    link.setAttribute('aria-haspopup','dialog');
    link.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || preview.hidden) return;
      e.preventDefault();
      const title = link.closest('article').querySelector('h3 a');
      $('#figure-title').textContent = title.querySelector('[lang="' + document.documentElement.lang + '"]').textContent;
      $('#caption').textContent = preview.alt;
      $('#source').href = title.href;
      $('#fullsize').href = link.href;
      original.alt = preview.alt;
      original.onerror = () => {
        original.onerror = null;
        original.src = preview.src;
      };
      original.src = link.href;
      dialog.showModal();
    };
  }
  $('#close').onclick = () => dialog.close();
  dialog.onclick = e => {
    const b = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom)) dialog.close();
  };
})();
