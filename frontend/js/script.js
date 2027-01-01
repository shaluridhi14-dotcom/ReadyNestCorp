'use strict';
document.documentElement.classList.add('js');
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// Footer year
$('#year').textContent = new Date().getFullYear();

// Navbar on scroll
const nav = $('.nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const button = $('.menu');
const links = $('#links');
function setMenu(open) {
  links.classList.toggle('open', open);
  button.setAttribute('aria-expanded', open);
  button.textContent = open ? 'Close' : 'Menu';
}
button.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); button.focus(); }
});

// Hero strands
const caption = $('.caption');
const restingText = caption ? caption.textContent : '';
$$('.node').forEach((node) => {
  const ring = $(`[data-ring="${node.dataset.node}"]`);
  const set = (on) => {
    ring.classList.toggle('on', on);
    caption.textContent = on ? node.dataset.text : restingText;
  };
  ['mouseenter', 'focus'].forEach((type) => node.addEventListener(type, () => set(true)));
  ['mouseleave', 'blur'].forEach((type) => node.addEventListener(type, () => set(false)));
});

// Internship track tabs (click and arrow keys)
const tabs = $$('[role="tab"]');
const panel = $('#panel');
function select(tab) {
  tabs.forEach((t, i) => {
    t.id = `tab-${i}`;
    t.setAttribute('aria-controls', 'panel');
    t.setAttribute('aria-selected', t === tab);
    t.tabIndex = t === tab ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', tab.id);
  panel.querySelector('h3').textContent = tab.textContent;
  panel.querySelector('p').textContent = tab.dataset.info;
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    select(next);
    next.focus();
  });
});
if (tabs.length) select(tabs[0]);

// Staggered entrances on inner pages
if ($('.page-head')) {
  $$('.facts div, .cohorts li, .stack li, details, .split > div > div').forEach((el) => {
    const position = [...el.parentElement.children].indexOf(el);
    el.classList.add('item');
    el.style.setProperty('--d', `${(position % 6) * 0.09}s`);
  });
}

// Scroll reveals
const items = $$('.reveal, .item');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('seen');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  items.forEach((el) => observer.observe(el));
} else {
  items.forEach((el) => el.classList.add('seen'));
}

// Contact and application forms: save through the Django API
$$('.form[data-kind]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.status');
    const { Name: name, Email: email, ...details } = Object.fromEntries(new FormData(form));
    status.textContent = 'Sending…';
    try {
      const response = await fetch(`${window.API_URL}/enquiries/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: form.dataset.kind, name, email, details })
      });
      if (!response.ok) throw new Error();
      form.reset();
      status.textContent = 'Received. Thank you.';
    } catch {
      status.textContent = 'Could not send. Please try again or email info@readynest.in.';
    }
  });
});