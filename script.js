(function () {
  'use strict';

  // Play the silent introduction once, only when visible and motion/data preferences allow it.
  const welcome = document.getElementById('welcome-video');
  if (welcome && !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !navigator.connection?.saveData && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        welcome.muted = true;
        welcome.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
      }
    }, { threshold: 0.25 });
    observer.observe(welcome);
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('site-menu');
  if (toggle && menu) {
    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.classList.contains('open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.site-header')) setOpen(false);
    });
  }

  const library = document.getElementById('project-library');
  if (!library) return;

  const cards = [...library.querySelectorAll('.card')];
  const filters = document.getElementById('project-filters');
  const chips = [...filters.querySelectorAll('[data-filter]')];
  const count = document.getElementById('project-count');
  const viewAll = document.getElementById('view-all');

  function show(filter) {
    library.dataset.view = filter === 'featured' || filter === 'all' ? filter : 'category';
    let visible = 0;
    for (const card of cards) {
      const match = filter === 'all' || (filter === 'featured' ? 'featured' in card.dataset : card.dataset.category === filter);
      card.hidden = !match;
      if (match) visible++;
    }
    for (const chip of chips) chip.setAttribute('aria-pressed', String(chip.dataset.filter === filter));
    count.textContent = `Showing ${visible} of ${cards.length} projects`;
    viewAll.hidden = filter === 'all';
  }

  filters.addEventListener('click', event => {
    const chip = event.target.closest('[data-filter]');
    if (chip) show(chip.dataset.filter);
  });

  for (const link of document.querySelectorAll('a[data-filter-link]')) {
    link.addEventListener('click', () => show(link.dataset.filterLink));
  }

  // Keep keyboard users at the point where the additional projects appear.
  viewAll.addEventListener('click', () => {
    show('all');
    cards.find(card => !('featured' in card.dataset)).querySelector('.card-link').focus();
  });

  show('featured');
})();
