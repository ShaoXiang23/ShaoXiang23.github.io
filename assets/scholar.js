(() => {
  const $ = (selector) => document.querySelector(selector);
  const doc = document.documentElement;
  const zh = () => doc.lang === 'zh';
  const save = (key, value) => { try { localStorage.setItem('sg-' + key, value) } catch {} };
  $('#theme').onclick = () => {
    doc.dataset.theme = doc.dataset.theme === 'dark' ? 'light' : 'dark';
    save('theme', doc.dataset.theme);
  };
  const toggle = $('#hamburger');
  const menu = (show) => {
    toggle.setAttribute('aria-expanded', String(show));
    $('#nav').classList.toggle('open', show);
  };
  toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false) });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
      menu(false);
      toggle.focus();
    }
  });
  if ($('#print')) $('#print').onclick = () => window.print();

  for (const cite of document.querySelectorAll('.cite')) {
    const pre = cite.closest('article').querySelector('pre');
    cite.onclick = async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        const label = cite.querySelector('span');
        label.setAttribute('role', 'status');
        label.textContent = zh() ? '已复制' : 'Copied';
        setTimeout(() => { label.textContent = 'BibTeX' }, 1800);
      } catch {
        pre.hidden = !pre.hidden;
        if (!pre.hidden) {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    };
  }

  const search = $('#search');
  const papers = Array.from(document.querySelectorAll('.paper'));
  let group = 'all';
  function filter() {
    if (!search) return;
    search.placeholder = zh() ? '检索论文、作者、年份…' : 'Search papers, authors, years…';
    const words = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const paper of papers) {
      const text = paper.textContent.toLowerCase();
      paper.hidden = (group !== 'all' && paper.dataset.kind !== group) || !words.every(word => text.includes(word));
      if (!paper.hidden) count++;
    }
    $('#result').textContent = count === 0
      ? (zh() ? '未找到匹配的结果，请尝试其他关键词或类别。' : 'No matches. Try another keyword or category.')
      : (zh() ? '共 ' + count + ' 项' : count + (count === 1 ? ' result' : ' results'));
  }
  if (search) {
    search.addEventListener('input', filter);
    const buttons = document.querySelectorAll('#types button');
    buttons.forEach(btn => btn.onclick = () => {
      group = btn.dataset.type;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(btn === b)));
      filter();
    });
    filter();
  }

  if (document.body.classList.contains('home')) {
    const preserveAnchor = () => {
      if (['#honors', '#education'].includes(location.hash)) location.replace('/cv/' + location.hash);
    };
    window.addEventListener('hashchange', preserveAnchor);
    preserveAnchor();
    const markers = [$('#research'), $('#demo')];
    const navLinks = [...document.querySelectorAll('#nav a')];
    const markSection = () => {
      const active = markers.filter(m => m.getBoundingClientRect().top <= 125).pop();
      const id = active ? '#' + active.id : '';
      navLinks.forEach(a => {
        if (a.hash === id && a.pathname === '/') a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', markSection, {passive:true});
    markSection();
  }
  $('#lang').onclick = () => {
    doc.lang = zh() ? 'en' : 'zh';
    save('lang', doc.lang);
    filter();

  };
})();
