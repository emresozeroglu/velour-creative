// Velour Creative — interactions
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- header: solid after the hero starts scrolling, hides while reading down ---------- */
  const top = $('#top');
  let lastY = scrollY;
  const onHeader = () => {
    const y = scrollY;
    top.classList.toggle('solid', y > 40);
    top.classList.toggle('hide', y > 500 && y > lastY + 4);
    if (y < lastY - 4) top.classList.remove('hide');
    lastY = y;
  };

  /* ---------- hero: velvet light + phone fan follow the pointer ---------- */
  const hero = $('#hero'), light = $('#light'), fan = $('#fan'), svg = $('.velvet');
  if (!reduce && fine && hero) {
    let tx = 400, ty = 260, x = tx, y = ty, px = 0, py = 0, tpx = 0, tpy = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * .1; y += (ty - y) * .1; px += (tpx - px) * .08; py += (tpy - py) * .08;
      light.setAttribute('x', x.toFixed(1)); light.setAttribute('y', y.toFixed(1));
      fan.style.setProperty('--px', px.toFixed(3)); fan.style.setProperty('--py', py.toFixed(3));
      raf = (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tpx - px) * 100 + Math.abs(tpy - py) * 100 > .5) ? requestAnimationFrame(tick) : 0;
    };
    hero.addEventListener('pointermove', (e) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      tx = p.x; ty = p.y;
      tpx = e.clientX / innerWidth - .5; tpy = e.clientY / innerHeight - .5;
      if (!raf) raf = requestAnimationFrame(tick);
    });
  }

  /* ---------- videos: load when near, play only while visible ---------- */
  const vio = new IntersectionObserver((entries) => {
    for (const { target: v, isIntersecting } of entries) {
      if (isIntersecting) {
        if (v.dataset.src && !v.src) { v.src = v.dataset.src; }
        if (!reduce) v.play().catch(() => {});
      } else v.pause();
    }
  }, { rootMargin: '200px 0px' });
  $$('video.lazy, .fan video').forEach(v => vio.observe(v));
  if (reduce) $$('.fan video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });

  /* ---------- work: vertical scroll drives a horizontal gallery ---------- */
  const work = $('#isler'), track = $('#work-track'), bar = $('#work-bar');
  const pinMQ = matchMedia('(min-width: 901px) and (min-height: 561px)');
  let travel = 0;
  const sizeWork = () => {
    if (!pinMQ.matches) { work.style.height = ''; track.style.transform = ''; travel = 0; return; }
    travel = Math.max(0, track.scrollWidth - innerWidth);
    work.style.height = `${innerHeight + travel}px`;
  };
  const onWork = () => {
    if (!travel) return;
    const r = work.getBoundingClientRect();
    const p = clamp(-r.top / travel, 0, 1);
    track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px,0,0)`;
    bar.style.transform = `scaleX(${p.toFixed(3)})`;
  };

  /* ---------- services: a clip follows the cursor over each row ---------- */
  const peek = $('#peek'), peekVid = peek && $('video', peek);
  if (fine && !reduce && peek) {
    let mx = 0, my = 0, cx = 0, cy = 0, raf = 0;
    const follow = () => {
      cx += (mx - cx) * .18; cy += (my - cy) * .18;
      peek.style.left = cx + 'px'; peek.style.top = cy + 'px';
      raf = peek.classList.contains('on') ? requestAnimationFrame(follow) : 0;
    };
    $$('#menu .row').forEach(row => {
      row.addEventListener('pointerenter', (e) => {
        const src = row.dataset.preview;
        if (!peekVid.src.endsWith(src)) { peekVid.src = src; }
        peekVid.play().catch(() => {});
        if (!peek.classList.contains('on')) { cx = mx = e.clientX + 140; cy = my = e.clientY; }
        peek.classList.add('on');
        if (!raf) raf = requestAnimationFrame(follow);
      });
      row.addEventListener('pointermove', (e) => { mx = e.clientX + 140; my = e.clientY; });
    });
    $('#menu').addEventListener('pointerleave', () => { peek.classList.remove('on'); peekVid.pause(); });
  }

  /* ---------- statement: words light up as you read down ---------- */
  const big = $('.big');
  if (big && !reduce) {
    big.innerHTML = big.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(' ');
  }
  const words = big ? $$('.wd', big) : [];
  const onWords = () => {
    if (!words.length) return;
    const r = big.getBoundingClientRect();
    const p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .35), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  };

  /* ---------- process: the line draws as you pass each step ---------- */
  const steps = $('#steps'), items = steps ? $$('li', steps) : [];
  const onSteps = () => {
    if (!steps) return;
    const r = steps.getBoundingClientRect();
    const p = reduce ? 1 : clamp((innerHeight * .8 - r.top) / (innerHeight * .5), 0, 1);
    steps.style.setProperty('--p', p.toFixed(3));
    items.forEach((li, i) => li.classList.toggle('done', p >= i / (items.length - 1) - .001));
  };

  /* ---------- section headings: one gentle entrance each ---------- */
  const rio = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .2 });
  $$('.services h2, .reels h2, .process h2, .contact h2, .section-lede, .statement .wrap').forEach(el => { el.classList.add('reveal'); rio.observe(el); });

  /* ---------- voiced reels: one plays with sound at a time ---------- */
  const voiced = $$('.reel.voiced');
  const setBtn = (fig, on) => {
    const b = $('.sound', fig), name = $('figcaption', fig).textContent;
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Sesi kapat' : 'Sesi aç';
    b.setAttribute('aria-label', `${name}: ${on ? 'sesi kapat' : 'sesi aç'}`);
  };
  voiced.forEach(fig => {
    const v = $('video', fig);
    $('.sound', fig).addEventListener('click', () => {
      const turnOn = v.muted;
      voiced.forEach(f => { $('video', f).muted = true; setBtn(f, false); });
      if (turnOn) {
        if (v.dataset.src && !v.src) v.src = v.dataset.src;
        v.muted = false; v.currentTime = 0; v.play().catch(() => {});
        setBtn(fig, true);
      }
    });
  });

  /* ---------- reels row: covers like a profile grid; hover plays on desktop ---------- */
  $$('#reel-row .reel').forEach(fig => {
    const v = $('video', fig);
    v.addEventListener('playing', () => fig.classList.add('playing'));
    v.addEventListener('pause', () => fig.classList.remove('playing'));
    if (fine && !reduce) {
      vio.unobserve(v);
      fig.addEventListener('pointerenter', () => { if (v.dataset.src && !v.src) v.src = v.dataset.src; v.play().catch(() => {}); });
      fig.addEventListener('pointerleave', () => { if (v.muted) { v.pause(); v.currentTime = 0; } });
    }
  });

  /* ---------- loop ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { onHeader(); onWork(); onWords(); onSteps(); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeWork(); onScroll(); });
  pinMQ.addEventListener('change', () => { sizeWork(); onScroll(); });
  addEventListener('load', () => { sizeWork(); onScroll(); });
  sizeWork(); onScroll();

  /* ---------- contact form: composes an e-mail in the visitor's mail app ---------- */
  const form = $('#form'), msg = $('#form-msg');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const missing = [];
    if (!d.get('ad')?.trim()) missing.push('adını');
    if (!/^\S+@\S+\.\S+$/.test(d.get('eposta') || '')) missing.push('geçerli bir e-posta adresi');
    if (!d.get('mesaj')?.trim()) missing.push('projeni birkaç cümleyle');
    if (missing.length) { msg.textContent = `Göndermeden önce ${missing.join(', ')} yaz.`; return; }
    const alan = d.getAll('alan').join(', ') || 'Belirtilmedi';
    const body = `Ad: ${d.get('ad')}\nE-posta: ${d.get('eposta')}\nAlanlar: ${alan}\n\n${d.get('mesaj')}`;
    location.href = `mailto:hello@velourcreative.com?subject=${encodeURIComponent('Yeni proje: ' + d.get('ad'))}&body=${encodeURIComponent(body)}`;
    msg.textContent = 'E-posta uygulamanda taslak açıldı. Göndermen yeterli.';
  });
})();
