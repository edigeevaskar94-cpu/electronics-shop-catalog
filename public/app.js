const API = '/api/products';
const $ = (id) => document.getElementById(id);

let page = 1;

let searchTimer;

async function api(url) {
  const res = await fetch(url);
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) {
    const text = data.details ? data.details.map((d) => d.message).join('; ') : data.message;
    throw new Error(text || data.error);
  }
  return data;
}

function showMessage(text, type = '') {
  $('message').textContent = text;
  $('message').className = type;
}

function button(label, handler) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', handler);
  return b;
}

async function fillCategories() {
  try {
    const categories = await api('/api/categories');
    for (const c of categories) {
      const filterOpt = document.createElement('option');
      filterOpt.value = c.name;
      filterOpt.textContent = c.name;
      $('category').appendChild(filterOpt);

    }
  } catch (err) {
    showMessage(`Could not load categories: ${err.message}`, 'error');
  }
}

async function load() {
  const params = new URLSearchParams({
    page,
    limit: $('limit').value,
    sort: $('sort').value,
    order: $('order').value,
  });
  if ($('search').value.trim()) params.set('search', $('search').value.trim());
  if ($('category').value) params.set('category', $('category').value);

  $('state').textContent = 'Loading...';
  try {
    const { data, pagination } = await api(`${API}?${params}`);
    if (data.length === 0 && page > 1 && pagination.totalPages > 0) {
      page = pagination.totalPages;
      return load();
    }
    renderRows(data);
    $('pageInfo').textContent = `Page ${pagination.page} of ${Math.max(pagination.totalPages, 1)} (${pagination.totalItems} items)`;
    $('prev').disabled = pagination.page <= 1;
    $('next').disabled = pagination.page >= pagination.totalPages;
    $('state').textContent = data.length ? '' : 'No products found';
  } catch (err) {
    renderRows([]);
    $('state').textContent = '';
    showMessage(`Error: ${err.message}`, 'error');
  }

}

function renderRows(items) {
  const grid = $('rows');
  grid.replaceChildren();
  for (const p of items) {
    const card = document.createElement('article');
    card.className = 'product';
    const icon = document.createElement('div');
    icon.className = 'device';
    icon.setAttribute('aria-hidden', 'true');
    icon.dataset.category = p.category;
    card.appendChild(icon);
    const cells = [p.name, p.brand, p.category, `$${p.price.toFixed(2)}`, p.inStock ? 'In stock' : 'Out of stock', p.releaseDate];
    for (const [i, text] of cells.entries()) {
      const td = document.createElement(i === 0 ? 'h3' : 'div');
      td.className = ['name', 'brand', 'category', 'price', p.inStock ? 'stock-yes' : 'stock-no', 'release'][i];
      if (i === 3) setPrice(td, p.price);
      else td.textContent = text;
      card.appendChild(td);
    }
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(button('View details', () => showDetails(p.id)));
    card.appendChild(actions);
    grid.appendChild(card);
  }
}

$('prev').addEventListener('click', () => { page--; load(); });
$('next').addEventListener('click', () => { page++; load(); });

for (const id of ['category', 'sort', 'order', 'limit']) {
  $(id).addEventListener('change', () => { page = 1; load(); });
}
$('search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { page = 1; load(); }, 300);
});

fillCategories().then(load);