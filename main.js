// Velvet: the light follows the pointer across the fabric, the way velour changes shade as you brush it.
(() => {
  const fig = document.getElementById('velvet');
  const light = document.getElementById('light');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fig && light && !reduce && matchMedia('(pointer: fine)').matches) {
    let raf = 0, tx = 180, ty = 120, x = 180, y = 120;
    const tick = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      light.setAttribute('x', x.toFixed(1)); light.setAttribute('y', y.toFixed(1));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('pointermove', (e) => {
      const r = fig.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 600;
      ty = ((e.clientY - r.top) / r.height) * 720;
      if (!raf) raf = requestAnimationFrame(tick);
    });
  }
})();

(() => {
  // Contact form: composes an e-mail in the visitor's mail app.
  const form = document.getElementById('form');
  const msg = document.getElementById('form-msg');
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
