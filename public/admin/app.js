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
    for (const [i, text] of cells.entries()) {
      if (i === 1) continue;
      const td = document.createElement('td');
      td.className = ['name', 'brand', 'category', 'price', p.inStock ? 'stock-yes' : 'stock-no', 'release'][i];
      if (i === 3) setPrice(td, p.price);
      else if (i === 0) {
        const device = document.createElement('div');
        device.className = 'device';
        device.dataset.category = p.category;
        const info = document.createElement('div');
        info.textContent = text;
        const brand = document.createElement('small');
        brand.textContent = p.brand;
        info.append(brand);
        const wrap = document.createElement('div');
        wrap.append(device, info);
        td.append(wrap);
      } else if (i === 4) {
        const badge = document.createElement('span');
        badge.textContent = text;
        td.append(badge);
      } else td.textContent = text;
      tr.appendChild(td);
    }
    const actions = document.createElement('td');
    actions.className = 'actions';
    actions.append(
      button('View', () => showDetails(p.id)),
      button('Edit', () => startEdit(p)),
      button(p.inStock ? 'Mark out' : 'Mark in', () => toggleStock(p)),
      button('Delete', () => removeProduct(p))
    );
    [...actions.children].forEach((btn, index) => {
      const label = [ 'View', 'Edit', p.inStock ? 'Mark out of stock' : 'Mark in stock', 'Delete' ][index];
      btn.title = label;
      btn.setAttribute('aria-label', label);
      btn.replaceChildren(icon(['view', 'edit', p.inStock ? 'minus' : 'check', 'delete'][index]));
    });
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

    ];
    for (const [label, value] of items) {
      const card = document.createElement('div');
      card.className = 'card';
      const strong = document.createElement('strong');
      strong.textContent = value;
      if (label === 'Average price' && box.children.length === 3) setPrice(strong, s.averagePrice);
      const span = document.createElement('span');
      span.textContent = label;
      card.append(span, strong, icon(['box','check','minus','price'][box.children.length]));
      box.appendChild(card);
    }
    updateGroups(s);
  } catch {
    $('stats').textContent = 'Statistics unavailable';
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
  $('editor').showModal();
}

function resetForm() {
  editingId = null;
  $('form').reset();
  $('formTitle').textContent = 'Add product';
  $('editor').close();
  $('formError').textContent = '';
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
    $('formError').textContent = err.message;
  }
});

$('cancelBtn').addEventListener('click', resetForm);

$('prev').addEventListener('click', () => { page--; load(); });
$('next').addEventListener('click', () => { page++; load(); });

for (const id of ['category', 'sort', 'order', 'limit']) {
  $(id).addEventListener('change', () => { page = 1; load(); });
}
$('search').addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { page = 1; load(); }, 300);
});

$('add').onclick = () => {
  resetForm();
  $('editor').showModal();
};
$('editor').addEventListener('cancel', resetForm);

function updateGroups(stats = {}) {
  const group = $('groups');
  group.replaceChildren();
  for (const option of $('category').options) {
    const chip = button(option.value || 'All categories', () => {
      $('category').value = option.value;
      $('category').dispatchEvent(new Event('change'));
      for (const child of group.children) child.setAttribute('aria-pressed', child === chip);
    });
    chip.setAttribute('aria-pressed', option.selected);
    const count = option.value ? stats.byCategory?.[option.value] : stats.total;
    if (Number.isInteger(count)) {
      option.textContent = (option.value || 'All categories') + ' (' + count + ')';
      const small = document.createElement('span');
      small.textContent = count;
      chip.append(small);
    }
    group.append(chip);
  }
}

const paths = {
  arrow:'M5 19L19 5M6 5H19V18', plus:'M12 4V20M4 12H20',
  search:'M17 17L21 21M18 10.5a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0',
  view:'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  edit:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10',
  check:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M7 12l3 3 7-7',
  minus:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M8 12H16',
  delete:'M3 6H21M9 6V3H15V6M5 6L6 21H18L19 6M10 10V17M14 10V17',
  box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  price:'M3 3H13L22 12L12 22L3 13ZM8 8h.1'
};
function icon(key) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', paths[key]);
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-icon]').forEach(el => el.replaceWith(icon(el.dataset.icon)));
fillCategories().then(() => { updateGroups(); load(); });