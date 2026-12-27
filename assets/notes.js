(() => {
  if (!document.getElementById('study')) return;
  // The four rows are crops of Figure 10. No synthetic data or model output.
  for (const button of document.querySelectorAll('[data-trial]')) {
    button.onclick = () => {
      document.querySelector('.readings').dataset.row = button.dataset.trial;
      for (const b of document.querySelectorAll('[data-trial]')) b.setAttribute('aria-pressed', String(b === button));
    };
  }
  // Joint IDs and relative ordering in Fig. 2 of CLIP-Hand3D.
  const orders = { x:[0,1,2,3,4], y:[2,1,4,0,3], z:[1,4,3,0,2] };
  const labels = {
    en:['Index MCP','Thumb tip','Little PIP','Middle DIP','Ring tip'],
    zh:['食指掌指关节','拇指尖','小指近端指间关节','中指远端指间关节','无名指尖']
  };
  let axis = 'z';
  function sortJoints() {
    const lang = document.documentElement.lang;
    const box = document.querySelector('.joint-order');
    const order = orders[axis];
    box.replaceChildren(...order.map(id => {
      const node = document.createElement('span');
      node.textContent = id;
      node.title = labels[lang][id];
      return node;
    }));
    const description = document.createElement('small');
    description.textContent = order.map(id => labels[lang][id]).join(' → ');
    box.appendChild(description);
  }
  document.addEventListener('languagechange', sortJoints);
  for (const button of document.querySelectorAll('[data-axis]')) {
    button.onclick = () => {
      axis = button.dataset.axis;
      for (const b of document.querySelectorAll('[data-axis]')) b.setAttribute('aria-pressed', String(b === button));
      sortJoints();
    };
  }
  sortJoints();
})();

(() => {
  const study = document.getElementById('study');
  if (study?.showModal) {
    const studies = [...document.querySelectorAll('#studies .note')];
    study.append(...studies);
    let origin;
    function showExample() {
      const example = studies.find(el => '#' + el.id === location.hash);
      if (!example) {
        if (study.open) study.close();
        return;
      }
      origin = document.querySelector('.paper a[href="/publications/#' + example.id + '"]');
      if (origin.closest('.paper').hidden) document.dispatchEvent(new Event('clearfilters'));
      studies.forEach(el => el.hidden = el !== example);
      if (!study.open) {
        origin.closest('.paper').scrollIntoView({behavior:'instant',block:'center'});
        study.showModal();
      }
      study.scrollTop = 0;
    }
    document.querySelectorAll('.paper a[href="/publications/#joints"],.paper a[href="/publications/#optics"]').forEach(link => {
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        history.pushState(null, '', link.hash);
        showExample();
      });
    });
    study.querySelector('.dismiss').onclick = () => study.close();
    study.addEventListener('click', e => {
      if (e.target !== study) return;
      const b = study.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) study.close();
    });
    study.onclose = () => {
      if (studies.some(el => '#' + el.id === location.hash)) {
        history.replaceState(null, '', '#' + origin.closest('.paper').id);
        origin.focus({preventScroll:true});
      }
    };
    window.addEventListener('hashchange', showExample);
    showExample();
  }

  const menu = document.querySelector('.programme');
  if (!menu) return;
  const buttons = [...menu.querySelectorAll('button')];
  const controls = document.querySelector('.film-controls');
  if (!buttons.length || !controls) return;
  let current = 0;
  function select(button) {
    current = buttons.indexOf(button);
    controls.querySelector('b').textContent = String(current + 1).padStart(2,'0');
    for (const b of buttons) {
      const on = b === button;
      b.setAttribute('aria-pressed',String(on));
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    }
  }
  buttons.forEach((b,i) => {
    b.onclick = () => {
      select(b);
      if (matchMedia('(max-width:800px)').matches) {
        document.querySelector('.reel').scrollIntoView({block:'start'});
      }
    };
    b.onkeydown = e => {
      if (!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = buttons[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
      next.focus();
      select(next);
    };
  });
  function step(delta) {
    select(buttons[(current + delta + buttons.length) % buttons.length]);
  }
  controls.querySelector('.previous-film').onclick = () => step(-1);
  controls.querySelector('.next-film').onclick = () => step(1);
  controls.hidden = false;
  select(buttons[0]);
  menu.hidden = false;
})();
