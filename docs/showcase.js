(() => {
  const root = document.querySelector('[data-showcase]');
  const dataEl = document.getElementById('showcase-data');
  if (!root || !dataEl) return;

  let editors;
  try {
    editors = JSON.parse(dataEl.textContent);
  } catch (_) {
    return;
  }

  const word = root.querySelector('[data-showcase-word]');
  const tabs = [...root.querySelectorAll('.showcase-tab')];
  const layers = [...root.querySelectorAll('.showcase-shot')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const INTERVAL = 1500;
  const SWAP_DELAY = 120;

  let index = 0;
  let timer = null;

  function show(next) {
    index = (next + editors.length) % editors.length;
    const editor = editors[index];
    root.dataset.editor = editor.key;

    tabs.forEach((tab) => {
      const on = tab.dataset.editor === editor.key;
      tab.classList.toggle('is-active', on);
      if (on) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });

    layers.forEach((el) => {
      const on = el.dataset.editor === editor.key;
      el.classList.toggle('is-active', on);
      if (on) {
        el.removeAttribute('tabindex');
        el.removeAttribute('aria-hidden');
      } else {
        el.setAttribute('tabindex', '-1');
        el.setAttribute('aria-hidden', 'true');
      }
    });

    if (!word) return;
    if (reduceMotion.matches) {
      word.textContent = editor.name;
      return;
    }
    word.classList.add('is-leaving');
    window.setTimeout(() => {
      word.textContent = editor.name;
      word.classList.remove('is-leaving');
      word.classList.add('is-entering');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => word.classList.remove('is-entering'));
      });
    }, SWAP_DELAY);
  }

  function start() {
    stop();
    if (reduceMotion.matches) return;
    timer = window.setTimeout(() => {
      show(index + 1);
      start();
    }, INTERVAL);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = null;
  }

  tabs.forEach((tab, i) => {
    const activate = () => {
      if (index !== i) show(i);
    };
    tab.addEventListener('mouseenter', activate);
    tab.addEventListener('focus', activate);
  });

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget)) start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
  reduceMotion.addEventListener('change', start);

  root.dataset.editor = editors[0].key;
  start();
})();

(() => {
  const carousel = document.querySelector('[data-rec-carousel]');
  const dotsWrap = carousel && carousel.querySelector('[data-rec-dots]');
  if (!carousel || !dotsWrap) return;

  const cards = [...carousel.querySelectorAll('.recommendation-card')];
  if (cards.length === 0) return;

  const SLIDE_SIZE = 1;
  const INTERVAL = 4500;
  const slideCount = Math.ceil(cards.length / SLIDE_SIZE);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let slideIndex = 0;
  let timer = null;

  function hasExpandedCard() {
    return cards.some((card) => card.classList.contains('is-expanded'));
  }

  function collapseAll() {
    cards.forEach((card) => {
      card.classList.remove('is-expanded');
      card.setAttribute('aria-expanded', 'false');
    });
  }

  function toggleCard(card) {
    const expanded = !card.classList.contains('is-expanded');
    card.classList.toggle('is-expanded', expanded);
    card.setAttribute('aria-expanded', String(expanded));
    if (expanded) stop();
    else start();
  }

  cards.forEach((card) => {
    card.setAttribute('aria-expanded', 'false');
    card.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      toggleCard(card);
    });
    card.addEventListener('keydown', (event) => {
      if (event.target.closest('a')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleCard(card);
      }
    });
  });

  const dots = [];
  for (let i = 0; i < slideCount; i += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rec-dot';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-label', `Show recommendations slide ${i + 1} of ${slideCount}`);
    btn.addEventListener('click', () => {
      collapseAll();
      showSlide(i);
      start();
    });
    dotsWrap.appendChild(btn);
    dots.push(btn);
  }

  function showSlide(next) {
    slideIndex = (next + slideCount) % slideCount;
    const startIdx = slideIndex * SLIDE_SIZE;
    const endIdx = startIdx + SLIDE_SIZE;

    cards.forEach((card, i) => {
      const active = i >= startIdx && i < endIdx;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-hidden', String(!active));
    });

    dots.forEach((dot, i) => {
      const active = i === slideIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  }

  function start() {
    stop();
    if (reduceMotion.matches || slideCount <= 1 || hasExpandedCard()) return;
    timer = window.setTimeout(() => {
      showSlide(slideIndex + 1);
      start();
    }, INTERVAL);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = null;
  }

  function step(delta) {
    collapseAll();
    showSlide(slideIndex + delta);
    start();
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const rect = carousel.getBoundingClientRect();
    const inView = rect.bottom > 0 && rect.top < window.innerHeight;
    if (!inView && !carousel.contains(document.activeElement)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });

  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
  reduceMotion.addEventListener('change', start);

  carousel.setAttribute('data-rec-ready', '');
  showSlide(0);
  start();
})();
