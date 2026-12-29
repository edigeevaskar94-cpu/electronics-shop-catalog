// Shared product dialog for the catalog and the admin table.
const productDialog = document.getElementById('details');
productDialog.innerHTML = `
  <div class="product-sheet">
    <div class="sheet-top">
      <div class="device" aria-hidden="true"></div>
      <div class="sheet-heading">
        <div class="sheet-brand"></div>
        <h2 id="product-title"></h2>
      </div>
      <button class="sheet-close" type="button" aria-label="Close" autofocus></button>
    </div>
    <div class="sheet-price">
      <strong></strong>
      <span></span>
    </div>
    <dl>
      <div><dt>Category</dt><dd class="sheet-category"></dd></div>
      <div><dt>Release date</dt><dd class="sheet-date"></dd></div>
      <div><dt>Product ID</dt><dd class="sheet-id"></dd></div>
    </dl>
    <h3>Specifications</h3>
    <ul></ul>
  </div>`;

productDialog.querySelector('button').onclick = () => productDialog.close();
productDialog.addEventListener('click', event => {
  if (event.target === productDialog) productDialog.close();
});

async function showDetails(id) {
  const find = selector => productDialog.querySelector(selector);
  try {
    const product = await api(API + '/' + id);
    find('.device').dataset.category = product.category;
    find('.sheet-brand').textContent = product.brand;
    find('h2').textContent = product.name;
    setPrice(find('strong'), product.price);
    const stock = find('.sheet-price span');
    stock.textContent = product.inStock ? 'In stock' : 'Out of stock';
    stock.classList.toggle('unavailable', !product.inStock);
    find('.sheet-category').textContent = product.category;
    find('.sheet-id').textContent = '#' + product.id;
    find('.sheet-date').textContent = new Date(product.releaseDate).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
    });
    const list = find('ul');
    list.replaceChildren();
    for (const spec of product.specs || []) {
      const item = document.createElement('li');
      item.textContent = spec;
      list.append(item);
    }
    if (!list.children.length) {
      const empty = document.createElement('li');
      empty.className = 'no-specs';
      empty.textContent = 'No specifications available';
      list.append(empty);
    }
    productDialog.showModal();
    productDialog.scrollTop = 0;
  } catch (error) {
    showMessage(error.message, 'error');
  }
}
