(() => {
  const query = new URLSearchParams(location.search);
  const id = query.get('p') || query.get('page_id') || query.get('attachment_id');
  if (!/^\d+$/.test(id || '')) return;
  const destinations = JSON.parse(document.querySelector('#legacy-wordpress-ids').textContent);
  const path = destinations[id];
  if (path) location.replace(path + location.hash);
})();
