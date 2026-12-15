const API = '/api/products';

const listEl = document.getElementById('products');
const countEl = document.getElementById('count');
const filterEl = document.getElementById('filter');
const formEl = document.getElementById('product-form');
const formErrorEl = document.getElementById('form-error');
const listErrorEl = document.getElementById('list-error');

function showError(el, message) {
  el.textContent = message;
  el.hidden = false;
}
function clearError(el) {
  el.hidden = true;
  el.textContent = '';
}

// Карточка строится через textContent (не innerHTML), чтобы ввод пользователя не внедрял HTML
function createCard(product, isNew = false) {
  const card = document.createElement('article');
  card.className = 'card' + (isNew ? ' new' : '');

  const title = document.createElement('h3');
  title.textContent = product.name;

  const brand = document.createElement('div');
  brand.className = 'brand';
  brand.textContent = product.brand;

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = product.category;

  const price = document.createElement('div');
  price.className = 'price';
  price.textContent = `$${Number(product.price).toFixed(2)}`;

  const stock = document.createElement('div');
  stock.className = product.inStock ? 'stock-yes' : 'stock-no';
  stock.textContent = product.inStock ? 'In stock' : 'Out of stock';

  const date = document.createElement('div');
  date.className = 'brand';
  date.textContent = `Released ${product.releaseDate}`;

  card.append(title, brand, badge, price, stock, date);

  if (Array.isArray(product.specs) && product.specs.length > 0) {
    const specs = document.createElement('ul');
    specs.className = 'specs';
    for (const spec of product.specs) {
      const li = document.createElement('li');
      li.textContent = spec;
      specs.append(li);
    }
    card.append(specs);
  }
  return card;
}

function updateCount() {
  const n = listEl.querySelectorAll('.card').length;
  countEl.textContent = `${n} ${n === 1 ? 'product' : 'products'} shown`;
}

function showEmptyIfNeeded() {
  if (listEl.querySelector('.card')) return;
  const p = document.createElement('p');
  p.className = 'empty';
  p.textContent = 'No products found in this category.';
  listEl.append(p);
}

async function loadProducts() {
  clearError(listErrorEl);
  const category = filterEl.value;
  const url = category ? `${API}?category=${encodeURIComponent(category)}` : API;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not load products');
    listEl.replaceChildren(...data.map((p) => createCard(p)));
    showEmptyIfNeeded();
    updateCount();
  } catch (err) {
    showError(listErrorEl, err.message);
  }
}

formEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError(formErrorEl);

  const f = new FormData(formEl);
  const priceRaw = f.get('price');
  const body = {
    name: f.get('name'),
    brand: f.get('brand'),
    category: f.get('category'),
    // Пустое поле должно остаться невалидным, поэтому null, а не 0
    price: priceRaw === '' ? null : Number(priceRaw),
    inStock: formEl.elements.inStock.checked,
    releaseDate: f.get('releaseDate'),
    specs: f.get('specs').split(',').map((s) => s.trim()).filter(Boolean)
  };

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) {
      showError(formErrorEl, data.error || 'Request failed');
      return;
    }

    formEl.reset();
    // Добавляем карточку, только если она подходит под активный фильтр
    if (!filterEl.value || filterEl.value === data.category) {
      listEl.querySelector('.empty')?.remove();
      listEl.prepend(createCard(data, true));
      updateCount();
    }
  } catch {
    showError(formErrorEl, 'Cannot reach the server');
  }
});

filterEl.addEventListener('change', loadProducts);
loadProducts();