(() => {
  const $ = (selector) => document.querySelector(selector);
  const doc = document.documentElement;
  const zh = () => doc.lang === 'zh';
  const originalTitle = document.title;
  const titleZh = {photos:"西湖雪夜 · 郭少翔", home:'郭少翔 · 浙江大学', publications:'论文与学术成果 · 郭少翔', cv:'个人履历 · 郭少翔', missing:'页面未找到 · 郭少翔'};
  function localize() {
    document.title = zh() ? titleZh[document.body.className] : originalTitle;
    $('#nav').setAttribute('aria-label', zh() ? '主导航' : 'Main');
    $('#lang').setAttribute('aria-label', zh() ? 'Switch to English' : '切换到中文');
    $('#hamburger').setAttribute('aria-label', zh() ? '打开或收起菜单' : 'Toggle menu');
    if ($('#edinburgh-link')) $('#edinburgh-link').title = zh() ? '查看爱丁堡的研究经历和合作者' : 'Research and collaborators in Edinburgh';
    for (const img of document.querySelectorAll('img[data-zh]')) {
      if (!img.dataset.en) img.dataset.en = img.alt;
      img.alt = zh() ? img.dataset.zh : img.dataset.en;
    }
    for (const figure of document.querySelectorAll('.figure')) {
      const img = figure.querySelector('img');
      if (!img.dataset.en) img.dataset.en = img.alt;
      img.alt = zh() ? figure.querySelector('template').content.textContent : img.dataset.en;
    }
  }
  localize();
  const save = (key, value) => { try { localStorage.setItem('sg-' + key, value) } catch {} };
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
      const inGroup = group === 'first' ? paper.dataset.first === 'true' : group === 'all' || paper.dataset.kind === group;
      paper.hidden = !inGroup || !words.every(word => text.includes(word));
      if (!paper.hidden) count++;
    }
    $('#export-bib').disabled = count === 0;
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
    document.addEventListener('clearfilters', () => {
      search.value = '';
      $('#types [data-type=all]').click();
    });
    const revealPaper = () => {
      const entry = papers.find(p => '#' + p.id === location.hash);
      if (!entry) return;
      if (entry.hidden) document.dispatchEvent(new Event('clearfilters'));
      entry.scrollIntoView({behavior:'instant',block:'start'});
    };
    $('#export-bib').onclick = () => {
      const records = papers.filter(p => !p.hidden).map(p => p.querySelector('pre').textContent.trim());
      if (!records.length) return;
      const url = URL.createObjectURL(new Blob([records.join('\n\n') + '\n'], {type:'application/x-bibtex;charset=utf-8'}));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Shaoxiang-Guo-' + (group === 'first' ? 'first-author' : group) + '.bib';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    };
    filter();
    window.addEventListener('hashchange', revealPaper);
    if (location.hash) document.fonts.ready.then(revealPaper);
  }

  if (document.body.classList.contains('home')) {
    const link = $('#edinburgh-link');
    const dialog = $('#edinburgh-team');
    if (dialog?.showModal) {
      link.setAttribute('aria-haspopup','dialog');
      link.setAttribute('aria-controls',dialog.id);
      link.onclick = event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        dialog.showModal();
        dialog.scrollTop = 0;
      };
      dialog.querySelector('.dismiss').onclick = () => dialog.close();
      dialog.onclick = event => {
        if (event.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
      };
    }
    const preserveAnchor = () => {
      if (['#optics','#joints'].includes(location.hash)) location.replace('/publications/' + location.search + location.hash);
      if (location.hash === '#education') location.replace('/cv/' + location.hash);
    };
    window.addEventListener('hashchange', preserveAnchor);
    preserveAnchor();
    const markers = [$('#publications'), $('#demo'), $('#honors')];
    const navLinks = [...document.querySelectorAll('#nav a')];
    const markSection = () => {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
      const active = atEnd ? markers.at(-1) : markers.filter(m => m.getBoundingClientRect().top <= 125).pop();
      const id = active ? '#' + active.id : '';
      navLinks.forEach(a => {
        if (a.hash === id && a.pathname === '/') a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', markSection, {passive:true});
    window.addEventListener("resize", markSection);
    markSection();
  }
  $('#lang').onclick = () => {
    const focus = [...document.querySelectorAll('main section, main .paper, .note')].reverse().find(el => el.getClientRects().length && el.getBoundingClientRect().top <= 120);
    const before = focus?.getBoundingClientRect().top;
    doc.lang = zh() ? 'en' : 'zh';
    document.dispatchEvent(new Event('languagechange'));
    save('lang', doc.lang);
    const url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', doc.lang);
      history.replaceState(null, '', url);
    }
    localize();
    filter();
    if (focus && !focus.hidden && window.scrollY > 100) {
      window.scrollBy({top:focus.getBoundingClientRect().top - before, behavior:'instant'});
    }
  };
})();
