(() => {
  const viewer = document.querySelector('#lightbox');
  const nav = [...document.querySelectorAll('.photo-tabs a')];
  const sections = [...document.querySelectorAll('.collection')];
  const photo = viewer.querySelector('.enlarged');
  const strip = viewer.querySelector('.strip');
  let visible = [];
  let index = 0;
  function filter() {
    if (viewer.open) viewer.close();
    const slug = nav.find(a => a.hash === location.hash)?.hash.slice(1) || 'all';
    nav.forEach(a => {
      if (a.hash === '#' + slug) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    sections.forEach(group => group.hidden = slug !== 'all' && group.dataset.collection !== slug);
    visible = [...document.querySelectorAll('.collection:not([hidden]) .print')];
    strip.replaceChildren();
  }
  filter();
  window.addEventListener('hashchange', filter);
  nav.forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (a.hash !== location.hash) history.pushState(null, '', a.hash);
    filter();
  }));
  if (!viewer.showModal) return;
  function titleOf(item) {
    return item.querySelector('figcaption [lang="' + document.documentElement.lang + '"]').textContent;
  }
  function populateStrip() {
    const buttons = visible.map((item,i) => {
      const button = document.createElement('button');
      button.type = 'button';
      const img = new Image();
      img.alt = '';
      img.src = item.querySelector('img').src;
      button.append(img);
      button.setAttribute('aria-label', (i + 1) + ' · ' + titleOf(item));
      button.onclick = () => display(i);
      return button;
    });
    strip.replaceChildren(...buttons);
  }
  function display(n) {
    if (!strip.children.length) populateStrip();
    index = (n + visible.length) % visible.length;
    const target = visible[index];
    photo.src = target.href;
    photo.alt = target.querySelector('img').alt;
    viewer.querySelector('strong').textContent = titleOf(target);
    viewer.querySelector('p').textContent = photo.alt;
    viewer.querySelector('.counter').textContent = (index + 1) + ' / ' + visible.length;
    Array.from(strip.children).forEach((button,i) => {
      button.setAttribute('aria-current',String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    });
    requestAnimationFrame(() => {
      if (!viewer.open || !strip.children[index]) return;
      const current = strip.children[index];
      strip.scrollLeft = current.offsetLeft + current.offsetWidth / 2 - strip.clientWidth / 2;
      if (strip.contains(document.activeElement)) current.focus({preventScroll:true});
    });
  }
  document.addEventListener('languagechange', () => {
    strip.replaceChildren();
    if (viewer.open) requestAnimationFrame(() => display(index));
  });
  document.querySelectorAll('.print').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      display(visible.indexOf(link));
      viewer.showModal();
    });
  });
  viewer.querySelector('.dismiss').onclick = () => viewer.close();
  viewer.querySelector('.prev').onclick = () => display(index - 1);
  viewer.querySelector('.next').onclick = () => display(index + 1);
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') display(index - 1);
    if (e.key === 'ArrowRight') display(index + 1);
  };
  let start;
  photo.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null }, {passive:true});
  photo.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.6) display(index + (dx < 0 ? 1 : -1));
  });
  viewer.addEventListener('click', e => {
    const b = viewer.getBoundingClientRect();
    if (e.target === viewer && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) viewer.close();
  });
})();
