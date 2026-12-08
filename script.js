(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ハンバーガーメニュー */
  const burger = $('#burger'), nav = $('#nav');
  const setNav = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  };
  burger.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  $$('#nav a').forEach(a => a.addEventListener('click', () => setNav(false)));

  /* ヘッダーの影 */
  const header = $('#header');

  /* パララックス */
  const layers = $$('.parallax');
  let ticking = false;
  const update = () => {
    header.classList.toggle('scrolled', scrollY > 10);
    if (!reduce) {
      layers.forEach(el => {
        const box = el.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        const offset = (box.top + box.height / 2 - innerHeight / 2) * parseFloat(el.dataset.speed);
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    }
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  /* アコーディオン（1つだけ開く） */
  $$('.acc-btn').forEach(btn => btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    $$('.acc-btn').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      $('#' + b.getAttribute('aria-controls')).classList.remove('open');
    });
    if (!open) {
      btn.setAttribute('aria-expanded', 'true');
      $('#' + btn.getAttribute('aria-controls')).classList.add('open');
    }
  }));

  /* モーダル */
  const modal = $('#modal'), form = $('#form'), done = $('#done');
  let lastFocus;
  const openModal = title => {
    lastFocus = document.activeElement;
    $('#modal-title').textContent = title;
    done.hidden = true; form.reset();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('input', form).focus();
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  };
  $$('[data-modal]').forEach(b => b.addEventListener('click', () => { setNav(false); openModal(b.dataset.modal); }));
  $$('[data-close]').forEach(b => b.addEventListener('click', closeModal));
  addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { // フォーカストラップ
      const f = $$('button, input, select, a[href]', modal).filter(x => !x.disabled);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  form.addEventListener('submit', e => { e.preventDefault(); done.hidden = false; setTimeout(closeModal, 1800); });
})();
