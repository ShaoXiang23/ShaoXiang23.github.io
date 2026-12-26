(() => {
  const $ = s => document.querySelector(s);
  const dialog = $('#viewer');
  if (!dialog.showModal) return;
  const zh = () => document.documentElement.lang === 'zh';
  const slider = $('#angle');
  const ctx = $('#hand3d').getContext('2d');
  const faces = [];
  // Elliptical cross sections in hand space. Each finger tapers and curls independently.
  function surface(sections, tilt = 0) {
    const n = 16;
    const rings = sections.map(([x,y,z,w,d]) =>
      Array.from({length:n}, (_,i) => {
        const a = i * Math.PI * 2 / n;
        const u = w * Math.cos(a);
        return [x+u*Math.cos(tilt),y+u*Math.sin(tilt),z+d*Math.sin(a)];
      })
    );
    for (let i=1; i<rings.length; i++) {
      for (let j=0; j<n; j++) {
        const k=(j+1)%n, a=rings[i-1], b=rings[i];
        faces.push([a[j],a[k],b[k]], [a[j],b[k],b[j]]);
      }
    }
  }
  surface([[0,-90,1,26,14],[0,-78,0,27,14],[-1,-64,2,30,14],[-2,-49,3,37,15],[-1,-35,1,41,15],[0,-20,0,42,13],[0,-7,-1,42,11],[0,1,-1,41,9],[0,6,0,36,4],[0,7,0,31,0]]);
  for (const [x,y,r,length,spread,bend] of [
    [-31,0,10.4,78,-16,19],[-10,3,10.3,87,-2,13],[11,1,9.8,80,10,28],[31,-6,8.4,65,22,32]
  ]) {
    const stations = [[-.1,.86],[.05,1],[.22,.9],[.41,.8],[.46,.86],[.51,.8],[.69,.69],[.74,.72],[.79,.68],[.91,.65],[.96,.57],[.99,.36],[1,0]];
    surface(stations.map(([t,s])=>[x+t*spread, y+t*length-t*t*bend*.3, t*t*bend, r*s, r*s*.88]), -Math.atan(spread/length));
  }
  surface([[-21,-57,6,13,8],[-30,-46,9,16,12],[-38,-34,14,14,13],[-46,-23,20,11,11],[-53,-16,23,10,10],[-61,-9,27,9,9],[-65,-4,30,9,9],[-71,3,34,8,8],[-75,7,37,7.6,7.6],[-77,9,38,5,5],[-79,11,39,0,0]],.76);

  function draw(angle) {
    const rot = angle*Math.PI/180, cs = Math.cos(rot), sn = Math.sin(rot);
    ctx.clearRect(0,0,1440,700);
    const tris = faces.map(tri => tri.map(([x,y,z]) => {
      const X = (x+6)*cs+z*sn, depth = -(x+6)*sn+z*cs;
      const k = 3.38*400/(400-depth);
      return [720+X*k,342-(y+depth*.09)*k,depth];
    })).sort((a,b) => (a[0][2]+a[1][2]+a[2][2])-(b[0][2]+b[1][2]+b[2][2]));
    ctx.lineWidth=1.15;
    for (const [a,b,c] of tris) {
      const light = Math.max(31,Math.min(84,54+a[2]*.32+(a[2]-b[2])*.72));
      ctx.fillStyle='hsl(222 60% '+light+'%)';
      ctx.strokeStyle='rgba(225,237,255,.68)';
      ctx.beginPath();
      ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    slider.value = String(angle);
    $('#degrees').value = angle+'°';
  }
  let frame, running = false;
  function spin(start) {
    cancelAnimationFrame(frame);
    running = start;
    $('#spin').textContent = running ? (zh()?'暂停':'Pause') : (zh()?'旋转':'Rotate');
    if (!running) return;
    const offset = Math.asin(Number(slider.value)/78);
    const begin = performance.now();
    function tick(now) {
      draw(Math.round(78*Math.sin(offset+(now-begin)/1850)));
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  slider.oninput = () => { spin(false); draw(Number(slider.value)) };
  $('#spin').onclick = () => spin(!running);
  $('#close').onclick = () => dialog.close();
  dialog.onclose = () => spin(false);
  dialog.onclick = e => {
    const b = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom)) dialog.close();
  };
  document.querySelectorAll('.figure').forEach(link => {
    link.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const model = link.dataset.id === 'stereo';
      if (model && !ctx) return;
      e.preventDefault();
      const article = link.closest('article');
      $('#figure-title').textContent = article.querySelector('h3 [lang="' + (zh() ? 'zh' : 'en') + '"]').textContent;
      $('#caption').textContent = zh() ? link.querySelector('template').content.textContent : link.querySelector('img').alt;
      $('#original').hidden = $('#fullsize').hidden = model;
      $('#model').hidden = !model;
      $('#source').href = article.querySelector('h3 a').href;
      dialog.showModal();
      if (model) {
        draw(-24);
        spin(false);
      } else {
        $('#original').src = $('#fullsize').href = link.href;
        $('#original').alt = $('#caption').textContent;
      }
    };
  });
})();
