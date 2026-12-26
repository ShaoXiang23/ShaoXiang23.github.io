(() => {
  const $ = selector => document.querySelector(selector);
  const zh = () => document.documentElement.lang === 'zh';
  const visits = $('#visits');
  // One shared page-view badge. Do not count local previews, automation or opt-outs.
  if (location.hostname === 'shaoxiang23.github.io' && !navigator.webdriver &&
      navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
    const badge = visits.querySelector('img');
    badge.onload = () => { visits.hidden = false };
    badge.onerror = () => { visits.hidden = true };
    badge.src = 'https://hits.sh/shaoxiang23.github.io.svg?label=PV&color=425e98&labelColor=62718a&style=flat';
  }
  const scrollLine = document.createElement('div');
  scrollLine.className = 'reading-line';
  scrollLine.setAttribute('aria-hidden','true');
  $('.header').append(scrollLine);
  const progress = () => {
    const range = document.documentElement.scrollHeight - innerHeight;
    const fraction = range > 0 ? Math.max(0, Math.min(1,scrollY / range)) : 0;
    scrollLine.style.transform = 'scaleX(' + fraction + ')';
  };
  addEventListener('scroll',progress,{passive:true});
  addEventListener('resize',progress);
  if ('ResizeObserver' in window) new ResizeObserver(progress).observe(document.body);
  progress();

  const clock = $('#clock');
  if (!clock) return;
  const hud = $('.almanac');
  const trigger = $('.date-toggle');
  const calendar = $('#calendar');
  const zone = 'Asia/Shanghai';
  const locale = () => zh() ? 'zh-CN' : 'en-GB';
  const format = (date,opts) => new Intl.DateTimeFormat(locale(), {timeZone:zone,...opts}).format(date);
  const dateKey = date => new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(date);
  let key, cursor, weather;
  function tick() {
    const now = new Date();
    key = dateKey(now);
    const time = format(now,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    clock.dateTime = key + 'T' + time + '+08:00';
    clock.textContent = time;
    $('#today').dateTime = key;
    $('#today').textContent = format(now,{month:'short',day:'numeric',weekday:'short'});
    trigger.title = zh() ? '查看月历' : 'Open calendar';
    const hour = Number(time.slice(0,2));
    hud.classList.toggle('night', weather ? !weather.is_day : hour < 6 || hour >= 18);
  }
  tick();
  function draw() {
    const y = cursor.getUTCFullYear(), m = cursor.getUTCMonth();
    $('#month-name').textContent = format(cursor,{month:'long',year:'numeric'});
    const head = calendar.querySelector('thead tr');
    head.replaceChildren();
    const labels = zh() ? [...'一二三四五六日'] : ['Mo','Tu','We','Th','Fr','Sa','Su'];
    for (const label of labels) {
      const th = document.createElement('th');
      th.textContent = label;
      th.scope = 'col';
      head.append(th);
    }
    const body = calendar.querySelector('tbody');
    body.replaceChildren();
    const offset = (cursor.getUTCDay()+6)%7;
    const days = new Date(Date.UTC(y,m+1,0)).getUTCDate();
    for (let i=0; i<Math.ceil((offset+days)/7)*7; i++) {
      if (i%7 === 0) body.insertRow();
      const cell = body.lastElementChild.insertCell();
      const day = i-offset+1;
      if (day < 1 || day > days) continue;
      cell.textContent = day;
      if (dateKey(new Date(Date.UTC(y,m,day))) === key) cell.setAttribute('aria-current','date');
    }
  }
  function reset() {
    cursor = new Date(key.slice(0,7) + '-01T00:00:00Z');
    draw();
  }
  function move(step) {
    cursor.setUTCMonth(cursor.getUTCMonth()+step);
    draw();
  }
  if (calendar.showModal) {
    trigger.onclick = () => {
      tick();
      reset();
      calendar.showModal();
      trigger.setAttribute('aria-expanded','true');
    };
    calendar.querySelector('.forward').onclick = () => move(1);
    calendar.querySelector('.back').onclick = () => move(-1);
    calendar.querySelector('.reset-month').onclick = reset;
    calendar.querySelector('.dismiss').onclick = () => calendar.close();
    calendar.addEventListener('close', () => trigger.setAttribute('aria-expanded','false'));
    calendar.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    });
    calendar.onclick = event => {
      const b = calendar.getBoundingClientRect();
      if (event.target === calendar && (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom)) calendar.close();
    };
  } else trigger.disabled = true;

  const descriptions = [
    [[0],'晴','Clear'], [[1],'晴间多云','Mainly clear'], [[2],'多云','Partly cloudy'], [[3],'阴','Overcast'],
    [[45,48],'雾','Fog'], [[51,53,55,56,57],'毛毛雨','Drizzle'], [[61,63,65,66,67],'雨','Rain'],
    [[71,73,75,77,85,86],'雪','Snow'], [[80,81,82],'阵雨','Showers'], [[95,96,99],'雷雨','Thunderstorms']
  ];
  const cacheKey = 'sg-hangzhou-weather-1';
  const ttl = 15*60*1000;
  function paint() {
    $('.forecast').hidden = $('.weather-credit').hidden = !weather;
    if (!weather) return;
    const detail = descriptions.find(([codes]) => codes.includes(weather.weather_code));
    $('.sky').textContent = detail ? detail[zh()?1:2] : '';
    $('.celsius').textContent = weather.temperature_2m.toFixed(1) + '°C';
    $('.forecast').title = $('.sky').textContent + ' · Open-Meteo · ' + weather.time.replace('T',' ') + ' UTC+8';
  }
  let nextCheck = 0;
  async function refresh() {
    if (document.hidden || nextCheck > Date.now() || navigator.globalPrivacyControl) return;
    nextCheck = Date.now() + ttl;
    try {
      const saved = JSON.parse(localStorage.getItem(cacheKey));
      if (saved && saved.until > Date.now() && saved.until <= Date.now()+ttl &&
          Number.isFinite(saved.current?.temperature_2m) && typeof saved.current.time === 'string') {
        weather = saved.current;
        nextCheck = saved.until;
        paint();
        tick();
        return;
      }
    } catch {}
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),6000);
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=30.29365&longitude=120.16142&current=temperature_2m,weather_code,is_day&timezone=Asia%2FShanghai&forecast_days=1',
        {credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
      if (!r.ok) throw new Error('Weather unavailable');
      const {current} = await r.json();
      if (!Number.isFinite(current.temperature_2m) || !Number.isInteger(current.weather_code) ||
          !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(current.time) ||
          Math.abs(Date.now() - Date.parse(current.time + ':00+08:00')) > 3600000) throw new Error('Stale observation');
      weather = current;
      try { localStorage.setItem(cacheKey, JSON.stringify({current,until:nextCheck})) } catch {}
    } catch { weather = null }
    finally { clearTimeout(timeout); paint(); tick() }
  }
  function update() {
    if (document.hidden) return;
    const prev = key;
    tick();
    if (calendar.open && key !== prev) draw();
    refresh();
  }
  document.addEventListener('languagechange', () => { tick(); paint(); if (calendar.open) draw() });
  document.addEventListener('visibilitychange',update);
  addEventListener('online', () => { if (!weather) { nextCheck = 0; refresh() } });
  setInterval(update,15000);
  refresh();
})();
