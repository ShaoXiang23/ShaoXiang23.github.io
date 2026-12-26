(() => {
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
