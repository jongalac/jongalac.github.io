const posts = document.querySelector('#posts');
const cards = [...posts.querySelectorAll('.post-container')];
const query = new URLSearchParams(location.search).get('s')?.trim();
if (query) {
  document.querySelector('.search-field').value = query;
  const results = document.querySelector('#search-results');
  const words = query.toLowerCase().split(/\s+/);
  for (const card of cards) {
    const text = (card.dataset.title + ' ' + card.querySelector('.post-content > p').textContent).toLowerCase();
    card.hidden = !words.every(word => text.includes(word));
  }
  results.textContent = cards.every(card => card.hidden) ? 'No posts found for: ' + query : 'Search results for: ' + query;
  results.hidden = false;
  document.querySelector('.posts-navigation').hidden = true;
}

const menu = document.querySelector('.nav-toggle');
menu.addEventListener('click', () => {
  const open = document.querySelector('.main-navigation').classList.toggle('archive-menu-open');
  menu.classList.toggle('active', open);
  menu.setAttribute('aria-expanded', open);
});

const search = document.querySelector('#search-container');
const searchToggles = [...document.querySelectorAll('.search-toggle')];
for (const toggle of searchToggles) {
  toggle.addEventListener('click', event => {
    event.preventDefault();
    const open = !search.classList.toggle('hidden');
    for (const item of searchToggles) item.setAttribute('aria-expanded', open);
    if (open) search.querySelector('input').focus();
  });
}

function layout() {
  const visible = cards.filter(card => !card.hidden);
  const width = visible[0]?.getBoundingClientRect().width || 0;
  if (!width || width >= posts.clientWidth - 1) {
    posts.classList.remove('is-laid-out');
    posts.style.height = '';
    return;
  }

  posts.classList.add('is-laid-out');
  const columns = Array(Math.max(1, Math.round(posts.clientWidth / width))).fill(0);
  for (const card of visible) {
    const rowTop = Math.min(...columns);
    const column = columns.indexOf(rowTop);
    card.style.left = column * width + 'px';
    card.style.top = rowTop + 'px';
    columns[column] += card.offsetHeight;
  }
  posts.style.height = Math.max(...columns) + 'px';
}

window.addEventListener('resize', layout);
window.addEventListener('load', layout);
document.fonts.ready.then(layout);
layout();
