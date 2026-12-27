const API = '/api/products';
const $ = (id) => document.getElementById(id);

let page = 1;
let editingId = null;
let searchTimer;

const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

async function api(url, options) {
  const res = await fetch(url, options);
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

// Категории грузятся из БД: фильтр отправляет название, форма отправляет id
async function fillCategories() {
  try {
    const categories = await api('/api/categories');
    for (const c of categories) {
      const filterOpt = document.createElement('option');
      filterOpt.value = c.name;
      filterOpt.textContent = c.name;
      $('category').appendChild(filterOpt);

      const formOpt = document.createElement('option');
      formOpt.value = c.id;
      formOpt.textContent = c.name;
      $('formCategory').appendChild(formOpt);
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
  loadStats();
}

function renderRows(items) {
  const tbody = $('rows');
  tbody.replaceChildren();
  for (const p of items) {
    const tr = document.createElement('tr');
    const cells = [p.name, p.brand, p.category, `$${p.price.toFixed(2)}`, p.inStock ? 'In stock' : 'Out of stock', p.releaseDate];
    for (const text of cells) {
      const td = document.createElement('td');
      td.textContent = text;
      tr.appendChild(td);
    }
    const actions = document.createElement('td');
    actions.append(
      button('View', () => showDetails(p.id)),
      button('Edit', () => startEdit(p)),
      button(p.inStock ? 'Mark out' : 'Mark in', () => toggleStock(p)),
      button('Delete', () => removeProduct(p))
    );
    tr.appendChild(actions);
    tbody.appendChild(tr);
  }
}

async function loadStats() {
  try {
    const s = await api(`${API}/stats`);
    const box = $('stats');
    box.replaceChildren();
    const items = [
      ['Total', s.total],
      ['In stock', s.inStock],
      ['Out of stock', s.outOfStock],
      ['Average price', `$${s.averagePrice}`],
      ...Object.entries(s.byCategory),
    ];
    for (const [label, value] of items) {
      const card = document.createElement('div');
      card.className = 'card';
      const strong = document.createElement('strong');
      strong.textContent = value;
      const span = document.createElement('span');
      span.textContent = label;
      card.append(strong, span);
      box.appendChild(card);
    }
  } catch {
    $('stats').textContent = 'Statistics unavailable';
  }
}

async function showDetails(id) {
  try {
    const p = await api(`${API}/${id}`);
    const box = $('details');
    box.replaceChildren();
    const title = document.createElement('h3');
    title.textContent = p.name;
    box.appendChild(title);
    const rows = [
      ['ID', p.id], ['Brand', p.brand], ['Category', p.category], ['Price', `$${p.price}`],
      ['In stock', p.inStock ? 'Yes' : 'No'], ['Release date', p.releaseDate], ['Specs', p.specs.join(', ')],
    ];
    for (const [label, value] of rows) {
      const line = document.createElement('p');
      line.textContent = `${label}: ${value}`;
      box.appendChild(line);
    }
    box.appendChild(button('Close', () => (box.hidden = true)));
    box.hidden = false;
  } catch (err) {
    showMessage(`Error: ${err.message}`, 'error');
  }
}

function startEdit(p) {
  editingId = p.id;
  $('formTitle').textContent = 'Edit product';
  $('name').value = p.name;
  $('brand').value = p.brand;
  $('formCategory').value = p.categoryId;
  $('price').value = p.price;
  $('inStock').checked = p.inStock;
  $('releaseDate').value = p.releaseDate;
  $('specs').value = p.specs.join(', ');
  $('cancelBtn').hidden = false;
  $('form').scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
  editingId = null;
  $('form').reset();
  $('formTitle').textContent = 'Add product';
  $('cancelBtn').hidden = true;
}

async function toggleStock(p) {
  try {
    await api(`${API}/${p.id}`, json('PATCH', { inStock: !p.inStock }));
    showMessage('Stock status updated', 'success');
    load();
  } catch (err) {
    showMessage(`Error: ${err.message}`, 'error');
  }
}

async function removeProduct(p) {
  if (!confirm(`Delete "${p.name}"?`)) return;
  try {
    await api(`${API}/${p.id}`, { method: 'DELETE' });
    showMessage('Product deleted', 'success');
    load();
  } catch (err) {
    showMessage(`Error: ${err.message}`, 'error');
  }
}

// Блок внешнего API: курс доллара к выбранной валюте
async function loadRate() {
  const out = $('rateResult');
  out.className = '';
  out.textContent = 'Loading...';
  try {
    const code = $('currency').value.trim();
    const r = await api(`/api/external?query=${encodeURIComponent(code)}`);
    out.textContent = `1 ${r.base} = ${r.rate} ${r.currency} (${r.date})`;
  } catch (err) {
    out.className = 'error';
    out.textContent = `Exchange rate unavailable: ${err.message}`;
  }
}

$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const body = {
    name: $('name').value,
    brand: $('brand').value,
    categoryId: Number($('formCategory').value),
    price: Number($('price').value),
    inStock: $('inStock').checked,
    releaseDate: $('releaseDate').value,
    specs: $('specs').value.split(',').map((s) => s.trim()).filter(Boolean),
  };
  try {
    if (editingId) {
      await api(`${API}/${editingId}`, json('PUT', body));
      showMessage('Product updated', 'success');
    } else {
      await api(API, json('POST', body));
      showMessage('Product created', 'success');
    }
    resetForm();
    load();
  } catch (err) {
    showMessage(`Error: ${err.message}`, 'error');
  }
});

$('cancelBtn').addEventListener('click', resetForm);
$('rateBtn').addEventListener('click', loadRate);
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